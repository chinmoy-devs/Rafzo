import { TONES } from '@/lib/tones';

export interface Field {
  /** Also the column in the database. */
  name: string;
  label: string;
  type: 'text' | 'area' | 'email' | 'number' | 'date' | 'switch' | 'select' | 'password' | 'link';
  required?: boolean;
  max?: number;
  min?: number;
  /** Takes half of the row on wide screens. */
  half?: boolean;
  hint?: string;
  /** For select. 'products' and 'tones' are filled in by the form. */
  options?: [value: string, label: string][] | 'products';
  /** What a new entry starts with. */
  start?: string | boolean;
  upper?: boolean;
}

export interface CollectionInfo {
  title: string;
  /** "Add a coupon" */
  one: string;
  empty: string;
  fields: Field[];
  adminOnly?: boolean;
  /** Entries come from visitors, so there is no button to add one. */
  noAdd?: boolean;
}

const tones: Field['options'] = TONES.map(({ name }, i) => [String(i), name]);

/** The simple lists of the admin. One description makes the form here and the check on the server. */
export const COLLECTIONS = {
  categories: {
    title: 'Categories',
    one: 'category',
    empty: 'No categories yet. Every product needs one.',
    fields: [{ name: 'name', label: 'Name', type: 'text', required: true, max: 60, hint: 'The shop filters by it. A new name shows up there with its first product.' }],
  },
  coupons: {
    title: 'Coupons',
    one: 'coupon',
    empty: 'No coupons yet.',
    fields: [
      { name: 'code', label: 'Code', type: 'text', required: true, max: 40, half: true, upper: true },
      { name: 'percent', label: 'Percent off', type: 'number', required: true, min: 1, max: 95, half: true },
      { name: 'ends_on', label: 'Last day', type: 'date', half: true, hint: 'Empty: it does not end.' },
      { name: 'max_uses', label: 'How often it can be used', type: 'number', min: 1, max: 1_000_000, half: true, hint: 'Empty: no limit.' },
      { name: 'active', label: 'Customers can use it', type: 'switch', start: true },
    ],
  },
  customers: {
    title: 'Customers',
    one: 'customer',
    empty: 'No customers yet. They show up here with their first order.',
    fields: [
      { name: 'first_name', label: 'First name', type: 'text', required: true, max: 80, half: true },
      { name: 'last_name', label: 'Last name', type: 'text', max: 80, half: true },
      { name: 'email', label: 'Email', type: 'email', required: true, max: 254, half: true },
      { name: 'phone', label: 'Phone', type: 'text', max: 40, half: true },
      { name: 'address', label: 'Street address', type: 'text', max: 240 },
      { name: 'city', label: 'City', type: 'text', max: 80, half: true },
      { name: 'country', label: 'Country', type: 'text', max: 80, half: true },
    ],
  },
  reviews: {
    title: 'Reviews',
    one: 'review',
    empty: 'No reviews yet.',
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true, max: 80, half: true },
      { name: 'role', label: 'Job or city', type: 'text', max: 80, half: true },
      { name: 'quote', label: 'Review', type: 'area', required: true, max: 1000 },
      { name: 'rating', label: 'Stars', type: 'select', options: [['5', '5 stars'], ['4', '4 stars'], ['3', '3 stars'], ['2', '2 stars'], ['1', '1 star']], start: '5', half: true },
      { name: 'written_on', label: 'Written on', type: 'date', half: true, hint: 'Empty: today.' },
      { name: 'product', label: 'Product, as it is written on the card', type: 'text', max: 120, half: true },
      { name: 'product_slug', label: 'Show on this product page', type: 'select', options: 'products', half: true },
      { name: 'on_home', label: 'Show on the home and About page', type: 'switch', start: true, hint: 'The wall there has room for the first 12.' },
    ],
  },
  faqs: {
    title: 'FAQs',
    one: 'question',
    empty: 'No questions yet. The contact page shows them.',
    fields: [
      { name: 'question', label: 'Question', type: 'text', required: true, max: 240 },
      { name: 'answer', label: 'Answer', type: 'area', required: true, max: 3000 },
      { name: 'position', label: 'Place in the list', type: 'number', min: 0, max: 999, half: true, start: '10', hint: 'Small numbers come first.' },
    ],
  },
  banners: {
    title: 'Banners',
    one: 'banner',
    empty: 'No banners yet. The newest one that is switched on runs along the top of every shop page.',
    fields: [
      { name: 'message', label: 'Text', type: 'text', required: true, max: 160 },
      { name: 'link_label', label: 'Link text', type: 'text', max: 40, half: true },
      { name: 'link', label: 'Link goes to', type: 'link', max: 400, half: true, hint: '/discount or https://...' },
      { name: 'starts_on', label: 'First day', type: 'date', half: true },
      { name: 'ends_on', label: 'Last day', type: 'date', half: true },
      { name: 'tone', label: 'Colour', type: 'select', options: tones, start: '1', half: true },
      { name: 'active', label: 'Switched on', type: 'switch', start: true },
    ],
  },
  members: {
    title: 'Members',
    one: 'member',
    empty: 'Only you, the owner, can log in for now.',
    adminOnly: true,
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true, max: 80, half: true },
      { name: 'email', label: 'Email', type: 'email', required: true, max: 254, half: true },
      { name: 'password', label: 'Password', type: 'password', max: 200, hint: 'At least 10 characters. Leave it empty to keep the one a member already has.' },
      { name: 'role', label: 'Role', type: 'select', options: [['manager', 'Manager: everything except members'], ['admin', 'Admin: everything']], start: 'manager' },
    ],
  },
  subscribers: {
    title: 'Newsletter',
    one: 'subscriber',
    empty: 'Nobody has signed up yet. The form is in the footer of the shop.',
    noAdd: true,
    fields: [],
  },
} satisfies Record<string, CollectionInfo>;
export type Kind = keyof typeof COLLECTIONS;
export const infoOf = (kind: Kind): CollectionInfo => COLLECTIONS[kind];

/** One row of a list: the columns as text, and what else the list shows. */
export type Entry = { id: string } & Record<string, string | number | boolean | null>;
export type Values = Record<string, string | boolean>;
