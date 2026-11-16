import mongoose, { Schema, Model } from 'mongoose';
import { Product as ProductType } from '@/lib/types';

const ProductSchema = new Schema<ProductType>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    tagline: { type: String, default: '' },
    price: { type: Number, required: true },
    originalPrice: { type: Number, required: true },
    discountPercentage: { type: Number, default: 0 },
    category: {
      type: String,
      required: true,
      enum: ['smartphones', 'laptops', 'audio', 'gaming', 'wearables', 'drones', 'accessories'],
    },
    brand: { type: String, required: true },
    rating: { type: Number, default: 4.8 },
    reviewsCount: { type: Number, default: 0 },
    stock: { type: Number, default: 50 },
    isFeatured: { type: Boolean, default: false },
    isFlashDeal: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    badge: { type: String, default: '' },
    images: [{ type: String }],
    thumbnail: { type: String, required: true },
    description: { type: String, required: true },
    highlights: [{ type: String }],
    specs: { type: Map, of: String },
    colors: [
      {
        name: { type: String },
        hex: { type: String },
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const ProductModel: Model<ProductType> =
  mongoose.models.Product || mongoose.model<ProductType>('Product', ProductSchema);
