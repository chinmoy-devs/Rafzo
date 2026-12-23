import {
  Activity, BadgePercent, Boxes, CircleHelp, Images, LayoutDashboard, LucideIcon, Mail, Megaphone, Newspaper, Package, Send, ShieldCheck, Star, Tags, Users,
} from 'lucide-react';
import type { Palette } from '@/components/home/palette';

export interface Section extends Palette {
  href: string;
  label: string;
  icon: LucideIcon;
  /** The number of things that wait there. */
  waiting?: 'orders' | 'messages';
  adminOnly?: boolean;
}

/** The menu. Every part of the admin has its own colour from the shop, so one look tells where you are. */
export const GROUPS: { title: string; sections: Section[] }[] = [
  {
    title: '',
    sections: [{ href: '/admin', label: 'Dashboard', icon: LayoutDashboard, light: ['#ffd25a', '#2f2400', '#6b5200'], dark: ['#b98612', '#1d1600', '#1d1600'] }],
  },
  {
    title: 'Shop',
    sections: [
      { href: '/admin/orders', label: 'Orders', icon: Package, waiting: 'orders', light: ['#ff9a73', '#3b1206', '#3b1206'], dark: ['#c04a22', '#ffffff', '#ffffff'] },
      { href: '/admin/products', label: 'Products', icon: Boxes, light: ['#fbc7a4', '#38101f', '#a52a12'], dark: ['#7a2f49', '#ffe6d8', '#ffb596'] },
      { href: '/admin/categories', label: 'Categories', icon: Tags, light: ['#e2ddd0', '#26261d', '#595c35'], dark: ['#5b594c', '#f6f1e4', '#d8d29c'] },
      { href: '/admin/coupons', label: 'Coupons', icon: BadgePercent, light: ['#cdec8c', '#1b2a04', '#3f5f0c'], dark: ['#56771a', '#f4ffdc', '#dcff96'] },
      { href: '/admin/customers', label: 'Customers', icon: Users, light: ['#bcd9ff', '#04214a', '#0258b8'], dark: ['#1a4f95', '#e6f0ff', '#8cc0ff'] },
    ],
  },
  {
    title: 'Website',
    sections: [
      { href: '/admin/blog', label: 'Blog', icon: Newspaper, light: ['#0258b8', '#ffffff', '#ffe14d'], dark: ['#0a4fa3', '#ffffff', '#ffe14d'] },
      { href: '/admin/banners', label: 'Banners', icon: Megaphone, light: ['#ffb84d', '#331e00', '#6b3f00'], dark: ['#9a5c08', '#fff3e0', '#ffd08a'] },
      { href: '/admin/reviews', label: 'Reviews', icon: Star, light: ['#fbeea2', '#2a2404', '#6b5b00'], dark: ['#665208', '#fbf2bf', '#f5de5c'] },
      { href: '/admin/faqs', label: 'FAQs', icon: CircleHelp, light: ['#ffc2cb', '#3a0717', '#a3183f'], dark: ['#7c2740', '#ffe9ed', '#ffb3c1'] },
      { href: '/admin/media', label: 'Media', icon: Images, light: ['#cfd8e3', '#10151c', '#0258b8'], dark: ['#4c5c70', '#f1f6fc', '#a9d1ff'] },
    ],
  },
  {
    title: 'Inbox',
    sections: [
      { href: '/admin/messages', label: 'Messages', icon: Mail, waiting: 'messages', light: ['#7fd9b1', '#062a1d', '#0b6a46'], dark: ['#14634a', '#e4fbf1', '#7cf0c0'] },
      { href: '/admin/subscribers', label: 'Newsletter', icon: Send, light: ['#9adbe0', '#04292d', '#0a5f66'], dark: ['#125b63', '#dff8fa', '#8be6ee'] },
    ],
  },
  {
    title: 'Team',
    sections: [
      { href: '/admin/members', label: 'Members', icon: ShieldCheck, adminOnly: true, light: ['#10151c', '#eaf1f9', '#7dbeff'], dark: ['#22303f', '#eaf1f9', '#7dbeff'] },
      { href: '/admin/activity', label: 'Activity', icon: Activity, light: ['#b9c9b4', '#17200f', '#38512a'], dark: ['#3f5138', '#eff6ea', '#bfe0ac'] },
    ],
  },
];
export const SECTIONS = GROUPS.flatMap(({ sections }) => sections);
export const sectionOf = (pathname: string) => SECTIONS.find(({ href }) => href !== '/admin' && pathname.startsWith(href)) ?? SECTIONS[0];
