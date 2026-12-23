import 'server-only';

/** The JSON object of a request. Anything else counts as an empty one. */
export async function readBody(request: Request): Promise<Record<string, unknown>> {
  const body: unknown = await request.json().catch(() => null);
  return body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
}
export const textOf = (value: unknown, limit: number) => (typeof value === 'string' ? value.replaceAll('\0', '').trim().slice(0, limit) : '');
export const refuse = (status: number, error: string, more = {}) => Response.json({ error, ...more }, { status });
