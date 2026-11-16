import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { ProductModel } from '@/models/Product';
import { SAMPLE_PRODUCTS } from '@/lib/data/sampleProducts';

export async function GET() {
  try {
    await connectToDatabase();
    
    // Clear and insert
    await ProductModel.deleteMany({});
    const inserted = await ProductModel.insertMany(
      SAMPLE_PRODUCTS.map(({ _id, ...rest }) => rest)
    );

    return NextResponse.json({
      success: true,
      message: `Successfully seeded ${inserted.length} electronic products to MongoDB!`,
      data: inserted,
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        error: err.message || 'Failed to seed MongoDB database',
        hint: 'Please ensure MONGODB_URI is provided in .env.local and your MongoDB instance is running.',
      },
      { status: 500 }
    );
  }
}
