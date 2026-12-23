import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import './cart.css';

/** Three products lean in the middle of the page and lead back to the shop. */
export function EmptyCart({ title = 'Your cart is empty' }: { title?: string }) {
  const tiles = [
    ['/assets/figma/imgMagnificSleekBlackHeadphones88051.png', 'bg-[#ffd25a] -rotate-12 translate-y-4', 'scale-[1.5]'],
    ['/assets/figma/imgImage55.png', 'bg-[#bcd9ff] z-10', 'scale-[1.2]'],
    ['/assets/figma/imgImage59.png', 'bg-[#cdec8c] rotate-12 translate-y-4', 'scale-[1.1]'],
  ];
  return (
    <div className="min-h-[62svh] flex flex-col items-center justify-center text-center py-16">
      <div className="flex justify-center" aria-hidden="true">
        {tiles.map(([src, tile, zoom]) => (
          <div key={src} className={`relative w-[clamp(100px,15vw,190px)] aspect-[0.85] -mx-2 rounded-[24px] ${tile}`}>
            <Image src={src} alt="" fill sizes="200px" className={`object-contain ${zoom}`} />
          </div>
        ))}
      </div>
      <h1 className="buy-title mt-14 !text-[clamp(40px,6vw,88px)] text-balance">{title}</h1>
      <Link href="/shop" className="buy-button mt-9">
        Explore Shop
        <ArrowRight size={20} aria-hidden="true" />
      </Link>
    </div>
  );
}
