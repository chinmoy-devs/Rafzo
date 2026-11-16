import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { ProductModel } from '@/models/Product';
import { SAMPLE_PRODUCTS } from '@/lib/data/sampleProducts';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');

    // Attempt connecting to MongoDB
    try {
      await connectToDatabase();
      const query: any = {};
      if (category && category !== 'all') {
        query.category = category;
      }
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { brand: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
        ];
      }

      const products = await ProductModel.find(query).lean();
      if (products && products.length > 0) {
        return NextResponse.json({ success: true, source: 'mongodb', data: products });
      }
    } catch {
      // MongoDB connection not yet configured in local environment, fallback to memory
    }

    // In-memory fallback
    let results = [...SAMPLE_PRODUCTS];
    if (category && category !== 'all') {
      results = results.filter((p) => p.category === category);
    }
    if (search) {
      const term = search.toLowerCase();
      results = results.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.brand.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term)
      );
    }

    return NextResponse.json({ success: true, source: 'fallback', data: results });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to fetch products' },
      { status: 500 }
    );
  }
}
