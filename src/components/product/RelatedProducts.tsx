import React from 'react';
import Link from 'next/link';
import { paletteVars } from '@/components/home/palette';
import { Reveal } from '@/components/motion/Reveal';
import { TextReveal } from '@/components/motion/TextReveal';
import { formatMoney } from '@/lib/cart/pricing';
import { CatalogProduct, productPath, relatedTo } from '@/lib/data/catalog';
import { ProductPicture } from './ProductPicture';

export function RelatedProducts({ catalog, product }: { catalog: CatalogProduct[]; product: CatalogProduct }) {
  return (
    <section className="overflow-clip max-w-[1600px] w-full mx-auto px-5 lg:px-20 pt-16 lg:pt-24 pb-20 lg:pb-32">
      <TextReveal text="More to discover" className="product-heading" />
      <ul className="mt-20 lg:mt-28 grid grid-cols-2 lg:grid-cols-4 gap-x-4 lg:gap-x-6 gap-y-20">
        {relatedTo(catalog, product).map((other, i) => (
          <li key={other.slug}>
            <Reveal delay={i * 0.08} y={90}>
              <Link href={productPath(other.slug)} className="product-more">
                <span className="palette product-more-panel" style={paletteVars(other)}>
                  <span className={`product-more-picture ${other.photo ? 'product-more-photo' : ''}`}>
                    <ProductPicture product={other} sizes="(min-width: 1024px) 420px, 60vw" />
                  </span>
                </span>
                <span className="mt-4 flex flex-wrap items-baseline justify-between gap-x-3 text-lg lg:text-xl font-medium tracking-[-0.02em]">
                  {other.name}
                  <span className="tabular-nums text-[#0258b8] dark:text-[#63b1ff]">{formatMoney(other.price)}</span>
                </span>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
