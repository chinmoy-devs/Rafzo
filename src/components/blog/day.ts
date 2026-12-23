import { SHOP_ZONE } from '@/lib/shopTime';

export const postDay = (date: string) => new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: SHOP_ZONE });
