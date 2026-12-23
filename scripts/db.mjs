// npm run db        starts the local PostgreSQL if there is one, and creates missing tables
// npm run messages  prints the latest messages from the contact form
// npm run admin-password  sets the owner's email and password of /admin and logs out everyone who is in
// npm run admin-password:online  the same for the live site: asks for the connection string of its database
// "npm run dev" and "npm start" run the first one by themselves.
import { spawnSync } from 'node:child_process';
import { randomBytes, scryptSync } from 'node:crypto';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { setTimeout } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import pg from 'pg';

const ROOT = join(import.meta.dirname, '..');
const LOCAL = join(ROOT, '.postgres');
const BIN = join(LOCAL, 'pgsql', 'bin');
const DATA = join(LOCAL, 'data');

if (existsSync(join(ROOT, '.env.local'))) process.loadEnvFile(join(ROOT, '.env.local'));

const run = (program, args) => {
  // Output goes nowhere on purpose: the server would keep an inherited pipe open and block this script
  const { status, error } = spawnSync(join(BIN, program), args, { stdio: 'ignore' });
  if (error) throw error;
  return status === 0;
};

/** Runs `work` with a connection that is always closed again. */
async function connected(url, work) {
  const client = new pg.Client({ connectionString: String(url), connectionTimeoutMillis: 5000 });
  await client.connect();
  try {
    return await work(client);
  } finally {
    await client.end();
  }
}

/** The database in .postgres belongs to this project only. */
async function startLocal(url) {
  if (!existsSync(join(DATA, 'PG_VERSION'))) {
    const passwordFile = join(LOCAL, 'password.tmp');
    writeFileSync(passwordFile, decodeURIComponent(url.password));
    try {
      const made = run('initdb', ['-D', DATA, '-U', url.username, `--pwfile=${passwordFile}`, '-A', 'scram-sha-256', '-E', 'UTF8', '--locale=C']);
      if (!made) throw new Error('initdb failed');
    } finally {
      rmSync(passwordFile, { force: true });
    }
  }
  const name = url.pathname.slice(1);
  const system = new URL(url);
  system.pathname = '/postgres';
  // On a slow disk the server can need a while to stop or start, and refuses connections meanwhile
  const deadline = Date.now() + 90_000;
  for (;;) {
    if (!run('pg_ctl', ['status', '-D', DATA])) {
      const options = `-p ${url.port} -c listen_addresses=127.0.0.1`;
      run('pg_ctl', ['start', '-w', '-t', '30', '-D', DATA, '-l', join(LOCAL, 'postgres.log'), '-o', options]);
    }
    try {
      return await connected(system, async (client) => {
        const { rowCount } = await client.query('select 1 from pg_database where datname = $1', [name]);
        if (!rowCount) await client.query(`create database ${client.escapeIdentifier(name)}`);
      });
    } catch (error) {
      const busy = error.code === '57P03' || error.code === 'ECONNREFUSED';
      if (!busy) throw error;
      if (Date.now() > deadline) throw new Error('PostgreSQL did not start, see .postgres/postgres.log', { cause: error });
      await setTimeout(1000);
    }
  }
}

/** Fills the empty tables of a new shop. Each part runs once, so what the admin deletes stays deleted. */
async function seed(client) {
  const once = async (name, work) => {
    await client.query('begin');
    try {
      const { rowCount } = await client.query('insert into shop_seeds (name) values ($1) on conflict do nothing', [name]);
      if (rowCount) await work();
      await client.query('commit');
    } catch (error) {
      await client.query('rollback');
      throw error;
    }
  };
  const load = (file) => import(pathToFileURL(join(ROOT, 'src', 'lib', 'data', file)));

  await once('catalog', async () => {
    const { CATALOG } = await load('catalog.ts');
    for (const { slug, name, category, price, oldPrice, stock, reviews, ...details } of CATALOG) {
      await client.query('insert into categories (name) values ($1) on conflict do nothing', [category]);
      await client.query(
        `insert into catalog (slug, category_id, name, price, old_price, stock, details)
         values ($1, (select id from categories where name = $2), $3, $4, $5, $6, $7)`,
        [slug, category, name, price, oldPrice ?? null, stock, JSON.stringify(details)]
      );
      for (const review of reviews ?? []) {
        await client.query('insert into reviews (name, product, product_slug, rating, quote) values ($1, $2, $3, $4, $5)', [
          review.author, name, slug, review.rating, review.comment,
        ]);
      }
    }
  });
  await once('reviews', async () => {
    const { STARTER_REVIEWS } = await load('reviews.ts');
    for (const r of STARTER_REVIEWS) {
      await client.query(
        'insert into reviews (name, role, product, rating, quote, on_home, written_on) values ($1, $2, $3, $4, $5, true, current_date - $6::int)',
        [r.name, r.role, r.product, r.rating, r.quote, r.days]
      );
    }
  });
  await once('faqs', async () => {
    const { STARTER_FAQS } = await load('faqs.ts');
    for (const [i, { question, answer }] of STARTER_FAQS.entries()) {
      await client.query('insert into faqs (question, answer, position) values ($1, $2, $3)', [question, answer, i]);
    }
  });
  // A draft, so nobody sees it until it is published in /admin
  await once('posts', () =>
    client.query('insert into posts (slug, title, excerpt, body, tag, tone, cover) values ($1, $2, $3, $4, $5, $6, $7)', [
      'your-first-article',
      'Your first article',
      'This text stands on the card in the blog.',
      `This is a draft to start from. Change it, then press Publish now.

## A heading makes a new part

Select words and press a button above to make them **bold** or *italic*, or to link them to [the shop](/shop).

- A list starts with a dash
- One line for each point

> A quote stands out from the rest of the text.`,
      'News',
      3,
      '/assets/figma/imgMagnificSleekSpeakerOnMinimalistSurface775651.png',
    ])
  );
  await once('coupons', () =>
    client.query("insert into coupons (code, percent) values ('RAFZO50', 50), ('MEGA50', 50), ('TECH25', 25), ('DISCOUNT25', 25), ('RAFZO2026', 15) on conflict do nothing")
  );
}

async function up(url) {
  if (existsSync(BIN) && url.hostname === '127.0.0.1') await startLocal(url);
  await connected(url, async (client) => {
    await client.query(readFileSync(join(ROOT, 'db', 'schema.sql'), 'utf8'));
    await seed(client);
  });
  console.log('Database is ready.');
}

async function messages(url) {
  const { rows } = await connected(url, (client) => client.query('select * from contact_messages order by id desc limit 50'));
  if (!rows.length) console.log('No messages yet.');
  for (const m of rows) {
    console.log(`\n#${m.id}  ${m.created_at.toLocaleString()}\n${m.first_name} ${m.last_name}  |  ${m.email}  |  ${m.phone}\n${m.subject}\n${m.message}`);
  }
}

/** Asks questions in the terminal. Secret answers show as stars, so it is clear that something arrived. */
async function secretly(work) {
  const silent = new Writable({ write: (chunk, encoding, done) => done() });
  const input = createInterface({ input: process.stdin, output: silent, terminal: process.stdin.isTTY });
  input.on('SIGINT', () => input.close());
  const lines = input[Symbol.asyncIterator]();
  const ask = async (question, visible = false) => {
    process.stdout.write(question);
    const draw = (_, key) => {
      if (key?.name === 'return' || key?.name === 'enter') return;
      const shown = visible ? input.line : '*'.repeat(Math.min(input.line.length, 30));
      process.stdout.write(`\r\x1b[K${question}${shown}`);
    };
    if (process.stdin.isTTY) process.stdin.on('keypress', draw);
    const { value } = await lines.next();
    process.stdin.off('keypress', draw);
    process.stdout.write('\n');
    return value ?? '';
  };
  try {
    return await work(ask);
  } finally {
    input.close();
  }
}

/** Also finds it inside copied settings such as DATABASE_URL="postgresql://..." */
const findAddress = (text) => text.match(/postgres(ql)?:\/\/[^\s'"]+/)?.[0];

const clipboard = () =>
  process.platform === 'win32'
    ? (spawnSync('powershell', ['-NoProfile', '-Command', 'Get-Clipboard -Raw'], { encoding: 'utf8' }).stdout ?? '')
    : '';

async function setPassword(url) {
  await secretly(async (ask) => {
    if (!url) {
      console.log('Copy the connection string (DATABASE_URL) of the online database, then come back here.');
      let address;
      for (let left = 10; !address && left; left--) {
        address = findAddress(await ask('Press Enter: ')) ?? findAddress(clipboard());
        if (!address) console.log('Not copied yet (a screenshot replaces what was copied). Copy it again, then come back here.');
      }
      if (!address) throw new Error('The copied text has no PostgreSQL connection string. Nothing was changed.');
      url = new URL(address);
      if (['localhost', '127.0.0.1'].includes(url.hostname)) throw new Error('That is the local database, not the online one. Nothing was changed.');
      console.log(`Found it: ${url.hostname}`);
    }
    await up(url);
    const email = (await ask('Your email for the login: ', true)).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('That is not an email address. Nothing was changed.');
    console.log('Now a new admin password, at least 10 characters. It shows as stars.');
    const password = await ask('Password: ');
    if (password.length < 10) throw new Error('That is shorter than 10 characters. Nothing was changed.');
    if ((await ask('Same again: ')) !== password) throw new Error('The two are not the same. Nothing was changed.');
    await savePassword(url, email, password);
  });
}

async function savePassword(url, email, password) {
  const [N, r, p] = [16384, 8, 5];
  const salt = randomBytes(16);
  // The settings are part of the text, so they can be raised later without breaking this password
  const hash = [N, r, p, salt.toString('hex'), scryptSync(password, salt, 64, { N, r, p }).toString('hex')].join('.');
  await connected(url, async (client) => {
    await client.query('insert into admin_password (hash, email) values ($1, $2) on conflict (id) do update set hash = excluded.hash, email = excluded.email, tries = 0', [hash, email]);
    await client.query('delete from admin_sessions');
  });
  console.log(`Password saved. Log in at /admin as ${email}.`);
}

const COMMANDS = { messages, password: setPassword, 'password-online': () => setPassword(null) };

try {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is missing in .env.local');
  await (COMMANDS[process.argv[2]] ?? up)(new URL(process.env.DATABASE_URL));
} catch (error) {
  const command = process.argv[2];
  console.warn(command ? error.message || error.code : `Database is not available: ${error.message || error.code}`);
  // The shop itself works without a database, so a plain start must not fail
  if (command) process.exitCode = 1;
}
