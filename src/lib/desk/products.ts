import 'server-only';
import type { CatalogProduct, Seo } from '@/lib/data/catalog';
import { query } from '@/lib/db';
import { PRODUCT } from '@/lib/store';
import { PAGE_SIZE, requireMember } from './collections';

/** From here down a product counts as nearly sold out. */
export const LOW_STOCK = 5;
export const PRODUCT_FILTERS = { visible: 'In the shop', hidden: 'Hidden', low: 'Nearly sold out', out: 'Sold out' } as const;

const SHOW: Record<string, string> = {
  visible: 'not c.hidden',
  hidden: 'c.hidden',
  low: `c.stock between 1 and ${LOW_STOCK}`,
  out: 'c.stock = 0',
};

export interface DeskProduct {
  id: string;
  hidden: boolean;
  updatedAt: string;
  product: CatalogProduct;
}

export async function listProducts({ search, category, show }: { search: string; category: string; show: string }, page: number) {
  await requireMember();
  const where = `strpos(lower(concat_ws(' ', c.name, c.slug, k.name)), lower($1)) > 0 and ($2 = '' or k.name = $2)
    and ${Object.hasOwn(SHOW, show) ? SHOW[show] : 'true'}`;
  const [list, count, categories] = await Promise.all([
    query<Omit<DeskProduct, 'updatedAt'> & { updatedAt: Date }>(
      `select c.id::text as id, c.hidden, c.updated_at as "updatedAt", ${PRODUCT} as product
       from catalog c join categories k on k.id = c.category_id where ${where} order by c.id desc limit $3 offset $4`,
      [search, category, PAGE_SIZE, (page - 1) * PAGE_SIZE]
    ),
    query<{ total: number }>(`select count(*)::int as total from catalog c join categories k on k.id = c.category_id where ${where}`, [search, category]),
    listCategories(),
  ]);
  return {
    products: list.rows.map((row): DeskProduct => ({ ...row, updatedAt: row.updatedAt.toISOString() })),
    total: count.rows[0].total,
    categories,
  };
}

export async function listCategories() {
  await requireMember();
  return (await query<{ id: string; name: string }>('select id::text, name from categories order by name')).rows;
}

export interface Entry {
  member: string;
  action: string;
  at: string;
}

export async function getDeskProduct(id: string) {
  await requireMember();
  if (!/^\d{1,18}$/.test(id)) return null;
  const [found, history] = await Promise.all([
    query<{ product: CatalogProduct; hidden: boolean; categoryId: string; seo: Seo }>(
      `select ${PRODUCT} as product, c.hidden, c.category_id::text as "categoryId", c.seo from catalog c join categories k on k.id = c.category_id where c.id = $1`,
      [id]
    ),
    query<{ member: string; action: string; at: Date }>(`select member, action, at from admin_log where kind = 'product' and item = $1 order by id desc limit 100`, [id]),
  ]);
  const row = found.rows[0];
  return row ? { ...row, history: history.rows.map((entry): Entry => ({ ...entry, at: entry.at.toISOString() })) } : null;
}
