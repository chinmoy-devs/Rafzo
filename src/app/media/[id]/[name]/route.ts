import { query } from '@/lib/db';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Sends a file of the media library. An id always means the same bytes, so browsers can keep them. */
export async function GET(request: Request, { params }: RouteContext<'/media/[id]/[name]'>) {
  const { id } = await params;
  if (!UUID.test(id)) return new Response(null, { status: 404 });
  const { rows } = await query<{ type: string; data: Buffer }>('select type, data from media where id = $1', [id]);
  if (!rows.length) return new Response(null, { status: 404 });
  const { type, data } = rows[0];
  const headers = {
    'Content-Type': type,
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
    'Accept-Ranges': 'bytes',
  };
  // Safari plays a video only from a server that can send parts of it
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range') ?? '');
  if (range) {
    const start = Number(range[1]);
    const end = Math.min(range[2] ? Number(range[2]) : data.length - 1, data.length - 1);
    if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${data.length}` } });
    return new Response(new Uint8Array(data.subarray(start, end + 1)), { status: 206, headers: { ...headers, 'Content-Range': `bytes ${start}-${end}/${data.length}` } });
  }
  return new Response(new Uint8Array(data), { headers });
}
