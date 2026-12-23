import 'server-only';
import { randomInt } from 'node:crypto';
import type { PoolClient } from 'pg';
import { digits } from '@/lib/cart/orders';
import { Order, PAYMENTS, SHIPPING, priceCart } from '@/lib/cart/pricing';
import { CatalogProduct, toCartProduct } from '@/lib/data/catalog';
import { query, transaction } from '@/lib/db';
import { TODAY } from '@/lib/shopTime';
import { PRODUCT } from '@/lib/store';
import type { CartItem } from '@/lib/types';

/** The order cannot be placed, for a reason the customer should read. */
export class Refused extends Error {
  /** Prices, stock or the coupon are different from what the customer sees, so the page should load again. */
  constructor(message: string, public changed = false) {
    super(message);
  }
}

const USABLE = `active and (ends_on is null or ends_on >= ${TODAY}) and (max_uses is null or used < max_uses)`;

/** The coupon if it can be used today. */
export async function findCoupon(code: string) {
  const { rows } = await query<{ code: string; percent: number }>(`select code, percent from coupons where code = $1 and ${USABLE}`, [code]);
  return rows[0];
}

interface OrderRow extends Omit<Order, 'id' | 'placedAt' | 'steps' | 'cancelledAt'> {
  number: string;
  placed_at: Date;
  steps: Date[];
  cancelled_at: Date | null;
}
const COLUMNS = 'number, placed_at, name, email, phone, address, items, totals, shipping, payment, steps, cancelled_at';

const toOrder = ({ number, placed_at, steps, cancelled_at, ...rest }: OrderRow): Order => ({
  ...rest,
  id: number,
  placedAt: placed_at.toISOString(),
  steps: steps.map((step) => step.toISOString()),
  ...(cancelled_at && { cancelledAt: cancelled_at.toISOString() }),
});

type Fields = Record<string, unknown>;
const LIMITS = { name: 120, email: 254, phone: 40, street: 240, city: 80, postalCode: 20 };

/** Checks what the browser sent. Nothing it says about names or prices of products is used. */
function readOrder(sent: Fields) {
  const contact = {} as Record<keyof typeof LIMITS, string>;
  for (const [name, limit] of Object.entries(LIMITS) as [keyof typeof LIMITS, number][]) {
    const value = sent[name];
    const text = typeof value === 'string' ? value.replaceAll('\0', '').trim() : '';
    if (!text || text.length > limit) throw new Refused('Check your billing information, something is missing or too long.');
    contact[name] = text;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) throw new Refused('Enter an email like name@example.com.');
  if (!Object.hasOwn(SHIPPING, String(sent.shipping))) throw new Refused('Choose a shipping method.');
  if (!Object.hasOwn(PAYMENTS, String(sent.payment))) throw new Refused('Choose a payment method.');

  const items = (Array.isArray(sent.items) ? sent.items : []).map((item: Fields) => ({
    slug: String(item?.slug ?? '').slice(0, 200),
    quantity: Number(item?.quantity),
    color: typeof item?.color === 'string' ? item.color.slice(0, 40) : undefined,
  }));
  if (!items.length || items.length > 50) throw new Refused('Your cart is empty.');
  if (items.some(({ quantity }) => !Number.isInteger(quantity) || quantity < 1)) throw new Refused('Check the quantities in your cart.');
  return {
    ...contact,
    email: contact.email.toLowerCase(),
    shipping: sent.shipping as Order['shipping'],
    payment: sent.payment as Order['payment'],
    items,
    coupon: typeof sent.coupon === 'string' ? sent.coupon.slice(0, 40) : '',
    total: Number(sent.total),
  };
}

/** Saves an order, takes the goods from the stock and counts the coupon. All of it happens, or nothing. */
export async function createOrder(sent: Fields): Promise<Order> {
  const wish = readOrder(sent);
  return transaction(async (db) => {
    // In a fixed order, so two customers with the same products wait for each other instead of blocking
    const { rows } = await db.query<{ product: CatalogProduct }>(
      `select ${PRODUCT} as product from catalog c join categories k on k.id = c.category_id
       where c.slug = any($1) and not c.hidden order by c.id for update of c`,
      [wish.items.map(({ slug }) => slug)]
    );
    const items = wish.items.map(({ slug, quantity, color }): CartItem => {
      const product = rows.find((row) => row.product.slug === slug)?.product;
      if (!product) throw new Refused('A product in your cart is no longer in the shop. Remove it to go on.', true);
      // Only what a receipt shows. The long texts stay in the shop.
      return { quantity, selectedColor: color, product: { ...toCartProduct(product), description: '', highlights: [], specs: {} } };
    });
    for (const { product } of rows) {
      const wanted = items.filter((item) => item.product.slug === product.slug).reduce((sum, item) => sum + item.quantity, 0);
      if (wanted > product.stock) {
        throw new Refused(product.stock ? `Only ${product.stock} of ${product.name} left. Lower the quantity in your cart.` : `${product.name} is sold out. Remove it from your cart to go on.`, true);
      }
      await db.query('update catalog set stock = stock - $2 where slug = $1', [product.slug, wanted]);
    }

    let percent = 0;
    if (wish.coupon) {
      const used = await db.query<{ percent: number }>(`update coupons set used = used + 1 where code = $1 and ${USABLE} returning percent`, [wish.coupon]);
      if (!used.rowCount) throw new Refused(`The coupon ${wish.coupon} has ended. Check the new total, then order again.`, true);
      percent = used.rows[0].percent;
    }
    const totals = priceCart(items, percent, wish.shipping);
    if (totals.total !== wish.total) throw new Refused('A price has changed. Check the new total, then order again.', true);

    const saved = await db.query<OrderRow>(
      `insert into orders (number, customer_id, name, email, phone, address, items, totals, total, coupon, shipping, payment)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) returning ${COLUMNS}`,
      [
        `RFZ-${randomInt(10 ** 9, 10 ** 10)}`, await customerOf(db, wish), wish.name, wish.email, wish.phone,
        `${wish.street}, ${wish.city} ${wish.postalCode}`, JSON.stringify(items), JSON.stringify(totals), totals.total, wish.coupon, wish.shipping, wish.payment,
      ]
    );
    return toOrder(saved.rows[0]);
  });
}

/** Finds or adds the customer. Known ones are not changed: anyone could order with their email. */
async function customerOf(db: PoolClient, { name, email, phone, city, street }: ReturnType<typeof readOrder>) {
  const at = name.lastIndexOf(' ');
  const { rows } = await db.query<{ id: string }>(
    `insert into customers (first_name, last_name, email, phone, city, address) values ($1, $2, $3, $4, $5, $6)
     on conflict (email) do update set email = excluded.email returning id`,
    [at > 0 ? name.slice(0, at) : name, at > 0 ? name.slice(at + 1) : '', email, phone, city, street]
  );
  return rows[0].id;
}

/** An order opens only with its number and the email or phone it was placed with. */
export async function trackOrder(number: string, contact: string) {
  const phone = digits(contact);
  const { rows } = await query<OrderRow>(
    `select ${COLUMNS} from orders
     where regexp_replace(number, '\\D', '', 'g') = $1
       and (lower(email) = $2 or ($3 <> '' and regexp_replace(phone, '\\D', '', 'g') = $3))`,
    [digits(number), contact.trim().toLowerCase(), phone.length >= 6 ? phone : '']
  );
  return rows[0] && toOrder(rows[0]);
}
