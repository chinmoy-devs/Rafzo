'use server';

import { COLLECTIONS, Kind, Values, infoOf } from '@/components/admin/collections';
import { hashPassword } from '@/lib/admin';
import { query } from '@/lib/db';
import { Answer, Problem, act, link, log, number, required, rowId, text } from '@/lib/desk/act';
import type { StoreTag } from '@/lib/store';

const TABLES: Record<Kind, string> = {
  categories: 'categories', coupons: 'coupons', customers: 'customers', reviews: 'reviews',
  faqs: 'faqs', banners: 'banners', members: 'admin_members', subscribers: 'subscribers',
};
const TAGS: Partial<Record<Kind, StoreTag[]>> = { categories: ['catalog'], reviews: ['reviews'], faqs: ['faqs'], banners: ['banner'] };
const TITLES: Partial<Record<Kind, string>> = { customers: 'first_name', coupons: 'code', faqs: 'question', banners: 'message', subscribers: 'email' };

const isKind = (kind: unknown): kind is Kind => typeof kind === 'string' && Object.hasOwn(COLLECTIONS, kind);

/** Adds an entry, or changes the one with this id. */
export async function saveEntry(kind: Kind, id: string | null, values: Values): Promise<Answer> {
  if (!isKind(kind) || kind === 'subscribers' || !values || typeof values !== 'object') return { error: 'This list does not exist.' };
  const { fields, adminOnly, one } = infoOf(kind);
  return act(
    async (me) => {
      const row: Record<string, string | number | boolean | null> = {};
      for (const { name, label, type, required: needed, min, max = 200, upper, options } of fields) {
        const value = values[name];
        if (type === 'password') {
          const password = typeof value === 'string' ? value : '';
          if (!password && id !== null) continue;
          if (password.length < 10 || password.length > max) throw new Problem('The password needs at least 10 characters.');
          row.hash = await hashPassword(password);
        } else if (type === 'switch') row[name] = value === true;
        else if (type === 'number') row[name] = text(value, 40) || needed ? number(value, label, { min, max, whole: true }) : null;
        else if (type === 'date') {
          const day = text(value, 10);
          if (day && (!/^\d{4}-\d\d-\d\d$/.test(day) || Number.isNaN(Date.parse(day)))) throw new Problem(`"${label}" is not a date.`);
          row[name] = day || null;
        } else if (type === 'select') {
          const choice = text(value, 200);
          if (Array.isArray(options) && !options.some(([option]) => option === choice)) throw new Problem(`Choose one for "${label}".`);
          row[name] = choice || null;
        } else if (type === 'link') row[name] = link(value, label);
        else {
          const words = needed ? required(value, max, label) : text(value, max);
          if (type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(words)) throw new Problem('Enter an email like name@example.com.');
          row[name] = upper ? words.toUpperCase().replace(/\s+/g, '') : type === 'email' ? words.toLowerCase() : words;
        }
      }
      if (row.starts_on && row.ends_on && row.ends_on < row.starts_on) throw new Problem('The last day is before the first day.');
      // Empty means: what the database starts with
      for (const name of ['written_on', 'position']) if (row[name] === null) delete row[name];

      const names = Object.keys(row);
      const table = TABLES[kind];
      const { rowCount } =
        id === null
          ? await query(`insert into ${table} (${names.join(', ')}) values (${names.map((_, i) => `$${i + 1}`).join(', ')})`, Object.values(row))
          : await query(`update ${table} set ${names.map((name, i) => `${name} = $${i + 1}`).join(', ')} where id = $${names.length + 1}`, [...Object.values(row), rowId(id)]);
      if (!rowCount) throw new Problem('This entry does not exist any more.');
      // A new password logs the member out everywhere. A new role counts at once without that
      if (kind === 'members' && id !== null && row.hash) await query('delete from admin_sessions where member_id = $1', [id]);
      await log(me, kind, id ?? '', `${id === null ? 'Added' : 'Changed'} the ${one} ${String(row[TITLES[kind] ?? 'name']).slice(0, 80)}`);
    },
    { tags: TAGS[kind], adminOnly }
  );
}

export async function deleteEntry(kind: Kind, id: string): Promise<Answer> {
  if (!isKind(kind)) return { error: 'This list does not exist.' };
  const { adminOnly, one } = infoOf(kind);
  return act(
    async (me) => {
      rowId(id);
      if (kind === 'members' && id === me.id) throw new Problem('You cannot delete yourself.');
      if (kind === 'categories') {
        const { rows } = await query<{ n: number }>('select count(*)::int as n from catalog where category_id = $1', [id]);
        if (rows[0].n) throw new Problem(`${rows[0].n} ${rows[0].n === 1 ? 'product is' : 'products are'} in this category. Move them first.`);
      }
      const { rows } = await query<{ title: string }>(`delete from ${TABLES[kind]} where id = $1 returning ${TITLES[kind] ?? 'name'} as title`, [id]);
      // Emails of people who asked to be removed should not stay behind in the log
      const title = kind === 'customers' || kind === 'subscribers' ? '' : ` ${rows[0]?.title.slice(0, 80) ?? ''}`;
      if (rows.length) await log(me, kind, id, `Deleted the ${one}${title}`);
    },
    { tags: TAGS[kind], adminOnly }
  );
}

/** Every address of the newsletter, to copy into the program that sends it. */
export async function allSubscribers(): Promise<string[]> {
  const emails: string[] = [];
  await act(async () => {
    const { rows } = await query<{ email: string }>('select email from subscribers order by id');
    emails.push(...rows.map(({ email }) => email));
  });
  return emails;
}
