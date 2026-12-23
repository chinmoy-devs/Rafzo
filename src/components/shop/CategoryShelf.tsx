'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Palette, paletteVars, vars } from '@/components/home/palette';
import { ProductPicture } from '@/components/product/ProductPicture';
import { useCatalog } from '@/lib/context/CatalogContext';
import { EASE_OUT } from '@/lib/motion/hooks';
import { categoriesOf } from './filters';

const ALL: Palette = { light: ['#0258b8', '#ffffff', '#ffffff'], dark: ['#0582ff', '#04152b', '#04152b'] };

export function CategoryShelf({ chosen, onToggle, onClear }: { chosen: string[]; onToggle: (category: string) => void; onClear: () => void }) {
  const { products } = useCatalog();
  // The product that stands on the button. Cutouts look better there than photos
  const kinds = categoriesOf(products).map((name) => {
    const inside = products.filter((p) => p.category === name);
    return { name, face: inside.find((p) => !p.photo) ?? inside[0] };
  });
  return (
    <div id="categories" role="group" aria-label="Category" className="shop-shelf">
      <button type="button" aria-pressed={!chosen.length} onClick={onClear} className="palette shop-kind shop-kind-all" style={paletteVars(ALL)}>
        <b aria-hidden="true">{products.length}</b>
        <span className="shop-kind-name">All</span>
      </button>
      {kinds.map(({ name, face }, i) => (
        <button key={name} type="button" aria-pressed={chosen.includes(name)} onClick={() => onToggle(name)} className="palette shop-kind" style={{ ...paletteVars(face), ...vars({ '--i': i }) }}>
          <motion.span
            className="shop-kind-picture"
            initial={{ y: 60, scale: 0.4, rotate: -30 }}
            whileInView={{ y: 0, scale: 1, rotate: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.1 + i * 0.05, ease: EASE_OUT }}
          >
            <span>
              <ProductPicture product={face} sizes="200px" />
            </span>
          </motion.span>
          <span className="shop-kind-name">
            {name}
          </span>
        </button>
      ))}
    </div>
  );
}
