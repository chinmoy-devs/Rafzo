import { query } from '@/lib/db';
import { SAMPLE_PRODUCTS } from '@/lib/data/sampleProducts';
import { Product } from '@/lib/types';

const COLUMNS = `
  id::text as "_id", name, slug, tagline, price::float8 as price, original_price::float8 as "originalPrice",
  discount_percentage as "discountPercentage", category, brand, rating, reviews_count as "reviewsCount", stock,
  is_featured as "isFeatured", is_flash_deal as "isFlashDeal", is_new_arrival as "isNewArrival", badge,
  images, thumbnail, description, highlights, specs, colors`;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category') || 'all';
  const search = (searchParams.get('search') || '').replaceAll('\0', '').toLowerCase();

  try {
    const { rows } = await query<Product>(
      `select ${COLUMNS} from products
       where ($1 = 'all' or category = $1)
         and ($2 = '' or strpos(lower(concat_ws(' ', name, brand, description)), $2) > 0)
       order by id`,
      [category, search]
    );
    if (rows.length > 0) return Response.json({ success: true, source: 'postgres', data: rows });
  } catch (error) {
    console.warn('Products come from the sample list, the database did not answer:', error instanceof Error ? error.message : error);
  }

  const data = SAMPLE_PRODUCTS.filter(
    (p) =>
      (category === 'all' || p.category === category) &&
      `${p.name} ${p.brand} ${p.description}`.toLowerCase().includes(search)
  );
  return Response.json({ success: true, source: 'fallback', data });
}
