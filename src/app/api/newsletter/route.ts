import { readBody, refuse, textOf } from '@/lib/api';
import { query } from '@/lib/db';

export async function POST(request: Request) {
  const email = textOf((await readBody(request)).email, 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return refuse(400, 'Enter an email like name@example.com');
  try {
    // The same answer for a known address, so nobody can find out who is on the list
    await query('insert into subscribers (email) values ($1) on conflict do nothing', [email]);
    return Response.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error('Subscriber was not saved:', error);
    return refuse(503, 'That did not work. Try again in a moment.');
  }
}
