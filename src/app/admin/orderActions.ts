'use server';

import { ORDER_STEPS } from '@/lib/cart/orders';
import { query, transaction } from '@/lib/db';
import { Answer, Problem, act, log, rowId, text } from '@/lib/desk/act';
import type { CartItem } from '@/lib/types';

const GONE = 'This order has changed meanwhile. Reload the page to see it as it is now.';

/** Moves an order to a step, 1 (placed) to 4 (delivered). `was` is the step that the page showed. */
export async function setOrderStep(id: string, was: number, step: number): Promise<Answer> {
  return act(async (me) => {
    if (!Number.isInteger(step) || step < 1 || step > ORDER_STEPS.length || Math.abs(step - was) !== 1) throw new Problem(GONE);
    const { rows } = await query<{ number: string }>(
      `update orders set steps = ${step > was ? 'array_append(steps, now())' : 'steps[1:$3::int]'}
       where id = $1 and cardinality(steps) = $2 and cancelled_at is null ${step > was ? '' : 'and $3::int > 0'} returning number`,
      step > was ? [rowId(id), was] : [rowId(id), was, step]
    );
    if (!rows.length) throw new Problem(GONE);
    await log(me, 'orders', id, `${rows[0].number}: ${ORDER_STEPS[step - 1]}`);
  });
}

export async function setOrderPaid(id: string, paid: boolean): Promise<Answer> {
  return act(async (me) => {
    const { rows } = await query<{ number: string }>(`update orders set paid_at = ${paid === true ? 'coalesce(paid_at, now())' : 'null'} where id = $1 returning number`, [rowId(id)]);
    if (!rows.length) throw new Problem(GONE);
    await log(me, 'orders', id, `${rows[0].number}: ${paid === true ? 'paid' : 'not paid'}`);
  });
}

export async function setOrderNote(id: string, note: string): Promise<Answer> {
  return act(async () => {
    await query('update orders set note = $2 where id = $1', [rowId(id), text(note, 2000)]);
  });
}

const amounts = (items: CartItem[]) => {
  const sums = new Map<string, number>();
  for (const { product, quantity } of items) sums.set(product.slug, (sums.get(product.slug) ?? 0) + quantity);
  // Always in the same order, so two changes at once wait for each other instead of blocking
  return [...sums].sort(([a], [b]) => a.localeCompare(b));
};

/** Cancels an order and puts its goods back into the stock, or opens it again and takes them out. */
export async function setOrderCancelled(id: string, cancelled: boolean): Promise<Answer> {
  return act(
    async (me) => {
      const number = await transaction(async (db) => {
        const { rows } = await db.query<{ number: string; items: CartItem[] }>(
          `update orders set cancelled_at = ${cancelled === true ? 'now()' : 'null'}
           where id = $1 and cancelled_at is ${cancelled === true ? '' : 'not'} null returning number, items`,
          [rowId(id)]
        );
        if (!rows.length) throw new Problem(GONE);
        for (const [slug, quantity] of amounts(rows[0].items)) {
          if (cancelled === true) await db.query('update catalog set stock = stock + $2 where slug = $1', [slug, quantity]);
          else {
            const { rowCount } = await db.query('update catalog set stock = stock - $2 where slug = $1 and stock >= $2', [slug, quantity]);
            if (!rowCount) throw new Problem('There is not enough stock left to open this order again.');
          }
        }
        return rows[0].number;
      });
      await log(me, 'orders', id, `${number}: ${cancelled === true ? 'cancelled' : 'opened again'}`);
    },
    { tags: ['catalog'] }
  );
}

/** Removes an order for good. The goods of one that was not sent yet go back into the stock. */
export async function deleteOrder(id: string): Promise<Answer> {
  return act(
    async (me) => {
      const number = await transaction(async (db) => {
        const { rows } = await db.query<{ number: string; items: CartItem[]; waiting: boolean }>(
          'delete from orders where id = $1 returning number, items, cancelled_at is null and cardinality(steps) < 3 as waiting',
          [rowId(id)]
        );
        if (!rows.length) throw new Problem(GONE);
        if (rows[0].waiting) {
          for (const [slug, quantity] of amounts(rows[0].items)) await db.query('update catalog set stock = stock + $2 where slug = $1', [slug, quantity]);
        }
        return rows[0].number;
      });
      await log(me, 'orders', id, `${number}: deleted`);
    },
    { tags: ['catalog'] }
  );
}
