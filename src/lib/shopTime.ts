/** The shop's days start and end in this time zone: sales per day, coupon and banner dates, order filters. */
export const SHOP_ZONE = 'Asia/Dhaka';
/** Today in the shop, for SQL. */
export const TODAY = `(now() at time zone '${SHOP_ZONE}')::date`;
