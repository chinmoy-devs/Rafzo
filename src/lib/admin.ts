import 'server-only';
import { ScryptOptions, createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { query } from '@/lib/db';

const COOKIE = 'rafzo_admin';
const DAYS = 30;
/** What the owner logs in with as long as no email was set along with the password. */
const OWNER = 'admin';

/** Passwords that can be tried in 10 minutes, per account and over all visitors together: addresses can be faked. */
const MAX_TRIES = 20;

const digest = (token: string) => createHash('sha256').update(token).digest('hex');

/** Same settings as scripts/db.mjs. They are part of the text, so they can be raised later. */
export async function hashPassword(password: string) {
  const [N, r, p] = [16384, 8, 5];
  const salt = randomBytes(16);
  const key = await derive(password, salt, 64, { N, r, p });
  return [N, r, p, salt.toString('hex'), key.toString('hex')].join('.');
}

const derive = (password: string, salt: Buffer, length: number, options: ScryptOptions) =>
  new Promise<Buffer>((resolve, reject) => scrypt(password, salt, length, options, (error, key) => (error ? reject(error) : resolve(key))));

async function matches(password: string, stored: string) {
  const [N, r, p, salt, hash] = stored.split('.');
  const expected = Buffer.from(hash, 'hex');
  return timingSafeEqual(await derive(password, Buffer.from(salt, 'hex'), expected.length, { N: +N, r: +r, p: +p }), expected);
}

export type Role = 'owner' | 'admin' | 'manager';
export interface Member {
  /** Empty for the owner, who has no row of their own. */
  id: string;
  name: string;
  email: string;
  role: Role;
}

/** The one who is logged in. Every page and action of the admin asks this itself. */
export const getMember = cache(async (): Promise<Member | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const { rows } = await query<Partial<Member>>(
    `select m.id::text, m.name, coalesce(m.email, (select email from admin_password)) as email, m.role from admin_sessions s left join admin_members m on m.id = s.member_id
     where s.token_hash = $1 and s.expires_at > now()`,
    [digest(token)]
  );
  if (!rows.length) return null;
  const { id, name, email, role } = rows[0];
  return id ? { id, name: name!, email: email!, role: role! } : { id: '', name: 'Owner', email: email ?? OWNER, role: 'owner' };
});

export const isAdmin = async () => Boolean(await getMember());

export async function hasPassword() {
  return (await query('select 1 from admin_password')).rowCount === 1;
}

/** Counts the try and reads the password in one step, so many tries at the same moment do not slip through.
 *  The count is in the database because the site can run on several servers at once. */
const countTry = (table: string, where: string) =>
  `update ${table} set
     tries = case when tries_since > now() - interval '10 minutes' then tries + 1 else 1 end,
     tries_since = case when tries_since > now() - interval '10 minutes' then tries_since else now() end
   where ${where} and (tries < $1 or tries_since <= now() - interval '10 minutes')
   returning hash, id::text as id`;

export async function startSession(login: string, password: string): Promise<'ok' | 'wrong' | 'blocked'> {
  const { rows: owners } = await query<{ email: string | null }>('select email from admin_password');
  const owner = login === (owners[0]?.email ?? OWNER);
  const { rows } = owner
    ? await query<{ hash: string; id: string }>(countTry('admin_password', 'true'), [MAX_TRIES])
    : await query<{ hash: string; id: string }>(countTry('admin_members', 'email = $2'), [MAX_TRIES, login]);
  if (!rows.length) {
    const known = owner ? await hasPassword() : (await query('select 1 from admin_members where email = $1', [login])).rowCount;
    if (known) return 'blocked';
    // Takes as long as a real check, so the time does not tell which emails exist
    await hashPassword(password);
    return 'wrong';
  }
  if (!(await matches(password, rows[0].hash))) return 'wrong';
  const member = owner ? null : rows[0].id;
  if (member) await query('update admin_members set tries = 0 where id = $1', [member]);
  else await query('update admin_password set tries = greatest(tries - 1, 0)');

  const token = randomBytes(32).toString('base64url');
  await query('delete from admin_sessions where expires_at < now()');
  await query('insert into admin_sessions (token_hash, expires_at, member_id) values ($1, now() + make_interval(days => $2), $3)', [digest(token), DAYS, member]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: (await headers()).get('x-forwarded-proto')?.startsWith('https') ?? false,
    path: '/admin',
    maxAge: DAYS * 86_400,
  });
  return 'ok';
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  jar.delete({ name: COOKIE, path: '/admin' });
  if (token) await query('delete from admin_sessions where token_hash = $1', [digest(token)]);
}
