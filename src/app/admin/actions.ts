'use server';

import { refresh } from 'next/cache';
import { endSession, isAdmin, startSession } from '@/lib/admin';
import { query } from '@/lib/db';

const WRONG = 'Name and password do not fit together.';

export async function logIn(_: string, form: FormData) {
  const login = form.get('login');
  const password = form.get('password');
  // The limit keeps huge texts away from the slow password check
  if (typeof login !== 'string' || typeof password !== 'string' || !password || password.length > 200 || login.length > 254) return WRONG;
  try {
    const result = await startSession(login.trim().toLowerCase(), password);
    if (result === 'blocked') return 'Too many tries. Wait 10 minutes, then try again.';
    // A new cookie makes Next.js render the page again, now with the desk
    return result === 'ok' ? '' : WRONG;
  } catch (error) {
    console.error('Admin login failed:', error);
    return 'The database did not answer. Try again in a moment.';
  }
}

export async function logOut() {
  await endSession();
}

/** Runs one change on one message. Tells whether it worked. */
async function change(id: string, sql: string) {
  if (typeof id !== 'string' || !/^\d{1,18}$/.test(id)) return false;
  try {
    if (!(await isAdmin())) return false;
    await query(sql, [id]);
    return true;
  } catch (error) {
    console.error('Message was not changed:', error);
    return false;
  }
}

export async function setRead(id: string, read: boolean) {
  const done = await change(id, `update contact_messages set read_at = ${read === true ? 'now()' : 'null'} where id = $1`);
  // The number in the menu changes along
  if (done) refresh();
  return done;
}

export async function deleteMessage(id: string) {
  const done = await change(id, 'delete from contact_messages where id = $1');
  if (done) refresh();
  return done;
}
