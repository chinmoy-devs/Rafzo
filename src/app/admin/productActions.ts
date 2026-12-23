'use server';

import type { ProductDraft } from '@/components/admin/drafts';
import { SIZES, linesOf } from '@/components/admin/drafts';
import type { Member } from '@/lib/admin';
import { CatalogProduct, HOME_SLUGS, Seo } from '@/lib/data/catalog';
import { query, transaction } from '@/lib/db';
import { Answer, Problem, act, link, log, number, required, rowId, sitePath, slugOf, text } from '@/lib/desk/act';

const list = (value: unknown, limit: number): Record<string, unknown>[] =>
  (Array.isArray(value) ? value : []).slice(0, limit).map((item) => (item && typeof item === 'object' ? item : {}));
const tones = (value: unknown): [string, string, string] => {
  const colours = Array.isArray(value) ? value : [];
  if (colours.length !== 3 || colours.some((colour) => !/^#[0-9a-f]{6}$/i.test(String(colour)))) throw new Problem('Pick the three colours of the product.');
  return colours as [string, string, string];
};

function readSeo(sent: Partial<Seo> | undefined): Seo {
  const schema = text(sent?.schema, 20_000);
  if (schema) {
    try {
      JSON.parse(schema);
    } catch {
      throw new Problem('The structured data is not valid JSON. Correct it, or go back to the automatic one.');
    }
  }
  const canonical = text(sent?.canonical, 400);
  if (canonical && !/^https?:\/\//.test(canonical)) throw new Problem('The canonical address has to start with https://');
  const seo: Seo = {
    title: text(sent?.title, 160), description: text(sent?.description, 400), keywords: text(sent?.keywords, 400), canonical, schema,
    hidden: sent?.hidden === true, nofollow: sent?.nofollow === true,
  };
  // Only what was filled in
  return Object.fromEntries(Object.entries(seo).filter(([, value]) => value));
}

/** Rebuilds the product field by field, so nothing unknown reaches the pages of the shop. */
function readProduct(sent: ProductDraft) {
  const name = required(sent.name, 80, 'Name');
  const slug = slugOf(text(sent.slug, 80) || name);
  if (!slug) throw new Problem('The address needs letters from a to z or numbers.');
  const image = sitePath(sent.image);
  if (!image) throw new Problem('Choose a picture.');
  const price = number(sent.price, 'Price');
  const oldPrice = text(sent.oldPrice, 40) ? number(sent.oldPrice, 'Price before') : null;
  if (oldPrice !== null && oldPrice <= price) throw new Problem('The price before has to be higher than the price. Leave it empty if there is no discount.');

  const lines = text(sent.lines, 160).split('\n').map((line) => line.trim()).filter(Boolean);
  const highlights = list(sent.highlights, 3).map(({ title, note }) => ({ title: required(title, 40, 'Highlight'), note: required(note, 200, 'Text of the highlight') }));
  if (highlights.length !== 3) throw new Problem('The product page needs three highlights.');
  const specs = list(sent.specs, 40)
    .map((spec): [string, string] => [text(spec[0], 60), text(spec[1], 200)])
    .filter(([label, value]) => label && value);
  const colors = list(sent.colors, 12).map(({ name: colour, hex }) => {
    if (!/^#[0-9a-f]{6}$/i.test(String(hex))) throw new Problem('One of the colours has no colour value.');
    return { name: required(colour, 40, 'Colour name'), hex: String(hex) };
  });
  if (new Set(colors.map((colour) => colour.name)).size < colors.length) throw new Problem('Two colours have the same name.');
  const gallery = list(sent.gallery, 20).map(({ src, alt }) => ({ src: sitePath(src), alt: text(alt, 300) })).filter(({ src }) => src);
  const [zoom, x, y] = Array.isArray(sent.frame) ? sent.frame : [];
  const [left, top] = Array.isArray(sent.focus) ? sent.focus : [];

  const details: Omit<CatalogProduct, 'slug' | 'name' | 'category' | 'price' | 'oldPrice' | 'stock' | 'reviews' | 'seo'> = {
    lines: lines.length ? lines.slice(0, 3) : linesOf(name),
    label: text(sent.label, 40) || name,
    sizes: SIZES.filter((size) => Array.isArray(sent.sizes) && sent.sizes.includes(size)),
    image,
    frame: [number(zoom, 'Zoom', { min: 0.2, max: 6 }), number(x, 'Left and right', { min: -100, max: 100 }), number(y, 'Up and down', { min: -100, max: 100 })],
    focus: [number(left, 'Focus', { max: 100 }), number(top, 'Focus', { max: 100 })],
    colors,
    light: tones(sent.light),
    dark: tones(sent.dark),
    description: required(sent.description, 2000, 'Description'),
    highlights,
    specs,
    ...(sent.isNew === true && { isNew: true }),
    ...(sent.photo === true && { photo: true }),
    ...(sent.small === true && { small: true }),
    ...((sent.fade === 'bottom' || sent.fade === 'right') && { fade: sent.fade }),
    ...(text(sent.rating, 10) && { rating: number(sent.rating, 'Rating', { min: 1, max: 5 }), ratingCount: text(sent.ratingCount, 20) || '1' }),
    ...(gallery.length && { gallery }),
    ...(text(sent.video, 400) && { video: link(sent.video, 'Video') }),
  };
  const badges = (Array.isArray(sent.badges) ? sent.badges : []).map((badge) => text(badge, 24)).filter(Boolean).slice(0, 3);
  if (badges.length) details.badges = badges;

  return {
    name, slug, price, oldPrice, details,
    categoryId: rowId(sent.categoryId),
    stock: number(sent.stock, 'In stock', { max: 1_000_000, whole: true }),
    hidden: sent.hidden === true,
    seo: readSeo(sent.seo),
  };
}
type Clean = ReturnType<typeof readProduct>;

interface Row {
  slug: string;
  name: string;
  category_id: string;
  price: number;
  old_price: number | null;
  stock: number;
  hidden: boolean;
  details: Record<string, unknown>;
  seo: Record<string, unknown>;
}
const same = (a: unknown, b: unknown): boolean => {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].every((key) => same((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]));
};

/** What the history of the product says about a change. */
function describe(was: Row, now: Clean, stock: number) {
  const changes: string[] = [];
  const step = (label: string, before: unknown, after: unknown) => before !== after && changes.push(`${label} ${before ?? 'none'} to ${after ?? 'none'}`);
  step('name', was.name, now.name);
  step('address', was.slug, now.slug);
  step('price', was.price, now.price);
  step('price before', was.old_price, now.oldPrice);
  step('stock', was.stock, stock);
  if (was.category_id !== now.categoryId) changes.push('category');
  if (was.hidden !== now.hidden) changes.push(now.hidden ? 'hidden' : 'shown in the shop');
  const parts: Record<string, string[]> = {
    pictures: ['image', 'photo', 'small', 'fade', 'frame', 'focus', 'gallery', 'video'],
    texts: ['lines', 'label', 'description', 'highlights', 'badges'],
    specifications: ['specs', 'sizes'],
    colours: ['colors', 'light', 'dark'],
    rating: ['rating', 'ratingCount'],
    'new arrival': ['isNew'],
  };
  for (const [label, keys] of Object.entries(parts)) {
    if (keys.some((key) => !same(was.details[key], (now.details as Record<string, unknown>)[key]))) changes.push(label);
  }
  if (!same(was.seo, now.seo)) changes.push('search settings');
  return changes;
}

/** Saves the editor. `stockWas` is the stock it was opened with: orders that came in meanwhile are not undone. */
export async function saveProduct(id: string | null, draft: ProductDraft, stockWas: number): Promise<Answer> {
  return act(
    async (me) => {
      const p = readProduct(draft ?? {});
      const values = [p.slug, p.categoryId, p.name, p.price, p.oldPrice, p.hidden, JSON.stringify(p.details), JSON.stringify(p.seo)];
      if (id === null) {
        const { rows } = await query<{ id: string }>(
          `insert into catalog (slug, category_id, name, price, old_price, hidden, details, seo, stock) values ($1, $2, $3, $4, $5, $6, $7, $8, $9) returning id::text`,
          [...values, p.stock]
        );
        await log(me, 'product', rows[0].id, `Added ${p.name}`);
        return rows[0].id;
      }
      const changes = await transaction(async (db) => {
        const { rows } = await db.query<Row>(
          `select slug, name, category_id::text, price::float8, old_price::float8, stock, hidden, details, seo from catalog where id = $1 for update`,
          [rowId(id)]
        );
        const was = rows[0];
        if (!was) throw new Problem('This product was deleted meanwhile.');
        if (HOME_SLUGS.includes(was.slug) && (p.slug !== was.slug || p.hidden)) {
          throw new Problem('The home page is designed around this product, so it cannot be hidden or get another address.');
        }
        const stock = Math.max(was.stock + p.stock - number(stockWas, 'In stock', { whole: true }), 0);
        await db.query(
          `update catalog set slug = $1, category_id = $2, name = $3, price = $4, old_price = $5, hidden = $6, details = $7, seo = $8, stock = $9, updated_at = now() where id = $10`,
          [...values, stock, id]
        );
        return describe(was, p, stock);
      });
      if (changes.length) await log(me, 'product', id, `Changed ${p.name}: ${changes.join(', ')}`);
      return id;
    },
    { tags: ['catalog'] }
  );
}

async function nameOf(id: string) {
  const { rows } = await query<{ name: string; slug: string }>('select name, slug from catalog where id = $1', [rowId(id)]);
  if (!rows.length) throw new Problem('This product was deleted meanwhile.');
  return rows[0];
}

/** Makes a hidden copy to start a similar product from. */
export async function copyProduct(id: string): Promise<Answer> {
  return act(async (me: Member) => {
    const { name, slug } = await nameOf(id);
    const { rows } = await query<{ id: string }>(
      `insert into catalog (slug, category_id, name, price, old_price, stock, hidden, details, seo)
       select $2, category_id, name || ' copy', price, old_price, 0, true, details, '{}' from catalog where id = $1 returning id::text`,
      [id, `${slug.slice(0, 60)}-copy-${Date.now().toString(36)}`]
    );
    await log(me, 'product', rows[0].id, `Added ${name} copy`);
    return rows[0].id;
  });
}

export async function deleteProduct(id: string): Promise<Answer> {
  return act(
    async (me) => {
      const { name, slug } = await nameOf(id);
      if (HOME_SLUGS.includes(slug)) throw new Problem('The home page is designed around this product, so it cannot be deleted. Set the stock to 0 to stop selling it.');
      await query('delete from catalog where id = $1', [id]);
      await log(me, 'product', id, `Deleted ${name}`);
    },
    { tags: ['catalog'] }
  );
}
