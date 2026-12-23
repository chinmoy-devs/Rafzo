import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { CATALOG, CatalogProduct } from '@/lib/data/catalog';
import { Faq, STARTER_FAQS } from '@/lib/data/faqs';
import { Review, STARTER_REVIEWS, ago } from '@/lib/data/reviews';
import { query } from '@/lib/db';
import { TODAY } from '@/lib/shopTime';

/** What the pages of the shop read from the database. The admin renews a part with updateTag(<its tag>). */
export type StoreTag = 'catalog' | 'reviews' | 'faqs' | 'banner' | 'posts';

/** The shop stays open without its database. The fallback itself is never cached. */
async function orElse<T>(read: () => Promise<T>, fallback: () => T): Promise<T> {
  try {
    return await read();
  } catch (error) {
    console.warn('The shop shows its starter data, the database did not answer:', error instanceof Error ? error.message : error);
    return fallback();
  }
}

/** The columns that make one CatalogProduct, from "catalog c join categories k". */
export const PRODUCT = `c.details || jsonb_strip_nulls(jsonb_build_object('slug', c.slug, 'name', c.name, 'category', k.name, 'stock', c.stock,
  'price', c.price, 'oldPrice', c.old_price, 'seo', c.seo))`;

async function readCatalog() {
  'use cache';
  cacheTag('catalog' satisfies StoreTag, 'reviews' satisfies StoreTag);
  cacheLife('hours');
  const { rows } = await query<{ product: CatalogProduct }>(
    `select ${PRODUCT} || jsonb_strip_nulls(jsonb_build_object('reviews', (
         select jsonb_agg(jsonb_build_object('author', r.name, 'rating', r.rating, 'comment', r.quote) order by r.id)
         from reviews r where r.product_slug = c.slug))) as product
     from catalog c join categories k on k.id = c.category_id
     where not c.hidden order by c.id`
  );
  return rows.map(({ product }) => product);
}
export const getCatalog = () => orElse(readCatalog, () => CATALOG);

async function readReviews(): Promise<Review[]> {
  'use cache';
  cacheTag('reviews' satisfies StoreTag);
  cacheLife('hours');
  const { rows } = await query<Omit<Review, 'date'> & { days: number }>(
    `select name, role, product, rating, quote, greatest(${TODAY} - written_on, 0) as days
     from reviews where on_home order by id limit 12`
  );
  return rows.map(({ days, ...review }) => ({ ...review, date: ago(days) }));
}
export const getHomeReviews = () =>
  orElse(readReviews, () => STARTER_REVIEWS.map(({ days, ...review }) => ({ ...review, date: ago(days) })));

async function readFaqs() {
  'use cache';
  cacheTag('faqs' satisfies StoreTag);
  cacheLife('hours');
  return (await query<Faq>('select question, answer from faqs order by position, id')).rows;
}
export const getFaqs = () => orElse(readFaqs, () => STARTER_FAQS);

export interface Banner {
  id: string;
  message: string;
  linkLabel: string;
  link: string;
  tone: number;
}
async function readBanner() {
  'use cache';
  cacheTag('banner' satisfies StoreTag);
  cacheLife('hours');
  const { rows } = await query<Banner>(
    `select id::text, message, link_label as "linkLabel", link, tone from banners
     where active and coalesce(starts_on, ${TODAY}) <= ${TODAY} and coalesce(ends_on, ${TODAY}) >= ${TODAY}
     order by id desc limit 1`
  );
  return rows[0] ?? null;
}
export const getBanner = () => orElse(readBanner, () => null);

export interface PostCard {
  slug: string;
  title: string;
  excerpt: string;
  cover: string;
  tag: string;
  author: string;
  tone: number;
  publishedAt: string;
}
export interface Post extends PostCard {
  body: string;
  seo: { title?: string; description?: string; keywords?: string; hidden?: boolean };
}
/** Articles whose day has come. One that is planned for later stays out until then. */
async function readPosts() {
  'use cache';
  cacheTag('posts' satisfies StoreTag);
  cacheLife('hours');
  const { rows } = await query<Omit<Post, 'publishedAt'> & { publishedAt: Date }>(
    `select slug, title, excerpt, cover, body, tag, author, tone, seo, published_at as "publishedAt"
     from posts where published_at <= now() order by published_at desc, id desc`
  );
  return rows.map((row): Post => ({ ...row, publishedAt: row.publishedAt.toISOString() }));
}
export const getPosts = () => orElse(readPosts, () => []);
