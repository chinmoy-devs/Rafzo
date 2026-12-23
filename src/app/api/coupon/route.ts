import { readBody, refuse, textOf } from '@/lib/api';
import { findCoupon } from '@/lib/orders';

/** Tells how much a coupon takes off. The order checks it again when it is placed. */
export async function POST(request: Request) {
  try {
    const coupon = await findCoupon(textOf((await readBody(request)).code, 40).toUpperCase());
    return coupon ? Response.json(coupon) : refuse(404, 'This coupon code does not exist or has ended');
  } catch (error) {
    console.error('Coupon was not checked:', error);
    return refuse(503, 'The shop did not answer. Try again in a moment.');
  }
}
