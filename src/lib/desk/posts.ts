import 'server-only';
import type { PostDraft } from '@/components/admin/drafts';
import { query } from '@/lib/db';
import { SHOP_ZONE } from '@/lib/shopTime';
import { PAGE_SIZE, requireMember } from './collections';

export const POST_FILTERS = { live: 'Published', planned: 'Planned', draft: 'Drafts' } as const;
const SHOW: Record<string, string> = { live: 'published_at <= now()', planned: 'published_at > now()', draft: 'published_at is null' };

export interface DeskPost {
  id: string;
  slug: string;
  title: string;
  tag: string;
  author: string;
  cover: string;
  tone: number;
  status: keyof typeof POST_FILTERS;
  day: string;
}

export async function listPosts(search: string, show: string, page: number) {
  await requireMember();
  const where = `strpos(lower(concat_ws(' ', title, tag, author, excerpt)), lower($1)) > 0 and ${Object.hasOwn(SHOW, show) ? SHOW[show] : 'true'}`;
  const [list, count] = await Promise.all([
    query<Omit<DeskPost, 'day'> & { day: Date }>(
      `select id::text, slug, title, tag, author, cover, tone, coalesce(published_at, updated_at) as day,
         case when published_at is null then 'draft' when published_at > now() then 'planned' else 'live' end as status
       from posts where ${where} order by coalesce(published_at, updated_at) desc, id desc limit $2 offset $3`,
      [search, PAGE_SIZE, (page - 1) * PAGE_SIZE]
    ),
    query<{ total: number }>(`select count(*)::int as total from posts where ${where}`, [search]),
  ]);
  return { posts: list.rows.map((row): DeskPost => ({ ...row, day: row.day.toISOString() })), total: count.rows[0].total };
}

export async function getDeskPost(id: string): Promise<PostDraft | null> {
  await requireMember();
  if (!/^\d{1,18}$/.test(id)) return null;
  const { rows } = await query<Omit<PostDraft, 'seo'> & { seo: Partial<PostDraft['seo']> }>(
    `select slug, title, excerpt, cover, body, tag, author, tone, seo,
       coalesce(to_char(published_at at time zone '${SHOP_ZONE}', 'YYYY-MM-DD"T"HH24:MI'), '') as "publishAt"
     from posts where id = $1`,
    [id]
  );
  return rows[0] ? { ...rows[0], seo: { title: '', description: '', keywords: '', hidden: false, ...rows[0].seo } } : null;
}
