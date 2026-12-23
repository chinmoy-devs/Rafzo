import { query } from '@/lib/db';
import { SAMPLE_PRODUCTS } from '@/lib/data/sampleProducts';

/** Adds the sample products that are missing. Works with "npm run dev" only, so visitors of the live site cannot use it. */
export async function GET(request: Request) {
  // Reading the address keeps this from running during the build
  void request.url;
  if (process.env.NODE_ENV !== 'development') return new Response(null, { status: 404 });
  try {
    let added = 0;
    for (const p of SAMPLE_PRODUCTS) {
      const { rowCount } = await query(
        `insert into products (slug, name, tagline, price, original_price, discount_percentage, category, brand, rating,
           reviews_count, stock, is_featured, is_flash_deal, is_new_arrival, badge, thumbnail, description,
           images, highlights, specs, colors)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)
         on conflict (slug) do nothing`,
        [
          p.slug, p.name, p.tagline, p.price, p.originalPrice, p.discountPercentage, p.category, p.brand, p.rating,
          p.reviewsCount, p.stock, p.isFeatured ?? false, p.isFlashDeal ?? false, p.isNewArrival ?? false, p.badge ?? '',
          p.thumbnail, p.description,
          JSON.stringify(p.images), JSON.stringify(p.highlights), JSON.stringify(p.specs), JSON.stringify(p.colors),
        ]
      );
      added += rowCount ?? 0;
    }
    return Response.json({ success: true, message: `Added ${added} of ${SAMPLE_PRODUCTS.length} sample products.` });
  } catch (error) {
    console.error('Seeding failed:', error);
    return Response.json({ success: false, error: 'The database did not answer. Check DATABASE_URL and run "npm run db".' }, { status: 503 });
  }
}
