import 'server-only';
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { query } from '@/lib/db';

const COOKIE = 'rafzo_admin';
const DAYS = 30;

/** Passwords that can be tried in 10 minutes, over all visitors together: addresses can be faked. */
const MAX_TRIES = 20;

const digest = (token: string) => createHash('sha256').update(token).digest('hex');

async function matches(password: string, stored: string) {
  const [N, r, p, salt, hash] = stored.split('.');
  const expected = Buffer.from(hash, 'hex');
  const actual = await new Promise<Buffer>((resolve, reject) =>
    scrypt(password, Buffer.from(salt, 'hex'), expected.length, { N: +N, r: +r, p: +p }, (error, key) => (error ? reject(error) : resolve(key)))
  );
  return timingSafeEqual(actual, expected);
}

/** True when the visitor is logged in. Every page and action of the admin asks this itself. */
export const isAdmin = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  const { rowCount } = await query('select 1 from admin_sessions where token_hash = $1 and expires_at > now()', [digest(token)]);
  return rowCount === 1;
});

export async function hasPassword() {
  return (await query('select 1 from admin_password')).rowCount === 1;
}

export async function startSession(password: string): Promise<'ok' | 'wrong' | 'blocked'> {
  // Counts the try and reads the password in one step, so many tries at the same moment do not slip through.
  // The count is in the database because the site can run on several servers at once.
  const { rows } = await query<{ hash: string }>(
    `update admin_password set
       tries = case when tries_since > now() - interval '10 minutes' then tries + 1 else 1 end,
       tries_since = case when tries_since > now() - interval '10 minutes' then tries_since else now() end
     where tries < $1 or tries_since <= now() - interval '10 minutes'
     returning hash`,
    [MAX_TRIES]
  );
  if (!rows.length) return (await hasPassword()) ? 'blocked' : 'wrong';
  if (!(await matches(password, rows[0].hash))) return 'wrong';
  await query('update admin_password set tries = greatest(tries - 1, 0)');

  const token = randomBytes(32).toString('base64url');
  await query('delete from admin_sessions where expires_at < now()');
  await query('insert into admin_sessions (token_hash, expires_at) values ($1, now() + make_interval(days => $2))', [digest(token), DAYS]);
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
