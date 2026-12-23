import type { Palette } from '@/components/home/palette';

/** The colour sets of the shop that the admin can pick for a product, a banner or an article. */
export const TONES: (Palette & { name: string })[] = [
  { name: 'Sky', light: ['#bcd9ff', '#04214a', '#0258b8'], dark: ['#1a4f95', '#e6f0ff', '#8cc0ff'] },
  { name: 'Sun', light: ['#ffd25a', '#2f2400', '#6b5200'], dark: ['#d9a21b', '#221900', '#221900'] },
  { name: 'Coral', light: ['#ff9a73', '#3b1206', '#3b1206'], dark: ['#d9562a', '#ffffff', '#ffffff'] },
  { name: 'Mint', light: ['#9fe3c5', '#062a1d', '#0b6a46'], dark: ['#1b7f5b', '#e4fbf1', '#7cf0c0'] },
  { name: 'Lime', light: ['#cdec8c', '#1b2a04', '#3f5f0c'], dark: ['#5c8019', '#f4ffdc', '#dcff96'] },
  { name: 'Peach', light: ['#fbc7a4', '#38101f', '#a52a12'], dark: ['#7a2f49', '#ffe6d8', '#ffb596'] },
  { name: 'Sand', light: ['#e2ddd0', '#26261d', '#595c35'], dark: ['#5b594c', '#f6f1e4', '#d8d29c'] },
  { name: 'Steel', light: ['#cfd8e3', '#10151c', '#0258b8'], dark: ['#4c5c70', '#f1f6fc', '#a9d1ff'] },
  { name: 'Lemon', light: ['#fbeea2', '#2a2404', '#6b5b00'], dark: ['#4f3f05', '#fbf2bf', '#f5de5c'] },
  { name: 'Rose', light: ['#ffc2cb', '#3a0717', '#a3183f'], dark: ['#7c2740', '#ffe9ed', '#ffb3c1'] },
  { name: 'Blue', light: ['#0258b8', '#ffffff', '#ffe14d'], dark: ['#0a4fa3', '#ffffff', '#ffe14d'] },
  { name: 'Night', light: ['#10151c', '#eaf1f9', '#7dbeff'], dark: ['#0d1219', '#eaf1f9', '#4ba3ff'] },
];
export const toneAt = (index: number) => TONES[index] ?? TONES[0];
