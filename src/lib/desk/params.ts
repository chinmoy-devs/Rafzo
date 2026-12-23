import 'server-only';

type Params = Record<string, string | string[] | undefined>;
/** Reads one value from the address, cleaned for the database. */
export const param = (params: Params, name: string) => {
  const value = params[name];
  return ((Array.isArray(value) ? value[0] : value) ?? '').replaceAll('\0', '').trim().slice(0, 200);
};
export const pageOf = (params: Params) => Math.min(Math.max(Math.floor(Number(param(params, 'page'))) || 1, 1), 100_000);
export const dayOf = (params: Params, name: string) => {
  const day = param(params, name);
  return /^\d{4}-\d\d-\d\d$/.test(day) && !Number.isNaN(Date.parse(day)) ? day : '';
};
export const orderFilter = (params: Params) => ({
  search: param(params, 'q'),
  show: param(params, 'show'),
  payment: param(params, 'payment'),
  from: dayOf(params, 'from'),
  to: dayOf(params, 'to'),
});
