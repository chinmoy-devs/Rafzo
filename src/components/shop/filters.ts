import type { CatalogProduct } from '@/lib/data/catalog';

export interface Filters {
  /** 'in' and / or 'out'. Nothing ticked means no limit, here and in every other group. */
  stock: string[];
  categories: string[];
  colour: string;
  size: string;
}
export const NO_FILTERS: Filters = { stock: [], categories: [], colour: '', size: '' };

/** Categories come from the products, so a new product brings its own filter. */
export const categoriesOf = (products: CatalogProduct[]) => [...new Set(products.map((p) => p.category))];

const COLOURS = [
  { name: 'White', hex: '#ffffff' },
  { name: 'Red', hex: '#ef4444' },
  { name: 'Green', hex: '#22c55e' },
  { name: 'Blue', hex: '#0582ff' },
];
/** The usual colours, then every other one that a product comes in. */
export const coloursOf = (products: CatalogProduct[]) => [
  ...new Map([...COLOURS, ...products.flatMap((p) => p.colors)].reverse().map((colour) => [colour.name, colour])).values(),
].reverse();
export const SIZES = ['Large', 'Medium', 'Small'];
export const SORTS = { featured: 'Featured', newest: 'Newest', 'price-low': 'Price: Low to High', 'price-high': 'Price: High to Low' };
export type Sort = keyof typeof SORTS;

export const matches = (p: CatalogProduct, f: Filters, query: string) => {
  const q = query.trim().toLowerCase();
  return (
    (!q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)) &&
    (!f.stock.length || f.stock.includes(p.stock > 0 ? 'in' : 'out')) &&
    (!f.categories.length || f.categories.includes(p.category)) &&
    (!f.colour || p.colors.some(({ name }) => name === f.colour)) &&
    (!f.size || p.sizes.includes(f.size))
  );
};

const ORDER: Record<Sort, (a: CatalogProduct, b: CatalogProduct) => number> = {
  featured: () => 0,
  newest: (a, b) => Number(!!b.isNew) - Number(!!a.isNew),
  'price-low': (a, b) => a.price - b.price,
  'price-high': (a, b) => b.price - a.price,
};

export const findProducts = (products: CatalogProduct[], filters: Filters, query: string, sort: Sort) =>
  products.filter((p) => matches(p, filters, query)).sort(ORDER[sort]);

export const toggle = (list: string[], value: string) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
