import { revalidateTag } from 'next/cache';
import { readBody, refuse } from '@/lib/api';
import { Refused, createOrder } from '@/lib/orders';

export async function POST(request: Request) {
  try {
    const order = await createOrder(await readBody(request));
    // The stock is smaller now, and the next visitor should see that
    revalidateTag('catalog', { expire: 0 });
    return Response.json(order, { status: 201 });
  } catch (error) {
    if (error instanceof Refused) return refuse(409, error.message, { changed: error.changed });
    console.error('Order was not saved:', error);
    return refuse(503, 'Your order was not placed, the shop did not answer. Try again in a moment.');
  }
}
