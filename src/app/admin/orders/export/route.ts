import { ORDER_STEPS } from '@/lib/cart/orders';
import { getMember } from '@/lib/admin';
import { listOrders } from '@/lib/desk/orders';
import { orderFilter } from '@/lib/desk/params';

/** Quoted for a spreadsheet. A leading = + - @ would be run as a formula, so it gets a quote mark in front. */
const cell = (value: unknown) => {
  const text = String(value ?? '');
  const safe = typeof value === 'string' && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
};

/** The orders that the filters leave, as a table for Excel. */
export async function GET(request: Request) {
  if (!(await getMember())) return new Response('Log in at /admin first.', { status: 401 });
  const { orders } = await listOrders(orderFilter(Object.fromEntries(new URL(request.url).searchParams)), 1, 10_000);
  const rows = [
    ['Order', 'Date', 'Name', 'Email', 'Phone', 'Address', 'Items', 'Coupon', 'Shipping', 'Payment', 'Paid', 'Status', 'Total'],
    ...orders.map((o) => [
      o.id, o.placedAt, o.name, o.email, o.phone, o.address,
      o.items.map((item) => `${item.quantity} x ${item.product.name}`).join('; '),
      o.coupon, o.shipping, o.payment, o.paidAt ?? '', o.cancelledAt ? 'Cancelled' : ORDER_STEPS[o.steps.length - 1], o.totals.total,
    ]),
  ];
  // The mark at the start tells Excel that the text is UTF-8
  return new Response(`\uFEFF${rows.map((row) => row.map(cell).join(',')).join('\r\n')}`, {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="rafzo-orders.csv"', 'Cache-Control': 'no-store' },
  });
}
