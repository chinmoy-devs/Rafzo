import { CartItem } from '../types';

/** Coupon code -> percent off. */
export const COUPONS: Record<string, number> = {
  RAFZO50: 50,
  MEGA50: 50,
  TECH25: 25,
  DISCOUNT25: 25,
  RAFZO2026: 15,
};

export const SHIPPING = {
  standard: { label: 'Standard Delivery', days: '3 - 5 Business Days', maxDays: 5, price: 0 },
  express: { label: 'Express Priority', days: '1 - 2 Business Days', maxDays: 2, price: 15 },
} as const;
export type ShippingMethod = keyof typeof SHIPPING;

export const PAYMENTS = {
  card: 'Credit Card',
  paypal: 'PayPal',
  applepay: 'Apple Pay',
  cod: 'Cash On Delivery',
} as const;
export type PaymentMethod = keyof typeof PAYMENTS;

const TAX_RATE = 0.08;
export const TAX_LABEL = `Estimated Tax (${TAX_RATE * 100}%)`;

const cents = (v: number) => Math.round(v * 100) / 100;

export interface Totals {
  count: number;
  subtotal: number;
  percent: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
}

/** The only place where an order is added up: cart, checkout and confirmation all show these numbers. */
export function priceCart(cart: CartItem[], coupon: string, shippingMethod: ShippingMethod = 'standard'): Totals {
  const subtotal = cents(cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0));
  const percent = COUPONS[coupon] ?? 0;
  const discount = cents((subtotal * percent) / 100);
  const shipping = cart.length ? SHIPPING[shippingMethod].price : 0;
  const tax = cents((subtotal - discount) * TAX_RATE);
  return {
    count: cart.reduce((sum, item) => sum + item.quantity, 0),
    subtotal,
    percent,
    discount,
    shipping,
    tax,
    total: cents(subtotal - discount + shipping + tax),
  };
}

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const formatMoney = (value: number) => dollars.format(value);

/** What the confirmation page shows. Card details are never part of it. */
export interface Order {
  id: string;
  placedAt: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  items: CartItem[];
  totals: Totals;
  shipping: ShippingMethod;
  payment: PaymentMethod;
  /** When each delivery step was reached (see ORDER_STEPS); its length is the current step. */
  steps: string[];
}
