import { query } from '@/lib/db';
import { EMPTY_LETTER, LETTER_LIMITS, Letter } from '@/components/contact/details';

const FIELDS = Object.keys(EMPTY_LETTER) as (keyof Letter)[];

/** Saves one message from the contact form. Answers with success only after the database has it. */
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const sent = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;

  // Known fields only, and only as text. PostgreSQL cannot store the zero character.
  const letter = { ...EMPTY_LETTER };
  for (const name of FIELDS) {
    const value = sent[name];
    if (typeof value === 'string') letter[name] = value.replaceAll('\0', '').trim();
  }
  const fields = FIELDS.filter(
    (name) => !letter[name] || letter[name].length > LETTER_LIMITS[name] || (name === 'email' && !/^[^\s@]+@[^\s@]+$/.test(letter.email))
  );
  if (fields.length) return Response.json({ success: false, fields }, { status: 400 });

  try {
    await query(
      `insert into contact_messages (first_name, last_name, email, phone, subject, message)
       values ($1, $2, $3, $4, $5, $6)`,
      [letter.firstName, letter.lastName, letter.email, letter.phone, letter.subject, letter.message]
    );
    return Response.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error('Contact message was not saved:', error);
    return Response.json({ success: false }, { status: 503 });
  }
}
