import 'server-only';
import { refresh, updateTag } from 'next/cache';
import { Member, getMember } from '@/lib/admin';
import { query } from '@/lib/db';
import type { StoreTag } from '@/lib/store';

export interface Answer {
  error?: string;
  id?: string;
}

/** Something the person at the desk can put right. The text is shown to them. */
export class Problem extends Error {}

const CODES: Record<string, string> = {
  '23505': 'There is one like this already. Change the name, code, email or address.',
  '23503': 'Something else still uses this, so it cannot be deleted.',
  '22P02': 'One of the values has the wrong form.',
};

/** Runs one change for someone who is logged in, then shows it: on the admin page and, with tags, in the shop. */
export async function act(work: (me: Member) => Promise<string | void>, { tags = [], adminOnly = false }: { tags?: StoreTag[]; adminOnly?: boolean } = {}): Promise<Answer> {
  try {
    const me = await getMember();
    if (!me) return { error: 'You are logged out. Reload the page and log in again.' };
    if (adminOnly && me.role === 'manager') return { error: 'Only an admin can do this.' };
    const id = await work(me);
    tags.forEach((tag) => updateTag(tag));
    refresh();
    return id ? { id } : {};
  } catch (error) {
    if (error instanceof Problem) return { error: error.message };
    const known = CODES[(error as { code?: string }).code ?? ''];
    if (known) return { error: known };
    console.error('Admin change was not saved:', error);
    return { error: 'That was not saved, the database did not answer. Try again in a moment.' };
  }
}

/** Keeps who did what, for the history of a product and the activity on the dashboard. */
export const log = (me: Member, kind: string, item: string, action: string) =>
  query('insert into admin_log (member, kind, item, action) values ($1, $2, $3, $4)', [me.name, kind, item, action.slice(0, 1000)]);

/** Values from a browser can be anything, whatever their type says. */
export const text = (value: unknown, limit: number) => (typeof value === 'string' ? value.replaceAll('\0', '').trim().slice(0, limit) : '');
export function required(value: unknown, limit: number, name: string) {
  const result = text(value, limit);
  if (!result) throw new Problem(`Fill in "${name}".`);
  return result;
}
export function number(value: unknown, name: string, { min = 0, max = 1_000_000, whole = false } = {}) {
  const result = typeof value === 'number' ? value : Number(text(value, 40) || NaN);
  if (!Number.isFinite(result) || result < min || result > max || (whole && !Number.isInteger(result))) {
    throw new Problem(`"${name}" has to be a ${whole ? 'whole ' : ''}number from ${min} to ${max.toLocaleString('en-US')}.`);
  }
  return whole ? result : Math.round(result * 100) / 100;
}
export function rowId(value: unknown) {
  if (typeof value !== 'string' || !/^\d{1,18}$/.test(value)) throw new Problem('This entry does not exist any more.');
  return value;
}
export const slugOf = (value: string) =>
  value.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
/** A file of this site. Other sites could change or remove theirs. */
export function sitePath(value: unknown) {
  const path = text(value, 400);
  if (path && !/^\/(?!\/)[^"'<>\\]+$/.test(path)) throw new Problem('Pick pictures and videos from the media library.');
  return path;
}
/** An address on this site or on another one. Never one that runs a script. */
export function link(value: unknown, name: string) {
  const address = text(value, 400);
  if (address && !/^(\/(?!\/)|https?:\/\/|mailto:|tel:|#)/i.test(address)) throw new Problem(`"${name}" has to start with / or https://`);
  return address;
}
