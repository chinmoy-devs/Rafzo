import { MEDIA_LIMIT, MEDIA_TYPES } from '@/components/admin/media';
import { getMember } from '@/lib/admin';
import { refuse } from '@/lib/api';
import { query } from '@/lib/db';

/** What the first bytes say the file is, whatever its name and the browser claim. */
function typeOf(data: Buffer) {
  const at = (start: number, end: number) => data.toString('latin1', start, end);
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return 'image/jpeg';
  if (at(1, 4) === 'PNG') return 'image/png';
  if (at(0, 4) === 'GIF8') return 'image/gif';
  if (at(0, 4) === 'RIFF' && at(8, 12) === 'WEBP') return 'image/webp';
  if (at(4, 8) === 'ftyp') return at(8, 12).startsWith('avi') ? 'image/avif' : 'video/mp4';
  if (data.readUInt32BE(0) === 0x1a45dfa3) return 'video/webm';
  return '';
}

/** Takes one file at a time. The page sends several one after another. */
export async function POST(request: Request) {
  // A form on another site could send files with the login of this browser
  const origin = request.headers.get('origin');
  if (origin && new URL(origin).host !== request.headers.get('host')) return refuse(403, 'Not allowed.');
  try {
    const me = await getMember();
    if (!me) return refuse(401, 'You are logged out. Reload the page and log in again.');
    const form = await request.formData().catch(() => null);
    const file = form?.get('file');
    if (!(file instanceof File) || file.size < 12) return refuse(400, 'There is no file.');
    if (file.size > MEDIA_LIMIT) return refuse(413, `${file.name} is larger than 4 MB.`);
    const data = Buffer.from(await file.arrayBuffer());
    const type = typeOf(data);
    if (!MEDIA_TYPES.includes(type)) return refuse(415, `${file.name} is not a picture or video that browsers can show. Use JPG, PNG, WebP, GIF, AVIF, MP4 or WebM.`);

    const name = file.name.normalize('NFC').replace(/[^\p{L}\p{N}._ -]+/gu, '').trim().slice(-120) || 'file';
    const alt = name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
    const { rows } = await query<{ id: string }>(
      `insert into media (folder, name, type, size, title, alt, author, data)
       select coalesce((select path from media_folders where path = $1), ''), $2, $3, $4, $2, $5, $6, $7 returning id`,
      [String(form?.get('folder') ?? '').replaceAll('\0', ''), name, type, data.length, alt, me.name, data]
    );
    return Response.json({ id: rows[0].id, name, type }, { status: 201 });
  } catch (error) {
    console.error('File was not saved:', error);
    return refuse(503, 'The file was not saved. Try again in a moment.');
  }
}
