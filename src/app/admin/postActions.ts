'use server';

import type { PostDraft } from '@/components/admin/drafts';
import { query } from '@/lib/db';
import { Answer, Problem, act, log, number, required, rowId, sitePath, slugOf, text } from '@/lib/desk/act';
import { SHOP_ZONE } from '@/lib/shopTime';
import { TONES } from '@/lib/tones';

export async function savePost(id: string | null, draft: PostDraft): Promise<Answer> {
  return act(
    async (me) => {
      const title = required(draft?.title, 160, 'Title');
      const slug = slugOf(text(draft.slug, 80) || title);
      if (!slug) throw new Problem('The address needs letters from a to z or numbers.');
      const publishAt = text(draft.publishAt, 16);
      if (publishAt && !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(publishAt)) throw new Problem('The day and time are not complete.');
      const body = text(draft.body, 100_000);
      if (publishAt && !body) throw new Problem('Write the article before you publish it.');
      const seo = Object.fromEntries(
        Object.entries({
          title: text(draft.seo?.title, 160), description: text(draft.seo?.description, 400), keywords: text(draft.seo?.keywords, 400), hidden: draft.seo?.hidden === true,
        }).filter(([, value]) => value)
      );
      const values = [
        slug, title, text(draft.excerpt, 400), sitePath(draft.cover), body, text(draft.tag, 40), text(draft.author, 80) || me.name,
        number(draft.tone, 'Colour', { max: TONES.length - 1, whole: true }), publishAt || null, JSON.stringify(seo),
      ];
      const { rows } =
        id === null
          ? await query<{ id: string }>(
              `insert into posts (slug, title, excerpt, cover, body, tag, author, tone, published_at, seo)
               values ($1, $2, $3, $4, $5, $6, $7, $8, $9::timestamp at time zone '${SHOP_ZONE}', $10) returning id::text`,
              values
            )
          : await query<{ id: string }>(
              `update posts set slug = $1, title = $2, excerpt = $3, cover = $4, body = $5, tag = $6, author = $7, tone = $8,
                 published_at = $9::timestamp at time zone '${SHOP_ZONE}', seo = $10, updated_at = now() where id = $11 returning id::text`,
              [...values, rowId(id)]
            );
      if (!rows.length) throw new Problem('This article was deleted meanwhile.');
      await log(me, 'posts', rows[0].id, `${id === null ? 'Added' : 'Changed'} the article ${title}`);
      return rows[0].id;
    },
    { tags: ['posts'] }
  );
}

export async function deletePost(id: string): Promise<Answer> {
  return act(
    async (me) => {
      const { rows } = await query<{ title: string }>('delete from posts where id = $1 returning title', [rowId(id)]);
      if (rows.length) await log(me, 'posts', id, `Deleted the article ${rows[0].title}`);
    },
    { tags: ['posts'] }
  );
}
