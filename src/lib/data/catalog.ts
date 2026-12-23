import type { Palette } from '@/components/home/palette';
import type { Product } from '@/lib/types';

/** What search engines get to see. Empty means: made from the product itself. */
export interface Seo {
  title?: string;
  description?: string;
  keywords?: string;
  canonical?: string;
  /** Asks search engines to leave the page out. */
  hidden?: boolean;
  /** Links on the page should not count. */
  nofollow?: boolean;
  /** Own JSON-LD in place of the automatic one. */
  schema?: string;
}

/** One product of the shop. Every page takes name, price, stock and picture from here. */
export interface CatalogProduct extends Palette {
  /** Also its address: /products/<slug> */
  slug: string;
  name: string;
  /** The name as it is set in large type. */
  lines: string[];
  label: string;
  /** The filter of the shop it belongs to. A new name brings its own filter. */
  category: string;
  /** 'Large', 'Medium' and / or 'Small', for the size filter of the shop. */
  sizes: string[];
  /** One of the new arrivals: comes first when the shop is sorted by newest. */
  isNew?: boolean;
  price: number;
  oldPrice?: number;
  /** 0 means out of stock everywhere. */
  stock: number;
  badges?: string[];
  image: string;
  /** Photos stand in a frame; everything else is cut out and stands free. */
  photo?: boolean;
  /** The file is small, so the picture must not get large. */
  small?: boolean;
  /** Where the file cuts the subject off. That edge fades out instead of ending in a straight line. */
  fade?: 'bottom' | 'right';
  /** [zoom, x %, y %] that make every cutout fill the same square, whatever empty space its file has. */
  frame: [number, number, number];
  /** The spot worth a closer look, in % of the picture's box. */
  focus: [number, number];
  colors: { name: string; hex: string }[];
  rating?: number;
  ratingCount?: string;
  description: string;
  /** Three short statements that appear one after another next to the picture. */
  highlights: { title: string; note: string }[];
  specs: [label: string, value: string][];
  reviews?: { author: string; rating: number; comment: string }[];
  /** More pictures, shown below the details. */
  gallery?: { src: string; alt: string }[];
  video?: string;
  seo?: Seo;
}

const FIGMA = '/assets/figma/';
const BLUE = { name: 'Blue', hex: '#0582ff' };
const WHITE = { name: 'White', hex: '#ffffff' };
const RED = { name: 'Red', hex: '#ef4444' };
const GREEN = { name: 'Green', hex: '#22c55e' };

// The first products of the shop. "npm run db" copies them into an empty database, and from then on
// /admin/products is the place to change them. The pages fall back to this list when there is no database.
export const CATALOG: CatalogProduct[] = [
  {
    slug: 'smartphones',
    name: 'Smartphones',
    lines: ['Smartphones'],
    label: 'Smartphone',
    category: 'Smartphones',
    sizes: ['Large', 'Medium'],
    price: 799,
    oldPrice: 1065,
    stock: 20,
    badges: ['25% OFF'],
    image: `${FIGMA}imgImage55.png`,
    frame: [1.17, 0, 1.4],
    focus: [60, 26],
    colors: [BLUE, WHITE],
    light: ['#bcd9ff', '#04214a', '#0258b8'],
    dark: ['#1a4f95', '#e6f0ff', '#8cc0ff'],
    description: 'A bright edge-to-edge screen, a camera that is ready before the moment is gone, and a battery made for full days.',
    highlights: [
      { title: 'All screen', note: 'Slim edges leave more room for films, maps and messages.' },
      { title: 'Three lenses', note: 'Wide, close and far. Switch between them without missing the shot.' },
      { title: 'A full day', note: 'One charge at night carries you through to the next.' },
    ],
    specs: [['Display', '6.7 inch OLED'], ['Storage', '256 GB'], ['Cameras', 'Triple rear camera'], ['Charging', 'USB-C and wireless'], ['Network', '5G']],
  },
  {
    slug: 'laptops',
    name: 'Laptops',
    lines: ['Laptops'],
    label: 'Laptop',
    category: 'Laptops',
    sizes: ['Large', 'Medium'],
    price: 999,
    oldPrice: 1299,
    stock: 20,
    image: `${FIGMA}imgImage56.png`,
    frame: [1.59, -3.4, 0],
    focus: [52, 34],
    colors: [WHITE, RED],
    light: ['#e2ddd0', '#26261d', '#595c35'],
    dark: ['#5b594c', '#f6f1e4', '#d8d29c'],
    description: 'Thin enough to forget in your bag, quick enough for everything you open on it.',
    highlights: [
      { title: 'Folds flat', note: 'The hinge turns all the way, so you can share the screen across the table.' },
      { title: 'Clear picture', note: 'Sharp text and calm colours, also after hours of work.' },
      { title: 'Goes along', note: 'A slim metal body that is easy to carry in one hand.' },
    ],
    specs: [['Display', '14 inch'], ['Memory', '16 GB'], ['Storage', '512 GB SSD'], ['Ports', 'USB-C, HDMI, audio'], ['Weight', '1.4 kg']],
  },
  {
    slug: 'headphones',
    name: 'Headphones',
    lines: ['Headphones'],
    label: 'Headphone',
    category: 'Headphones',
    sizes: ['Large', 'Medium', 'Small'],
    price: 129,
    oldPrice: 175,
    stock: 0,
    badges: ['Trending'],
    image: `${FIGMA}imgMagnificSleekBlackHeadphones88051.png`,
    frame: [1.73, 0.5, -2.7],
    focus: [64, 72],
    colors: [BLUE, GREEN],
    light: ['#ffd25a', '#2f2400', '#6b5200'],
    dark: ['#d9a21b', '#221900', '#221900'],
    description: 'Soft around the ear and quiet inside. Put them on and the room steps back.',
    highlights: [
      { title: 'Soft fit', note: 'Deep cushions and a padded band spread the weight evenly.' },
      { title: 'Less noise', note: 'Closed ear cups keep the street out and the music in.' },
      { title: 'No cables', note: 'Pair once, and they connect again as soon as you switch them on.' },
    ],
    specs: [['Type', 'Over-ear, closed'], ['Connection', 'Bluetooth and 3.5 mm'], ['Drivers', '40 mm'], ['Charging', 'USB-C'], ['Weight', '254 g']],
  },
  {
    slug: 'smartwatches',
    name: 'Smartwatches',
    lines: ['Smartwatches'],
    label: 'Smartwatch',
    category: 'Smartwatches',
    sizes: ['Small'],
    price: 299,
    oldPrice: 399,
    stock: 30,
    badges: ['25% OFF'],
    image: '/assets/film/smartwatch.webp',
    frame: [1.53, 0, -1.2],
    focus: [38, 38],
    colors: [],
    light: ['#9fe3c5', '#062a1d', '#0b6a46'],
    dark: ['#1b7f5b', '#e4fbf1', '#7cf0c0'],
    description: 'Time, messages and your daily steps, on your wrist and easy to read.',
    highlights: [
      { title: 'One glance', note: 'Large numbers that you can read while you walk.' },
      { title: 'Stay reachable', note: 'Calls and messages arrive on your wrist, so the phone stays in your bag.' },
      { title: 'Made to wear', note: 'A soft strap with many steps finds the right fit.' },
    ],
    specs: [['Display', '1.6 inch touch'], ['Connection', 'Bluetooth'], ['Strap', 'Silicone, adjustable'], ['Works with', 'Android and iOS'], ['Protection', 'Splash proof']],
  },
  {
    slug: 'speakers',
    name: 'Speakers',
    lines: ['Speakers'],
    label: 'Speaker',
    category: 'Speakers',
    sizes: ['Medium'],
    price: 179,
    oldPrice: 239,
    stock: 30,
    badges: ['25% OFF', 'Best Seller'],
    image: `${FIGMA}imgMagnific3DABlackOvalshapedSpeakerWithAGoldGrilleI330181.png`,
    frame: [1.23, 0, -3.3],
    focus: [50, 46],
    colors: [],
    light: ['#ff9a73', '#3b1206', '#3b1206'],
    dark: ['#d9562a', '#ffffff', '#ffffff'],
    description: 'A sculpture that plays music. It fills the room with sound and looks good when it is quiet.',
    highlights: [
      { title: 'Fills the room', note: 'The curved body sends the sound to every corner.' },
      { title: 'Golden grille', note: 'A fine metal line protects the driver and catches the light.' },
      { title: 'Stands alone', note: 'A small base, no clutter and a place on any shelf.' },
    ],
    specs: [['Connection', 'Bluetooth'], ['Finish', 'Gloss black with gold'], ['Power', 'Mains adapter'], ['Pairing', 'Two speakers for stereo'], ['Height', '32 cm']],
  },
  {
    slug: 'cameras',
    name: 'Cameras',
    lines: ['Cameras'],
    label: 'Camera',
    category: 'Cameras',
    sizes: ['Medium'],
    price: 899,
    oldPrice: 1199,
    stock: 30,
    image: `${FIGMA}imgRealisticDigitalPhotoCameraTripod1.png`,
    fade: 'bottom',
    frame: [1.17, -1.1, -7.2],
    focus: [52, 28],
    colors: [],
    light: ['#cfd8e3', '#10151c', '#0258b8'],
    dark: ['#4c5c70', '#f1f6fc', '#a9d1ff'],
    description: 'Real buttons, a large lens and a tripod that keeps still. For pictures you want to print.',
    highlights: [
      { title: 'Steady hands', note: 'The tripod holds still when the light is low and the shot is long.' },
      { title: 'Lots of light', note: 'A large lens collects more light, so evenings keep their colours.' },
      { title: 'Full control', note: 'The settings you need most have their own button.' },
    ],
    specs: [['Lens', 'Zoom lens'], ['Photo formats', 'JPEG and RAW'], ['Video', '4K'], ['Storage', 'SD card'], ['In the box', 'Camera, lens and tripod']],
  },
  {
    slug: 'printers',
    name: 'Printers',
    lines: ['Printers'],
    label: 'Printer',
    category: 'Printers',
    sizes: ['Large'],
    price: 599,
    oldPrice: 799,
    stock: 30,
    badges: ['Best Seller'],
    image: `${FIGMA}imgImage58.png`,
    frame: [1.15, 0, -2.3],
    focus: [48, 18],
    colors: [],
    light: ['#fbc7a4', '#38101f', '#a52a12'],
    dark: ['#7a2f49', '#ffe6d8', '#ffb596'],
    description: 'Prints, copies and scans for the whole office, and has room for a lot of paper.',
    highlights: [
      { title: 'Four trays', note: 'Different paper stays loaded, so nobody has to swap it.' },
      { title: 'Clear panel', note: 'Pick a job on the screen and press start.' },
      { title: 'Rolls along', note: 'Lockable wheels take it to where it is needed.' },
    ],
    specs: [['Functions', 'Print, copy, scan'], ['Paper', 'A3 and A4'], ['Trays', '4'], ['Connection', 'Network and USB'], ['Two-sided', 'Automatic']],
  },
  {
    slug: 'gaming',
    name: 'Gaming',
    lines: ['Gaming'],
    label: 'Gaming',
    category: 'Gaming',
    sizes: ['Large'],
    price: 499,
    oldPrice: 665,
    stock: 30,
    badges: ['25% OFF'],
    image: `${FIGMA}imgImage59.png`,
    frame: [1.09, -4.3, 0],
    focus: [66, 74],
    colors: [],
    light: ['#cdec8c', '#1b2a04', '#3f5f0c'],
    dark: ['#5c8019', '#f4ffdc', '#dcff96'],
    description: 'Console and wireless controller in one box. Plug it in, sit down and play.',
    highlights: [
      { title: 'Press start', note: 'Connect the console to the TV and the first game can begin.' },
      { title: 'Good grip', note: 'The controller sits well in the hand, also in the last round.' },
      { title: 'Play together', note: 'Add more controllers and share the sofa.' },
    ],
    specs: [['In the box', 'Console and controller'], ['Controller', 'Wireless'], ['Video', 'HDMI'], ['Network', 'Wi-Fi and Ethernet'], ['Players', 'Up to 4']],
  },
  {
    slug: 'sonicwave-max',
    name: 'SonicWave Max',
    lines: ['SonicWave', 'Max'],
    label: 'Headphone',
    category: 'Headphones',
    sizes: ['Medium'],
    isNew: true,
    price: 380,
    stock: 20,
    image: `${FIGMA}imgRectangle896.png`,
    photo: true,
    frame: [1, 0, 0],
    focus: [75, 44],
    colors: [],
    rating: 5,
    ratingCount: '1.8K',
    light: ['#c3daec', '#0f2437', '#175487'],
    dark: ['#0b1c2c', '#e0eefa', '#86c0ee'],
    description: 'Immersive spatial acoustics with advanced active noise cancellation and memory foam ear cushions.',
    highlights: [
      { title: 'Sound all around', note: 'Spatial acoustics place every instrument in the room.' },
      { title: 'Hush', note: 'Active noise cancellation turns the world down.' },
      { title: 'Memory foam', note: 'Cushions take the shape of your ear and stay soft.' },
    ],
    specs: [['Sound', 'Spatial audio'], ['Noise cancellation', 'Active'], ['Cushions', 'Memory foam'], ['Connection', 'Bluetooth'], ['Charging', 'USB-C']],
  },
  {
    slug: 'areobook-ultra-15g',
    name: 'AreoBook Ultra 15G',
    lines: ['AreoBook', 'Ultra 15G'],
    label: 'Laptop',
    category: 'Laptops',
    sizes: ['Large'],
    isNew: true,
    price: 999,
    stock: 20,
    image: `${FIGMA}imgRectangle897.png`,
    photo: true,
    frame: [1, 0, 0],
    focus: [60, 64],
    colors: [],
    rating: 5,
    ratingCount: '1.8K',
    light: ['#e2ddd0', '#26261d', '#595c35'],
    dark: ['#1b1b14', '#f1ecdf', '#cdc793'],
    description: 'Ultra-thin aerospace aluminum unibody with 120Hz Liquid Retina display and all-day battery life.',
    highlights: [
      { title: 'Barely there', note: 'An aluminum body that is milled from one piece.' },
      { title: 'Smooth at 120Hz', note: 'Scrolling and motion stay sharp on the Liquid Retina display.' },
      { title: 'Work anywhere', note: 'The battery lasts all day, so the charger can stay at home.' },
    ],
    specs: [['Display', '15 inch Liquid Retina'], ['Refresh rate', '120 Hz'], ['Body', 'Aluminum unibody'], ['Battery', 'All day'], ['Charging', 'USB-C']],
  },
  {
    slug: 'pulsebuds-pro',
    name: 'PulseBuds Pro',
    lines: ['PulseBuds', 'Pro'],
    label: 'Earbuds',
    category: 'Earbuds',
    sizes: ['Small'],
    isNew: true,
    price: 260,
    stock: 20,
    image: `${FIGMA}imgRectangle898.png`,
    photo: true,
    frame: [1, 0, 0],
    focus: [57, 44],
    colors: [],
    rating: 5,
    ratingCount: '1.8K',
    light: ['#fbc7a4', '#38101f', '#a52a12'],
    dark: ['#2b0f20', '#ffe6d8', '#ff8f5e'],
    description: 'Custom low-distortion drivers with adaptive transparency mode and seamless instant pairing.',
    highlights: [
      { title: 'Pure sound', note: 'Custom drivers keep distortion low, also when it gets loud.' },
      { title: 'Hear the street', note: 'Transparency mode lets voices and traffic through when you need them.' },
      { title: 'Open and play', note: 'They pair as soon as you take them out.' },
    ],
    specs: [['Drivers', 'Custom, low distortion'], ['Modes', 'Adaptive transparency'], ['Pairing', 'Instant'], ['Connection', 'Bluetooth'], ['Case', 'Charging case']],
  },
  {
    slug: 'aerophone-16-pro',
    name: 'AeroPhone 16 Pro',
    lines: ['AeroPhone', '16 Pro'],
    label: 'Smartphone',
    category: 'Smartphones',
    sizes: ['Large'],
    isNew: true,
    price: 1199,
    stock: 20,
    image: `${FIGMA}imgMagnificPhotoAPersonsHandHoldingADarkGrayIphone14710951.png`,
    fade: 'bottom',
    frame: [1.04, 0, -2],
    focus: [48, 14],
    colors: [],
    rating: 5,
    ratingCount: '2.4K',
    light: ['#d3dae3', '#10151c', '#0258b8'],
    dark: ['#0d1219', '#eaf1f9', '#4ba3ff'],
    description: 'Aerospace-grade titanium chassis with next-gen neural processing and cinema-grade photonic cameras.',
    highlights: [
      { title: 'Titanium', note: 'Light in the hand and hard to scratch.' },
      { title: 'Cinema ready', note: 'Three photonic cameras for pictures and film.' },
      { title: 'Thinks ahead', note: 'Neural processing runs on the phone, so answers come fast.' },
    ],
    specs: [['Body', 'Titanium'], ['Cameras', 'Triple photonic camera'], ['Processor', 'Neural engine'], ['Network', '5G'], ['Charging', 'USB-C and wireless']],
  },
  {
    slug: 'airbeat-pro-2',
    name: 'AirBeat Pro 2',
    lines: ['AirBeat', 'Pro 2'],
    label: 'Headphone',
    category: 'Headphones',
    sizes: ['Medium'],
    price: 149,
    oldPrice: 186,
    stock: 25,
    image: `${FIGMA}imgMagnific3DWhiteHeadphonesOnASandySurfaceWithABlue835391.png`,
    small: true,
    frame: [1.31, -5.3, 3.5],
    focus: [62, 74],
    colors: [WHITE],
    rating: 4.9,
    ratingCount: '1.4K',
    light: ['#fbc7a4', '#38101f', '#a52a12'],
    dark: ['#6b2a3f', '#ffe6d8', '#ff9a6e'],
    description: 'Clean white, light on the head and warm in sound. An easy pick for every day.',
    highlights: [
      { title: 'Light to wear', note: 'You notice the music and forget the rest.' },
      { title: 'Warm sound', note: 'Round bass and clear voices, tuned for long listening.' },
      { title: 'Folds away', note: 'The cups turn in, so they fit in a small bag.' },
    ],
    specs: [['Colour', 'White'], ['Connection', 'Bluetooth'], ['Charging', 'USB-C'], ['Microphone', 'Built in'], ['Works with', 'Android and iOS']],
  },
  {
    slug: 'boombox-mini',
    name: 'BoomBox Mini',
    lines: ['BoomBox', 'Mini'],
    label: 'Speaker',
    category: 'Speakers',
    sizes: ['Small'],
    price: 189,
    oldPrice: 215,
    stock: 25,
    image: `${FIGMA}imgMagnificPhotoADarkskinnedWomansHandAged25TouchesA835381.png`,
    small: true,
    fade: 'right',
    frame: [1.05, -5, -2.3],
    focus: [46, 36],
    colors: [],
    rating: 4.9,
    ratingCount: '1.4K',
    light: ['#e2ddd0', '#26261d', '#595c35'],
    dark: ['#55544a', '#f1ecdf', '#cdc793'],
    description: 'A small speaker in woven fabric. Touch the top to play, pause or turn it up.',
    highlights: [
      { title: 'Small, not shy', note: 'More sound than you expect from its size.' },
      { title: 'Just touch it', note: 'The whole top is the control. No buttons to look for.' },
      { title: 'Woven cover', note: 'Soft fabric that fits in with the rest of the room.' },
    ],
    specs: [['Control', 'Touch top'], ['Cover', 'Woven fabric'], ['Connection', 'Bluetooth'], ['Charging', 'USB-C'], ['Pairing', 'Two speakers for stereo']],
  },
  {
    slug: 'pulsefit-s2',
    name: 'PulseFit S2',
    lines: ['PulseFit', 'S2'],
    label: 'Smartwatch',
    category: 'Smartwatches',
    sizes: ['Small'],
    price: 159,
    oldPrice: 195,
    stock: 25,
    image: `${FIGMA}imgRealisticFitnessTrackers1.png`,
    frame: [1.53, 0, 1.1],
    focus: [36, 36],
    colors: [],
    rating: 4.9,
    ratingCount: '1.4K',
    light: ['#a9e5ca', '#062a1d', '#0b6a46'],
    dark: ['#1b7f5b', '#dcf8ec', '#5fe0ab'],
    description: 'Keeps an eye on your pulse, your steps and the time, and stays out of your way.',
    highlights: [
      { title: 'Knows your pulse', note: 'Your heart rate stays on the screen while you move.' },
      { title: 'Bright numbers', note: 'Time and date in large type, readable outside.' },
      { title: 'Stays on', note: 'A flexible strap that holds, also when you run.' },
    ],
    specs: [['Tracks', 'Heart rate and steps'], ['Display', 'Colour touch screen'], ['Strap', 'Silicone'], ['Connection', 'Bluetooth'], ['Works with', 'Android and iOS']],
  },
  {
    slug: 'airpods-pro-2nd-gen',
    name: 'AirPods Pro 2nd Gen',
    lines: ['AirPods Pro', '2nd Gen'],
    label: 'Earbuds',
    category: 'Earbuds',
    sizes: ['Small'],
    price: 249.99,
    oldPrice: 349.99,
    stock: 15,
    badges: ['Best Seller'],
    image: `${FIGMA}imgImage66.png`,
    frame: [1.12, 0, 0],
    focus: [30, 26],
    colors: [WHITE],
    rating: 4.7,
    ratingCount: '642',
    light: ['#a9d4ff', '#04214a', '#0258b8'],
    dark: ['#0f3d78', '#e6f0ff', '#8cc0ff'],
    description:
      'Experience premium wireless listening with a sleek, compact design crafted for everyday convenience. Featuring next-generation Active Noise Cancellation, Adaptive Audio, and up to 30 hours of battery life with the MagSafe Charging Case.',
    highlights: [
      { title: 'Noise, gone', note: 'Active Noise Cancellation reduces up to 2x more unwanted background noise.' },
      { title: 'Sound that follows', note: 'Personalized Spatial Audio with head tracking places sound all around you.' },
      { title: '30 hours', note: 'Up to 6 hours with noise cancellation on, 30 hours in total with the case.' },
    ],
    specs: [
      ['Chip', 'Apple H2 headphone chip, Apple U1 chip in case'],
      ['Connectivity', 'Bluetooth 5.3'],
      ['Battery', 'Up to 6 hours, 30 hours with case'],
      ['Protection', 'IPX4 dust, sweat and water resistance'],
      ['Dimensions', '30.9 x 21.8 x 24.0 mm (each earbud)'],
      ['Weight', '5.3 g (earbud), 50.8 g (case)'],
    ],
    reviews: [
      { author: 'Marcus Chen', rating: 5, comment: 'The noise cancellation is astounding compared to Gen 1. Bass response is tighter, and the battery case speaker is super helpful.' },
      { author: 'Sophia Vance', rating: 5, comment: 'Crystal-clear audio clarity and seamless switching between Mac and iPhone. Wouldn’t travel without these.' },
      { author: 'Liam K.', rating: 4, comment: 'Great comfort and battery life. Highly recommend buying the foam tips for workouts.' },
    ],
  },
];

const findProduct = (slug: string) => CATALOG.find((product) => product.slug === slug);

/** The home page is designed around these products, so the admin cannot delete, hide or rename the address of one. */
export const HOME_SLUGS = [
  'smartphones', 'laptops', 'headphones', 'smartwatches', 'speakers', 'cameras', 'printers', 'gaming',
  'sonicwave-max', 'areobook-ultra-15g', 'pulsebuds-pro', 'aerophone-16-pro',
  'airbeat-pro-2', 'boombox-mini', 'pulsefit-s2',
];

/** For the slugs that sections name themselves: a typing mistake stops the build instead of hiding a product. */
export function getProduct(slug: string) {
  const product = findProduct(slug);
  if (!product) throw new Error(`There is no product "${slug}" in the catalog`);
  return product;
}

export const productPath = (slug: string) => `/products/${slug}`;

/** The form in which the cart keeps a product. */
export const toCartProduct = (p: CatalogProduct): Product => ({
  _id: p.slug,
  name: p.name,
  slug: p.slug,
  tagline: p.badges?.[0] ?? p.label,
  price: p.price,
  originalPrice: p.oldPrice ?? p.price,
  discountPercentage: p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0,
  category: p.label,
  brand: 'Rafzo',
  rating: p.rating ?? 0,
  reviewsCount: 0,
  stock: p.stock,
  images: [p.image],
  thumbnail: p.image,
  photo: p.photo ?? false,
  description: p.description,
  highlights: p.highlights.map((h) => h.title),
  specs: Object.fromEntries(p.specs),
  colors: p.colors,
});

/** Other products to look at: the same kind first, and only what can be bought. */
export function relatedTo(catalog: CatalogProduct[], product: CatalogProduct, count = 4) {
  // Starts after the product itself, so every page suggests something else
  const at = catalog.findIndex(({ slug }) => slug === product.slug);
  const others = [...catalog.slice(at + 1), ...catalog.slice(0, at)].filter((p) => p.stock > 0);
  return [...others.filter((p) => p.label === product.label), ...others.filter((p) => p.label !== product.label)].slice(0, count);
}
