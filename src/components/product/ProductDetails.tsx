'use client';

import React from 'react';
import Image from 'next/image';
import { RotateCcw, ShieldCheck, Star, Truck } from 'lucide-react';
import { Reveal } from '@/components/motion/Reveal';
import { TextReveal } from '@/components/motion/TextReveal';
import type { CatalogProduct } from '@/lib/data/catalog';
import { usePrefersReducedMotion } from '@/lib/motion/hooks';

const SERVICE = [
  { icon: Truck, text: 'Free Express Delivery' },
  { icon: ShieldCheck, text: '1-Year Official Warranty' },
  { icon: RotateCcw, text: '30-Day Hassle-Free Returns' },
];

function Stars({ rating }: { rating: number }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className="inline-flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={20} strokeWidth={0} className={n <= Math.round(rating) ? 'fill-[#ffb400]' : 'fill-slate-300 dark:fill-slate-600'} aria-hidden="true" />
      ))}
    </span>
  );
}

const YOUTUBE = /^https:\/\/(?:www\.)?(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/;

function Film({ address, name }: { address: string; name: string }) {
  const id = YOUTUBE.exec(address)?.[1];
  return (
    <div className="product-gallery-film">
      {id ? (
        <iframe src={`https://www.youtube-nocookie.com/embed/${id}`} title={`Video of ${name}`} loading="lazy" allow="fullscreen; picture-in-picture" />
      ) : (
        <video src={address} controls playsInline preload="metadata" aria-label={`Video of ${name}`} />
      )}
    </div>
  );
}

export function ProductDetails({ product }: { product: CatalogProduct }) {
  const reduced = usePrefersReducedMotion();
  return (
    <section className="max-w-[1600px] mx-auto px-5 lg:px-20 pt-20 lg:pt-32 pb-16 lg:pb-24">
      <div className="grid lg:grid-cols-[1.05fr_1fr] gap-14 lg:gap-[7vw]">
        <div className="lg:sticky lg:top-[120px] self-start">
          <Reveal>
            <p className="text-[clamp(25px,2.7vw,44px)] font-medium tracking-[-0.03em] leading-[1.22] text-pretty">{product.description}</p>
          </Reveal>
          {product.rating && (
            <p className="mt-8 flex items-center gap-3 text-lg">
              <Stars rating={product.rating} />
              <span className="font-semibold">{product.rating.toFixed(1)}</span>
              <span className="text-slate-600 dark:text-slate-300">({product.ratingCount})</span>
            </p>
          )}
          <ul className="mt-8 grid gap-3 text-lg">
            {SERVICE.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <Icon size={22} className="text-[#0258b8] dark:text-[#63b1ff]" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div>
          {reduced && (
            <ul className="mb-14 grid gap-7">
              {product.highlights.map(({ title, note }) => (
                <li key={title}>
                  <h2 className="text-[28px] font-semibold tracking-[-0.03em]">{title}</h2>
                  <p className="mt-1 text-lg">{note}</p>
                </li>
              ))}
            </ul>
          )}
          {product.specs.length > 0 && <TextReveal text="Specifications" className="product-heading" />}
          <dl className="mt-8 lg:mt-10">
            {product.specs.map(([label, value]) => (
              <div key={label} className="product-spec">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {(product.gallery || product.video) && (
        <div className="product-gallery">
          {product.video && <Film address={product.video} name={product.name} />}
          {product.gallery?.map(({ src, alt }, i) => (
            <Reveal key={`${src} ${i}`} className="product-gallery-picture">
              <Image src={src} alt={alt} fill sizes="(min-width: 1024px) 800px, 100vw" className="object-contain" />
            </Reveal>
          ))}
        </div>
      )}

      {product.reviews && (
        <div className="mt-24 lg:mt-36">
          <TextReveal text="Reviews" className="product-heading" />
          <ul className="mt-8 lg:mt-12 grid lg:grid-cols-3 gap-10 lg:gap-14">
            {product.reviews.map(({ author, rating, comment }, i) => (
              <li key={i}>
                <Stars rating={rating} />
                <p className="mt-4 text-xl leading-relaxed">{comment}</p>
                <p className="mt-4 text-lg font-semibold">{author}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
