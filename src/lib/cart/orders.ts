import { CartItem } from '../types';
import { Order, SHIPPING, priceCart } from './pricing';

export const ORDER_STEPS = ['Order Placed', 'Order Packed', 'In Transit', 'Delivered'];

export const formatDay = (date: string | Date) =>
  new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

/** Latest delivery day: the longest promised time in business days after ordering. */
export function deliveryDay(order: Order) {
  const day = new Date(order.placedAt);
  let left = SHIPPING[order.shipping].maxDays;
  while (left > 0) {
    day.setDate(day.getDate() + 1);
    if (day.getDay() % 6 !== 0) left--;
  }
  return day;
}

export const digits = (value: string) => value.replace(/\D/g, '');

/** An order opens only with its number and the email or phone it was placed with. */
export function findOrder(orders: Order[], number: string, contact: string) {
  const id = digits(number);
  const email = contact.trim().toLowerCase();
  const phone = digits(contact);
  return orders.find(
    (order) => id !== '' && digits(order.id) === id && (order.email.toLowerCase() === email || (phone !== '' && digits(order.phone) === phone))
  );
}

const sampleItem = (_id: string, name: string, category: string, price: number, image: string): CartItem => ({
  quantity: 1,
  product: {
    _id,
    name,
    category,
    price,
    slug: _id,
    tagline: '',
    originalPrice: price,
    discountPercentage: 0,
    brand: 'Rafzo',
    rating: 5,
    reviewsCount: 0,
    stock: 10,
    images: [image],
    thumbnail: image,
    description: '',
    highlights: [],
    specs: {},
    colors: [],
  },
});

const SAMPLE_ITEMS = [
  sampleItem('sample-laptop', 'AeroBook Ultra 15G', 'Laptop', 1499, '/assets/figma/imgImage56.png'),
  sampleItem('sample-airpods', 'AirPods Pro 2nd Gen', 'Headphones', 249.99, '/assets/figma/imgMagnific3DWhiteHeadphonesOnASandySurfaceWithABlue835391.png'),
];

/** Shows a visitor without an order what tracking looks like. */
export const SAMPLE_ORDER: Order = {
  id: '2315482546',
  placedAt: '2025-02-20T10:42:00',
  steps: ['2025-02-20T10:42:00', '2025-02-21T14:15:00', '2025-02-22T09:30:00'],
  name: '',
  email: '',
  phone: '',
  address: '123 Tech Avenue, New York, USA',
  items: SAMPLE_ITEMS,
  totals: priceCart(SAMPLE_ITEMS, 0, 'express'),
  shipping: 'express',
  payment: 'card',
};
