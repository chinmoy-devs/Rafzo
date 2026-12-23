// npm run db        starts the local PostgreSQL if there is one, and creates missing tables
// npm run messages  prints the latest messages from the contact form
// npm run admin-password  sets the password of /admin and logs out everyone who is in
// npm run admin-password:online  the same for the live site: asks for the connection string of its database
// "npm run dev" and "npm start" run the first one by themselves.
import { spawnSync } from 'node:child_process';
import { randomBytes, scryptSync } from 'node:crypto';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { setTimeout } from 'node:timers/promises';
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

async function up(url) {
  if (existsSync(BIN) && url.hostname === '127.0.0.1') await startLocal(url);
  await connected(url, (client) => client.query(readFileSync(join(ROOT, 'db', 'schema.sql'), 'utf8')));
  console.log('Database is ready.');
}

async function messages(url) {
  const { rows } = await connected(url, (client) => client.query('select * from contact_messages order by id desc limit 50'));
  if (!rows.length) console.log('No messages yet.');
  for (const m of rows) {
    console.log(`\n#${m.id}  ${m.created_at.toLocaleString()}\n${m.first_name} ${m.last_name}  |  ${m.email}  |  ${m.phone}\n${m.subject}\n${m.message}`);
  }
}

/** Asks questions in the terminal without showing the answers. */
async function secretly(work) {
  const silent = new Writable({ write: (chunk, encoding, done) => done() });
  const input = createInterface({ input: process.stdin, output: silent, terminal: process.stdin.isTTY });
  input.on('SIGINT', () => input.close());
  const lines = input[Symbol.asyncIterator]();
  const ask = async (question) => {
    process.stdout.write(question);
    const { value } = await lines.next();
    process.stdout.write('\n');
    return value ?? '';
  };
  try {
    return await work(ask);
  } finally {
    input.close();
  }
}

async function setPassword(url) {
  await secretly(async (ask) => {
    if (!url) {
      const text = await ask('Connection string of the online database (paste it, it stays hidden): ');
      if (!/^postgres(ql)?:\/\//.test(text.trim())) throw new Error('That is not a PostgreSQL connection string. Nothing was changed.');
      url = new URL(text.trim());
    }
    await up(url);
    const password = await ask('New admin password, at least 10 characters (it stays hidden while you type): ');
    if (password.length < 10) throw new Error('That is shorter than 10 characters. Nothing was changed.');
    if ((await ask('The same password again: ')) !== password) throw new Error('The two are not the same. Nothing was changed.');
    await savePassword(url, password);
  });
}

async function savePassword(url, password) {
  const [N, r, p] = [16384, 8, 5];
  const salt = randomBytes(16);
  // The settings are part of the text, so they can be raised later without breaking this password
  const hash = [N, r, p, salt.toString('hex'), scryptSync(password, salt, 64, { N, r, p }).toString('hex')].join('.');
  await connected(url, async (client) => {
    await client.query('insert into admin_password (hash) values ($1) on conflict (id) do update set hash = excluded.hash, tries = 0', [hash]);
    await client.query('delete from admin_sessions');
  });
  console.log('Password saved. Log in at /admin.');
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
