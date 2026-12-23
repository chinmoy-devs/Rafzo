'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useMotionValueEvent } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { paletteVars, vars } from '@/components/home/palette';
import { ProductPicture } from '@/components/product/ProductPicture';
import { useCatalog } from '@/lib/context/CatalogContext';
import { CatalogProduct, productPath } from '@/lib/data/catalog';
import { clamp, ease, lerp, seg } from '@/lib/film/math';
import { usePrefersReducedMotion, useStageProgress } from '@/lib/motion/hooks';
import { smoothScrollTo } from '@/lib/motion/smoothScroll';

/** Both walls are two products high. The first ones hang next to the end wall. */
function wallsOf(products: CatalogProduct[]) {
  const [first, second, third, ...others] = products.filter((_, i) => i % 2 === 0);
  return {
    // The end wall is yellow, so the yellow headphones hang one column further
    left: [first, third, second, ...others].filter(Boolean).slice(0, 8),
    right: products.filter((_, i) => i % 2 === 1).slice(0, 8),
  };
}

/** Distances are in hundredths of the stage height, like the --u of the stylesheet. */
const CAMERA = 110;
/** How far the title stands in front of the end wall. */
const TITLE = 60;

function Wall({ side, products }: { side: 'left' | 'right'; products: CatalogProduct[] }) {
  return (
    <div className={`aisle-wall aisle-${side}`}>
      {products.map((product, i) => (
        <Link
          key={product.slug}
          href={productPath(product.slug)}
          tabIndex={-1}
          draggable={false}
          className="palette aisle-tile"
          data-column={Math.floor(i / 2)}
          style={{ ...paletteVars(product), ...vars({ '--column': Math.floor(i / 2), '--row': i % 2 }) }}
        >
          <span className="aisle-picture">
            <ProductPicture product={product} sizes="(min-width: 768px) 560px, 70vw" priority={i < 4} />
          </span>
          <span className="aisle-name">{product.name}</span>
        </Link>
      ))}
    </div>
  );
}

/** A walk between two walls of products. At the end the walls swing open into one flat wall. */
export function Aisle() {
  const { products } = useCatalog();
  const walls = wallsOf(products);
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const look = useRef({ x: 0, y: 0, toX: 0, toY: 0, frame: 0 });
  const reduced = usePrefersReducedMotion();
  const progress = useStageProgress(section);

  const draw = useCallback((p: number) => {
    const el = stage.current;
    if (!el) return;
    const portrait = window.innerWidth <= window.innerHeight;
    // Every value goes only to the elements that use it, so the browser has little to work out again
    const set = (selector: string, name: string, value: number | string) =>
      el.querySelectorAll<HTMLElement>(selector).forEach((node) => node.style.setProperty(name, String(value)));
    const open = seg(p, 0.5, 0.84, ease.inOut);
    // The first frame starts where the walls just reach past the sides of the screen
    const start = portrait ? -140 : -clamp(31 + (CAMERA * 106 * window.innerHeight) / (100 * window.innerWidth), 60, 140);
    const walked = lerp(start, 16, seg(p, 0, 0.62, ease.soft));
    // While the walls open, the camera steps back again
    set('.aisle-world', '--z', walked - (portrait ? 66 : 16) * open);
    // An upright screen is too narrow for the flat wall, so there it stays half open
    set('.aisle-wall', '--wall', `${lerp(portrait ? 68 : 78, portrait ? 54 : 0, open)}deg`);

    // The letters step aside just before the camera walks through them
    const distance = CAMERA - walked - TITLE;
    set('.aisle-title b', '--part', clamp((120 - distance) / 80) ** 2);
    set('.aisle-title', '--title', clamp((distance - 40) / 16));
    set('.aisle-end', '--arrive', clamp((58 - distance) / 20));

    // Once the wall is flat, the products jump out of it one column after another
    el.querySelectorAll<HTMLElement>('.aisle-tile').forEach((tile) => {
      const from = 0.8 + Number(tile.dataset.column) * 0.025;
      const jump = Math.sin(Math.PI * seg(p, from, from + 0.13, ease.linear)).toFixed(3);
      if (tile.dataset.jump === jump) return;
      tile.dataset.jump = jump;
      tile.style.setProperty('--jump', jump);
    });

    const { x, y } = look.current;
    set('.aisle-world', '--look-x', `${x * 5 * (1 - open)}deg`);
    set('.aisle-world', '--look-y', `${y * -3 * (1 - open)}deg`);
  }, []);

  useMotionValueEvent(progress, 'change', draw);
  useEffect(() => {
    const redraw = () => draw(progress.get());
    redraw();
    window.addEventListener('resize', redraw);
    const eyes = look.current;
    return () => {
      window.removeEventListener('resize', redraw);
      cancelAnimationFrame(eyes.frame);
    };
  }, [draw, progress]);

  /** The camera turns toward the cursor and settles there. */
  const turnTo = (x: number, y: number) => {
    const eyes = look.current;
    eyes.toX = x;
    eyes.toY = y;
    cancelAnimationFrame(eyes.frame);
    const step = () => {
      eyes.x = lerp(eyes.x, eyes.toX, 0.07);
      eyes.y = lerp(eyes.y, eyes.toY, 0.07);
      draw(progress.get());
      if (Math.abs(eyes.toX - eyes.x) + Math.abs(eyes.toY - eyes.y) > 0.004) eyes.frame = requestAnimationFrame(step);
    };
    eyes.frame = requestAnimationFrame(step);
  };

  return (
    <section ref={section} className={`aisle ${reduced ? 'aisle-still' : ''}`}>
      <div
        ref={stage}
        className="aisle-stage"
        onPointerMove={(e) => {
          if (reduced || e.pointerType !== 'mouse') return;
          turnTo(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5);
        }}
        onPointerLeave={() => !reduced && turnTo(0, 0)}
      >
        <div className="aisle-world">
          <span className="aisle-floor" aria-hidden="true" />
          <div className="aisle-end">
            <p>
              <b>{products.length}</b>
              products
            </p>
            <button type="button" onClick={() => smoothScrollTo('#products')} aria-label="Go to the product list">
              <ArrowDown aria-hidden="true" />
            </button>
          </div>
          {/* The same products are in the list below, so screen readers skip the walls */}
          <div className="aisle-walls" aria-hidden="true">
            <Wall side="left" products={walls.left} />
            <Wall side="right" products={walls.right} />
          </div>
        </div>
        {/* A layer of its own, because the walls would cut through the letters */}
        <div className="aisle-world">
          <h1 className="aisle-title">
            <span className="sr-only">Shop</span>
            {[...'Shop'].map((letter, i) => (
              <b key={i} aria-hidden="true" style={vars({ '--i': i, '--side': i - 1.5 })}>
                <i>{letter}</i>
              </b>
            ))}
          </h1>
        </div>
      </div>
    </section>
  );
}
