'use client';

import React, { useState, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PageHeroBanner } from '@/components/common/PageHeroBanner';
import { useCart } from '@/lib/context/CartContext';
import { Product } from '@/lib/types';
import {
  Star,
  ShoppingBag,
  Heart,
  ShieldCheck,
  Truck,
  RotateCcw,
  Check,
  Plus,
  Minus,
  CheckCircle2
} from 'lucide-react';

interface ProductData {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviewsCount: number;
  badge: string;
  description: string;
  images: string[];
  colors: { name: string; hex: string }[];
  features: string[];
  specs: { label: string; value: string }[];
  reviews: { author: string; date: string; rating: number; comment: string }[];
}

const PRODUCT_DATABASE: Record<string, ProductData> = {
  'airpods-pro-2nd-gen': {
    id: 'prod-2',
    slug: 'airpods-pro-2nd-gen',
    name: 'AirPods Pro 2nd Gen',
    category: 'Headphones',
    price: 249.99,
    originalPrice: 349.99,
    rating: 4.7,
    reviewsCount: 642,
    badge: 'Best Seller',
    description:
      'Experience premium wireless listening with a sleek, compact design crafted for everyday convenience. Featuring next-generation Active Noise Cancellation, Adaptive Audio, and up to 30 hours of battery life with the MagSafe Charging Case.',
    images: [
      '/assets/figma/imgMagnific3DWhiteHeadphonesOnASandySurfaceWithABlue835391.png',
      '/assets/figma/imgMagnificSleekBlackHeadphones88051.png',
      '/assets/figma/imgImage752.png',
      '/assets/figma/imgSmartWatchRealisticImageBlack1.png',
    ],
    colors: [
      { name: 'White', hex: '#ffffff' },
      { name: 'Space Gray', hex: '#4b5563' },
      { name: 'Midnight Blue', hex: '#1e3a8a' },
    ],
    features: [
      'Active Noise Cancellation reduces up to 2x more unwanted background noise',
      'Adaptive Audio dynamically blends Transparency mode and ANC',
      'Personalized Spatial Audio with dynamic head tracking places sound all around you',
      'Up to 6 hours of listening time with ANC enabled (30 hours total with case)',
      'Precision Finding with U1 chip in the MagSafe Charging Case',
      'IPX4 dust, sweat, and water resistance for earphones and case',
    ],
    specs: [
      { label: 'Audio Technology', value: 'Custom high-excursion Apple driver, High dynamic range amplifier' },
      { label: 'Sensors', value: 'Dual beamforming microphones, Inward-facing microphone, Skin-detect' },
      { label: 'Chip', value: 'Apple H2 headphone chip, Apple U1 chip in case' },
      { label: 'Connectivity', value: 'Bluetooth 5.3 wireless technology' },
      { label: 'Battery Life', value: 'Up to 6 hrs listening (single charge), 30 hrs total with charging case' },
      { label: 'Dimensions', value: '30.9 x 21.8 x 24.0 mm (Each earbud)' },
      { label: 'Weight', value: '5.3 grams (Earbud), 50.8 grams (Case)' },
    ],
    reviews: [
      {
        author: 'Marcus Chen',
        date: '2 weeks ago',
        rating: 5,
        comment: 'The noise cancellation is astounding compared to Gen 1. Bass response is tighter, and the battery case speaker is super helpful.',
      },
      {
        author: 'Sophia Vance',
        date: '1 month ago',
        rating: 5,
        comment: 'Crystal-clear audio clarity and seamless switching between Mac and iPhone. Wouldn’t travel without these.',
      },
      {
        author: 'Liam K.',
        date: '1 month ago',
        rating: 4,
        comment: 'Great comfort and battery life. Highly recommend buying the foam tips for workouts.',
      },
    ],
  },
};

function getProductBySlug(slug: string): ProductData {
  if (PRODUCT_DATABASE[slug]) return PRODUCT_DATABASE[slug];

  return {
    id: `prod-${slug}`,
    slug: slug,
    name: slug
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' '),
    category: 'Electronics',
    price: 399.0,
    originalPrice: 499.0,
    rating: 4.8,
    reviewsCount: 320,
    badge: 'Popular',
    description:
      'Engineered with high-grade components for uncompromising speed, durability, and immersive performance. Backed by Rafzo official warranty.',
    images: [
      '/assets/figma/imgMagnificPhotoAPersonsHandHoldingADarkGrayIphone14710951.png',
      '/assets/figma/imgMagnificSleekBlackHeadphones88051.png',
      '/assets/figma/imgRectangle891.png',
      '/assets/figma/imgSmartWatchRealisticImageBlack1.png',
    ],
    colors: [
      { name: 'Space Black', hex: '#111827' },
      { name: 'Titanium Blue', hex: '#0582ff' },
      { name: 'Silver', hex: '#e2e8f0' },
    ],
    features: [
      'Precision aerospace aluminum chassis',
      'Ultra low latency high-fidelity signal processing',
      'Full day battery longevity with fast charging protocol',
      'Engineered for maximum ergonomic comfort',
    ],
    specs: [
      { label: 'Build Material', value: 'Titanium & Glass' },
      { label: 'Connectivity', value: 'Ultra-wideband Bluetooth & Wi-Fi 6E' },
      { label: 'Warranty', value: '1-Year Official Rafzo Warranty' },
    ],
    reviews: [
      {
        author: 'Alex Rivera',
        date: '3 weeks ago',
        rating: 5,
        comment: 'Exceeded all expectations. Fast shipping and premium packaging!',
      },
    ],
  };
}

function toProduct(data: ProductData, selectedImage: string): Product {
  return {
    _id: data.id,
    name: data.name,
    slug: data.slug,
    tagline: data.badge,
    price: data.price,
    originalPrice: data.originalPrice,
    discountPercentage: Math.round(
      ((data.originalPrice - data.price) / data.originalPrice) * 100
    ),
    category: data.category,
    brand: 'Rafzo',
    rating: data.rating,
    reviewsCount: data.reviewsCount,
    stock: 15,
    images: data.images,
    thumbnail: selectedImage,
    description: data.description,
    highlights: data.features,
    specs: {},
    colors: data.colors,
  };
}

function ProductDetailContent() {
  const params = useParams();
  const slug = (params?.slug as string) || 'airpods-pro-2nd-gen';
  const product = getProductBySlug(slug);

  const { addToCart, toggleWishlist, isInWishlist } = useCart();

  const [selectedImage, setSelectedImage] = useState<string>(product.images[0]);
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0].name);
  const [quantity, setQuantity] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'overview' | 'specs' | 'reviews'>('overview');
  const [addedAnimation, setAddedAnimation] = useState<boolean>(false);

  const handleAddToCart = () => {
    addToCart(toProduct(product, selectedImage), quantity, selectedColor);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 2000);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#020d18] text-slate-900 dark:text-white flex flex-col transition-colors duration-200">
      <Header activeNav="shop" />

      {/* Hero Banner with Figma breadcrumbs and background */}
      <PageHeroBanner
        title={product.name}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Shop', href: '/shop' },
          { label: product.name },
        ]}
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-[84px] py-12 sm:py-16 space-y-16">
        {/* Top Product View: Gallery & Purchase Column */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          {/* Left: Gallery Column */}
          <div className="space-y-4">
            {/* Main Stage Image */}
            <div className="relative w-full h-[400px] sm:h-[480px] bg-slate-50 dark:bg-[#041221] rounded-2xl border border-slate-200 dark:border-[#449df6]/30 overflow-hidden p-8 flex items-center justify-center shadow-sm dark:shadow-xl">
              <span className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full text-xs font-bold bg-[#0582ff] text-white shadow-[0_0_12px_rgba(5,130,255,0.4)]">
                {product.badge}
              </span>
              <div className="relative w-full h-full">
                <Image
                  src={selectedImage}
                  alt={product.name}
                  fill
                  className="object-contain transition-all duration-300"
                  priority
                />
              </div>
            </div>

            {/* Thumbnail Row */}
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`relative w-20 h-20 rounded-xl bg-slate-50 dark:bg-[#041221] border p-2 shrink-0 transition-all cursor-pointer ${
                    selectedImage === img
                      ? 'border-[#0582ff] ring-2 ring-[#0582ff]/50'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <Image
                    src={img}
                    alt={`Thumbnail ${idx + 1}`}
                    fill
                    className="object-contain p-1"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Right: Buy Box & Specs */}
          <div className="space-y-6">
            <div>
              <span className="text-xs font-semibold text-[#0582ff] uppercase tracking-wider">
                {product.category}
              </span>
              <h1 className="text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white mt-1">
                {product.name}
              </h1>

              {/* Rating */}
              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(product.rating) ? 'fill-current' : 'opacity-40'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                  {product.rating}
                </span>
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  ({product.reviewsCount} verified reviews)
                </span>
              </div>
            </div>

            {/* Price Row */}
            <div className="flex items-baseline gap-4 py-3 border-y border-slate-200 dark:border-slate-800">
              <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
                ${product.price.toFixed(2)}
              </span>
              <span className="text-base text-slate-400 dark:text-slate-500 line-through">
                ${product.originalPrice.toFixed(2)}
              </span>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/30">
                Save ${(product.originalPrice - product.price).toFixed(2)} (
                {Math.round(
                  ((product.originalPrice - product.price) / product.originalPrice) * 100
                )}
                % OFF)
              </span>
            </div>

            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              {product.description}
            </p>

            {/* Color Variant Picker */}
            <div className="space-y-3">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Color: <span className="text-slate-900 dark:text-white font-medium">{selectedColor}</span>
              </label>
              <div className="flex items-center gap-3">
                {product.colors.map((color) => {
                  const isSelected = selectedColor === color.name;
                  return (
                    <button
                      key={color.name}
                      onClick={() => setSelectedColor(color.name)}
                      className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#0582ff] bg-[#0582ff]/10 dark:bg-[#0582ff]/20 text-[#0582ff] font-semibold'
                          : 'border-slate-300 dark:border-slate-800 bg-white dark:bg-[#041221] text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-700'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-600"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span>{color.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Stepper & Buttons */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-4">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Quantity:
                </label>
                <div className="flex items-center bg-slate-100 dark:bg-[#041221] border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2.5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-12 text-center text-sm font-semibold text-slate-900 dark:text-white">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-2.5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
                <button
                  onClick={handleAddToCart}
                  className="w-full sm:flex-1 py-3.5 px-6 rounded-xl bg-[#0582ff] hover:bg-[#046fd8] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(5,130,255,0.4)] transition-all cursor-pointer active:scale-95"
                >
                  {addedAnimation ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Added to Cart!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`p-3.5 rounded-xl border transition-colors cursor-pointer flex items-center justify-center ${
                    isInWishlist(product.id)
                      ? 'border-rose-500 bg-rose-500/10 text-rose-500'
                      : 'border-slate-300 dark:border-slate-800 bg-white dark:bg-[#041221] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-400 dark:hover:border-slate-700'
                  }`}
                  title="Add to Wishlist"
                >
                  <Heart
                    className={`w-5 h-5 ${isInWishlist(product.id) ? 'fill-current' : ''}`}
                  />
                </button>
              </div>
            </div>

            {/* Value Props / Trust Badges */}
            <div className="grid grid-cols-3 gap-3 pt-6 border-t border-slate-200 dark:border-slate-800 text-center">
              <div className="p-3 bg-slate-50 dark:bg-[#041221] rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm">
                <Truck className="w-5 h-5 text-[#0582ff] mx-auto mb-1.5" />
                <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block">
                  Free Express Delivery
                </span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-[#041221] rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm">
                <ShieldCheck className="w-5 h-5 text-[#0582ff] mx-auto mb-1.5" />
                <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block">
                  1-Year Official Warranty
                </span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-[#041221] rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm">
                <RotateCcw className="w-5 h-5 text-[#0582ff] mx-auto mb-1.5" />
                <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block">
                  30-Day Hassle Returns
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabbed Info Section (Overview, Specifications, Reviews) */}
        <section className="bg-white dark:bg-[#041221] rounded-2xl border border-slate-200 dark:border-[#449df6]/30 overflow-hidden shadow-sm dark:shadow-xl">
          {/* Tab Navigation */}
          <div className="flex border-b border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-8 py-4 text-sm font-semibold transition-all cursor-pointer border-b-2 ${
                activeTab === 'overview'
                  ? 'border-[#0582ff] text-[#0582ff] bg-[#0582ff]/5'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('specs')}
              className={`px-8 py-4 text-sm font-semibold transition-all cursor-pointer border-b-2 ${
                activeTab === 'specs'
                  ? 'border-[#0582ff] text-[#0582ff] bg-[#0582ff]/5'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Specifications
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`px-8 py-4 text-sm font-semibold transition-all cursor-pointer border-b-2 ${
                activeTab === 'reviews'
                  ? 'border-[#0582ff] text-[#0582ff] bg-[#0582ff]/5'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Reviews ({product.reviewsCount})
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-8 sm:p-12">
            {activeTab === 'overview' && (
              <div className="space-y-6 max-w-4xl">
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Sound Like Never Before</h3>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-sm sm:text-base">
                  The {product.name} deliver an immersive acoustic experience powered by cutting-edge digital signal processing. Engineered to adapt seamlessly to your ear anatomy and ambient noise environments in real time.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                  {product.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-4 bg-slate-50 dark:bg-[#020d18] rounded-xl border border-slate-200 dark:border-slate-800">
                      <div className="w-5 h-5 rounded-full bg-[#0582ff]/20 text-[#0582ff] flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'specs' && (
              <div className="max-w-3xl">
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Technical Specifications</h3>
                <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50 dark:bg-[#020d18]">
                  {product.specs.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 p-4 text-sm">
                      <span className="font-semibold text-slate-600 dark:text-slate-400">{item.label}</span>
                      <span className="sm:col-span-2 text-slate-900 dark:text-white font-normal mt-1 sm:mt-0">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-8 max-w-4xl">
                <div className="flex flex-col sm:flex-row items-center gap-8 p-6 bg-slate-50 dark:bg-[#020d18] rounded-2xl border border-slate-200 dark:border-slate-800">
                  <div className="text-center sm:text-left shrink-0">
                    <span className="text-5xl font-extrabold text-slate-900 dark:text-white block">
                      {product.rating}
                    </span>
                    <div className="flex items-center gap-1 text-amber-400 my-2 justify-center sm:justify-start">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Based on {product.reviewsCount} customer ratings
                    </span>
                  </div>

                  <div className="flex-1 w-full space-y-2 border-t sm:border-t-0 sm:border-l border-slate-200 dark:border-slate-800 pt-4 sm:pt-0 sm:pl-8">
                    {[
                      { stars: 5, pct: 84 },
                      { stars: 4, pct: 12 },
                      { stars: 3, pct: 3 },
                      { stars: 2, pct: 1 },
                      { stars: 1, pct: 0 },
                    ].map((row) => (
                      <div key={row.stars} className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                        <span className="w-6">{row.stars} ★</span>
                        <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#0582ff] rounded-full"
                            style={{ width: `${row.pct}%` }}
                          />
                        </div>
                        <span className="w-8 text-right font-medium">{row.pct}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  {product.reviews.map((rev, idx) => (
                    <div
                      key={idx}
                      className="p-6 bg-slate-50 dark:bg-[#020d18] rounded-xl border border-slate-200 dark:border-slate-800 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h5 className="font-semibold text-slate-900 dark:text-white text-sm">{rev.author}</h5>
                          <span className="text-xs text-slate-500">{rev.date}</span>
                        </div>
                        <div className="flex items-center gap-1 text-amber-400">
                          {[...Array(rev.rating)].map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-current" />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
                        “{rev.comment}”
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white dark:bg-[#020d18]" />}>
      <ProductDetailContent />
    </Suspense>
  );
}
