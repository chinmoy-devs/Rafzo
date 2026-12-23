import type { CatalogProduct, Seo } from '@/lib/data/catalog';

type Kept = 'slug' | 'name' | 'label' | 'sizes' | 'image' | 'frame' | 'focus' | 'colors' | 'description' | 'highlights' | 'specs' | 'light' | 'dark';

/** A product as the editor holds it: every field filled, numbers as they are typed. */
export interface ProductDraft extends Pick<CatalogProduct, Kept>, Required<Pick<CatalogProduct, 'isNew' | 'photo' | 'small' | 'badges' | 'gallery'>> {
  /** The name in large type, one line of text per line. Empty: made from the name. */
  lines: string;
  categoryId: string;
  price: string;
  oldPrice: string;
  stock: string;
  hidden: boolean;
  fade: '' | 'bottom' | 'right';
  rating: string;
  ratingCount: string;
  video: string;
  seo: Required<Seo>;
}

export interface PostDraft {
  slug: string;
  title: string;
  excerpt: string;
  cover: string;
  body: string;
  tag: string;
  author: string;
  tone: number;
  /** Like 2026-12-24T09:30 in the time of the shop. Empty means draft. */
  publishAt: string;
  seo: { title: string; description: string; keywords: string; hidden: boolean };
}

export const SIZES = ['Large', 'Medium', 'Small'];
export const EMPTY_SEO: Required<Seo> = { title: '', description: '', keywords: '', canonical: '', hidden: false, nofollow: false, schema: '' };

/** Two lines at most: long names break at the space nearest to the middle. */
export function linesOf(name: string) {
  const middle = name.length / 2;
  const spaces = [...name].flatMap((letter, i) => (letter === ' ' ? [i] : []));
  if (name.length < 12 || !spaces.length) return [name];
  const at = spaces.reduce((best, i) => (Math.abs(i - middle) < Math.abs(best - middle) ? i : best));
  return [name.slice(0, at), name.slice(at + 1)];
}
