import 'server-only';
import { ORDER_STEPS } from '@/lib/cart/orders';
import { Order, PAYMENTS } from '@/lib/cart/pricing';
import { query } from '@/lib/db';
import { SHOP_ZONE } from '@/lib/shopTime';
import { PAGE_SIZE, requireMember } from './collections';

export const ORDER_FILTERS = { open: 'To send', delivered: 'Delivered', unpaid: 'Not paid', paid: 'Paid', cancelled: 'Cancelled' } as const;

export interface OrderFilter {
  search: string;
  show: string;
  payment: string;
  /** First and last day, like 2026-12-01. */
  from: string;
  to: string;
}
export interface DeskOrder extends Order {
  row: string;
  coupon: string;
  note: string;
  paidAt: string | null;
}

const DAY = `(o.placed_at at time zone '${SHOP_ZONE}')::date`;
const STEPS = ORDER_STEPS.length;
const SHOW: Record<string, string> = {
  open: `o.cancelled_at is null and cardinality(o.steps) < ${STEPS}`,
  delivered: `o.cancelled_at is null and cardinality(o.steps) = ${STEPS}`,
  unpaid: 'o.cancelled_at is null and o.paid_at is null',
  paid: 'o.cancelled_at is null and o.paid_at is not null',
  cancelled: 'o.cancelled_at is not null',
};

/** The rows that a filter leaves, as SQL. Names of conditions come from the lists above, never from the visitor. */
function where({ search, show, payment, from, to }: OrderFilter): [string, unknown[]] {
  return [
    `strpos(lower(concat_ws(' ', o.number, o.name, o.email, o.phone, o.address)), lower($1)) > 0
     and ($2 = '' or o.payment = $2) and ($3::date is null or ${DAY} >= $3::date) and ($4::date is null or ${DAY} <= $4::date)
     and ${Object.hasOwn(SHOW, show) ? SHOW[show] : 'true'}`,
    [search, Object.hasOwn(PAYMENTS, payment) ? payment : '', from || null, to || null],
  ];
}

export async function listOrders(filter: OrderFilter, page: number, size = PAGE_SIZE) {
  await requireMember();
  const [condition, values] = where(filter);
  const [list, sums] = await Promise.all([
    query<Omit<DeskOrder, 'placedAt' | 'steps' | 'paidAt' | 'cancelledAt'> & { placedAt: Date; steps: Date[]; paidAt: Date | null; cancelledAt: Date | null }>(
      `select o.id::text as row, o.number as id, o.name, o.email, o.phone, o.address, o.items, o.totals, o.coupon, o.shipping, o.payment, o.steps, o.note,
         o.placed_at as "placedAt", o.paid_at as "paidAt", o.cancelled_at as "cancelledAt"
       from orders o where ${condition} order by o.id desc limit $5 offset $6`,
      [...values, size, (page - 1) * size]
    ),
    query<{ count: number; sales: number; unpaid: number; cancelled: number }>(
      `select count(*)::int as count,
         coalesce(sum(o.total) filter (where o.cancelled_at is null), 0)::float8 as sales,
         coalesce(sum(o.total) filter (where o.cancelled_at is null and o.paid_at is null), 0)::float8 as unpaid,
         coalesce(sum(o.total) filter (where o.cancelled_at is not null), 0)::float8 as cancelled
       from orders o where ${condition}`,
      values
    ),
  ]);
  return {
    orders: list.rows.map(({ placedAt, steps, paidAt, cancelledAt, ...rest }): DeskOrder => ({
      ...rest,
      placedAt: placedAt.toISOString(),
      steps: steps.map((step) => step.toISOString()),
      paidAt: paidAt?.toISOString() ?? null,
      cancelledAt: cancelledAt?.toISOString(),
    })),
    ...sums.rows[0],
  };
}
