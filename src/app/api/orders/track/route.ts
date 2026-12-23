import { readBody, refuse, textOf } from '@/lib/api';
import { trackOrder } from '@/lib/orders';

export async function POST(request: Request) {
  const body = await readBody(request);
  try {
    const order = await trackOrder(textOf(body.number, 40), textOf(body.contact, 254));
    return order ? Response.json(order) : refuse(404, 'No order matches these.');
  } catch (error) {
    console.error('Order was not looked up:', error);
    return refuse(503, 'The shop did not answer.');
  }
}
