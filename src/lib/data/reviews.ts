export interface Review {
  name: string;
  role: string;
  product: string;
  rating: number;
  quote: string;
  /** As it is shown: "3 weeks ago". */
  date: string;
}

/** The reviews on the home page until the database has its own. `days` is how long ago each one was written. */
export const STARTER_REVIEWS: (Omit<Review, 'date'> & { days: number })[] = [
  {
    name: 'Olivia M.',
    role: 'Product Designer',
    product: 'SonicWave Max Hi-Res Headphone',
    rating: 5,
    days: 61,
    quote:
      'The frame looks even better in person. Lightweight, premium, and incredibly comfortable. From the very first glance, we felt a perfect balance of beauty and function throughout the space. Every element feels carefully selected, combining refined design with everyday comfort.',
  },
  {
    name: 'Marcus Chen',
    role: 'Sound Engineer',
    product: 'Rafzo Acoustics Studio Drivers',
    rating: 5,
    days: 21,
    quote:
      'Acoustic separation on the Rafzo headphones is beyond anything I have tested in this price tier. Zero latency with gaming setups, clinical midrange reproduction, and the battery holds up effortlessly for days of active mixing.',
  },
  {
    name: 'Sophia Vance',
    role: 'Visual Effects Lead',
    product: 'AreoBook Ultra 15G Laptop',
    rating: 5,
    days: 31,
    quote:
      'The AreoBook Ultra display calibration is stunning for video editing and color grading. The unibody aluminum chassis stays completely cool and silent under heavy rendering and compiling workflows.',
  },
  {
    name: 'Liam K.',
    role: 'Software Architect',
    product: 'AeroPhone 16 Pro Flagship',
    rating: 5,
    days: 4,
    quote:
      'Seamless checkout and my package arrived within 24 hours. The encrypted tamper-evident security seal and doorstep open-box inspection gave complete peace of mind before signing.',
  },
  {
    name: 'Elena Rostova',
    role: 'Spatial Designer',
    product: 'PulseBuds Pro ANC',
    rating: 5,
    days: 14,
    quote:
      'Spatial audio imaging on PulseBuds Pro is mind-blowing. The active transparency mode sounds as natural as having nothing in my ears during long commutes, and the fit stays secure while jogging.',
  },
  {
    name: 'Daniel Lee',
    role: 'Music Producer',
    product: 'AeroCylinder 3D Speaker',
    rating: 5,
    days: 31,
    quote:
      'The 7-day return policy made it completely risk-free to test out the flagship speaker. Ended up keeping it because the sub-bass and room-filling 360-degree acoustics are unmatched at this scale.',
  },
];

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'} ago`;

export function ago(days: number) {
  if (days < 1) return 'Today';
  if (days < 7) return plural(days, 'day');
  if (days < 30) return plural(Math.floor(days / 7), 'week');
  if (days < 365) return plural(Math.floor(days / 30), 'month');
  return plural(Math.floor(days / 365), 'year');
}
