import type { CatalogProduct } from '@/lib/data/catalog';

/** Product data for search engines, made from the product itself. */
export const autoSchema = (product: Pick<CatalogProduct, 'name' | 'description' | 'slug' | 'category' | 'price' | 'stock'>) => ({
  '@context': 'https://schema.org/',
  '@type': 'Product',
  name: product.name,
  description: product.description,
  sku: product.slug,
  category: product.category,
  offers: {
    '@type': 'Offer',
    priceCurrency: 'USD',
    price: product.price,
    itemCondition: 'https://schema.org/NewCondition',
    availability: `https://schema.org/${product.stock > 0 ? 'InStock' : 'OutOfStock'}`,
  },
});

/** For a script element: "<" is escaped, so no text in it can end the script. */
export const schemaText = (schema: string) => schema.replaceAll('<', '\\u003c');
