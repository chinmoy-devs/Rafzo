import 'server-only';
import type { Entry, Kind } from '@/components/admin/collections';
import { getMember } from '@/lib/admin';
import { query } from '@/lib/db';
import { TODAY } from '@/lib/shopTime';

export const PAGE_SIZE = 50;

/** What each list shows, and the text its search looks through. Dates come as text, so no time zone can move them. */
const LISTS: Record<Kind, { from: string; columns: string; search: string; order: string }> = {
  categories: {
    from: 'categories t',
    columns: 't.name, (select count(*)::int from catalog c where c.category_id = t.id) as products',
    search: 't.name',
    order: 't.name',
  },
  coupons: {
    from: 'coupons t',
    columns: `t.code, t.percent, t.active, t.ends_on::text, t.max_uses, t.used,
      (coalesce(t.ends_on, ${TODAY}) < ${TODAY} or t.used >= coalesce(t.max_uses, t.used + 1)) as ended`,
    search: 't.code',
    order: 't.id desc',
  },
  customers: {
    from: 'customers t',
    columns: `t.first_name, t.last_name, t.email, t.phone, t.country, t.city, t.address, t.created_at,
      (select count(*)::int from orders o where o.customer_id = t.id) as orders,
      (select coalesce(sum(o.total), 0)::float8 from orders o where o.customer_id = t.id and o.cancelled_at is null) as spent`,
    search: `concat_ws(' ', t.first_name, t.last_name, t.email, t.phone, t.city, t.country)`,
    order: 't.id desc',
  },
  reviews: {
    from: 'reviews t left join catalog c on c.slug = t.product_slug',
    columns: 't.name, t.role, t.product, t.product_slug, c.name as page, t.rating, t.quote, t.on_home, t.written_on::text',
    search: `concat_ws(' ', t.name, t.role, t.product, c.name, t.quote)`,
    order: 't.id desc',
  },
  faqs: { from: 'faqs t', columns: 't.question, t.answer, t.position', search: `concat_ws(' ', t.question, t.answer)`, order: 't.position, t.id' },
  banners: {
    from: 'banners t',
    columns: `t.message, t.link_label, t.link, t.tone, t.active, t.starts_on::text, t.ends_on::text,
      t.id = (select max(b.id) from banners b where b.active and coalesce(b.starts_on, ${TODAY}) <= ${TODAY} and coalesce(b.ends_on, ${TODAY}) >= ${TODAY}) as showing`,
    search: 't.message',
    order: 't.id desc',
  },
  members: { from: 'admin_members t', columns: 't.name, t.email, t.role, t.created_at', search: `concat_ws(' ', t.name, t.email)`, order: 't.id' },
  subscribers: { from: 'subscribers t', columns: 't.email, t.source, t.created_at', search: 't.email', order: 't.id desc' },
};

/** Throws unless someone is logged in, whatever the page around it did. */
export async function requireMember() {
  const me = await getMember();
  if (!me) throw new Error('Not logged in');
  return me;
}

export async function listEntries(kind: Kind, search: string, page: number) {
  const me = await requireMember();
  if (kind === 'members' && me.role === 'manager') throw new Error('Only for admins');
  const { from, columns, search: words, order } = LISTS[kind];
  const [list, count] = await Promise.all([
    query<Entry>(
      `select t.id::text as id, ${columns} from ${from}
       where strpos(lower(${words}), lower($1)) > 0 order by ${order} limit $2 offset $3`,
      [search, PAGE_SIZE, (page - 1) * PAGE_SIZE]
    ),
    query<{ total: number }>(`select count(*)::int as total from ${from} where strpos(lower(${words}), lower($1)) > 0`, [search]),
  ]);
  // Only plain values cross over to the browser
  const entries = list.rows.map((row) =>
    Object.fromEntries(Object.entries(row).map(([key, value]) => [key, (value as unknown) instanceof Date ? (value as unknown as Date).toISOString() : value])) as Entry
  );
  return { entries, total: count.rows[0].total };
}

/** For the select fields that name a product. */
export async function productNames() {
  await requireMember();
  const { rows } = await query<{ slug: string; name: string }>('select slug, name from catalog order by name');
  return rows.map(({ slug, name }): [string, string] => [slug, name]);
}
