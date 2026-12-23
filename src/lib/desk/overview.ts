import 'server-only';
import { ORDER_STEPS } from '@/lib/cart/orders';
import { query } from '@/lib/db';
import { SHOP_ZONE, TODAY } from '@/lib/shopTime';
import { PAGE_SIZE, requireMember } from './collections';
import { LOW_STOCK } from './products';

export interface Day {
  day: string;
  total: number;
  orders: number;
}
export interface Activity {
  id: string;
  member: string;
  kind: string;
  item: string;
  action: string;
  at: string;
}

const OPEN = `cancelled_at is null and cardinality(steps) < ${ORDER_STEPS.length}`;
const DAY = `(placed_at at time zone '${SHOP_ZONE}')::date`;

/** What waits for someone. The menu shows these numbers. */
export async function getWaiting() {
  await requireMember();
  const { rows } = await query<{ orders: number; messages: number }>(
    `select (select count(*)::int from orders where ${OPEN}) as orders, (select count(*)::int from contact_messages where read_at is null) as messages`
  );
  return rows[0];
}

export async function getOverview() {
  await requireMember();
  const [days, sums, low, best, recent, log] = await Promise.all([
    query<Day>(
      `select d::date::text as day, coalesce(sum(o.total), 0)::float8 as total, count(o.id)::int as orders
       from generate_series(${TODAY} - 29, ${TODAY}, interval '1 day') d
       left join orders o on (o.placed_at at time zone '${SHOP_ZONE}')::date = d::date and o.cancelled_at is null
       group by d order by d`
    ),
    query<{ before: number; sales: number; orders: number; customers: number; newcustomers: number; products: number; subscribers: number }>(
      `select
         (select coalesce(sum(total), 0)::float8 from orders where cancelled_at is null and ${DAY} between ${TODAY} - 59 and ${TODAY} - 30) as before,
         (select coalesce(sum(total), 0)::float8 from orders where cancelled_at is null) as sales,
         (select count(*)::int from orders where cancelled_at is null) as orders,
         (select count(*)::int from customers) as customers,
         (select count(*)::int from customers where (created_at at time zone '${SHOP_ZONE}')::date > ${TODAY} - 30) as newcustomers,
         (select count(*)::int from catalog where not hidden) as products,
         (select count(*)::int from subscribers) as subscribers`
    ),
    query<{ id: string; name: string; stock: number }>(
      `select id::text, name, stock from catalog where not hidden and stock <= ${LOW_STOCK} order by stock, name limit 6`
    ),
    query<{ name: string; sold: number }>(
      `select max(item->'product'->>'name') as name, sum((item->>'quantity')::int)::int as sold
       from orders, jsonb_array_elements(items) item where cancelled_at is null and ${DAY} > ${TODAY} - 30
       group by item->'product'->>'slug' order by sold desc, name limit 5`
    ),
    query<{ number: string; name: string; total: number; step: number; at: Date }>(
      `select number, name, total::float8, cardinality(steps) as step, placed_at as at from orders where cancelled_at is null order by id desc limit 5`
    ),
    listActivity('', 1, 6),
  ]);
  return {
    days: days.rows,
    ...sums.rows[0],
    low: low.rows,
    best: best.rows,
    recent: recent.rows.map((row) => ({ ...row, at: row.at.toISOString() })),
    activity: log.entries,
  };
}
export type Overview = Awaited<ReturnType<typeof getOverview>>;

export async function listActivity(search: string, page: number, size = PAGE_SIZE) {
  await requireMember();
  const where = `strpos(lower(member || ' ' || action), lower($1)) > 0`;
  const [list, count] = await Promise.all([
    query<Omit<Activity, 'at'> & { at: Date }>(`select id::text, member, kind, item, action, at from admin_log where ${where} order by id desc limit $2 offset $3`, [
      search, size, (page - 1) * size,
    ]),
    query<{ total: number }>(`select count(*)::int as total from admin_log where ${where}`, [search]),
  ]);
  return { entries: list.rows.map((row): Activity => ({ ...row, at: row.at.toISOString() })), total: count.rows[0].total };
}
