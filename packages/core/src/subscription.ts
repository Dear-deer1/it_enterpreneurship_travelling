import type { Lang } from './i18n';
import type { Filters, State } from './store';

/** Pro plan, as on slide 6 of the final deck: $12 a month, 10% commission instead of 20%. */
export const PRO_PRICE = 12;
export const FREE_REQUESTS_PER_MONTH = 3;
export const COMMISSION = { free: 20, pro: 10 } as const;

export type Invoice = { id: string; ts: number; amount: number };
export type PayMethod = 'card' | 'apple' | 'google';
export type Card = { brand: string; last4: string };
export type Sub = {
  plan: 'free' | 'pro';
  /** 'canceling' = cancelled, Pro stays on until renewsAt. */
  status: 'active' | 'canceling';
  since?: number;
  renewsAt?: number;
  method?: PayMethod;
  card?: Card;
  invoices: Invoice[];
  usage: { month: string; requests: number };
};

export const monthKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
export const FREE_SUB = (now = new Date()): Sub => ({ plan: 'free', status: 'active', invoices: [], usage: { month: monthKey(now), requests: 0 } });

export function addMonth(ts: number): number {
  const d = new Date(ts); const day = d.getDate();
  d.setDate(1); d.setMonth(d.getMonth() + 1);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return d.getTime();
}
export const nextMonthStart = (now = new Date()) => new Date(now.getFullYear(), now.getMonth() + 1, 1).getTime();

/** Turns a saved subscription into a valid one for "now": ends a cancelled plan, renews an active one. */
export function normalizeSub(raw: Partial<Sub> | undefined, now = Date.now()): Sub {
  const base = FREE_SUB(new Date(now));
  const sub: Sub = { ...base, ...(raw ?? {}), invoices: Array.isArray(raw?.invoices) ? raw!.invoices : [], usage: raw?.usage ?? base.usage };
  if (sub.plan === 'pro' && sub.renewsAt) {
    let guard = 0;
    while (sub.renewsAt <= now && guard++ < 24) {
      if (sub.status === 'canceling') return { ...base, invoices: sub.invoices, usage: sub.usage };
      sub.invoices = [{ id: `inv-${sub.renewsAt}`, ts: sub.renewsAt, amount: PRO_PRICE }, ...sub.invoices];
      sub.renewsAt = addMonth(sub.renewsAt);
    }
  }
  if (sub.plan === 'pro' && !sub.renewsAt) return { ...base, invoices: sub.invoices, usage: sub.usage };
  return sub;
}

export const isPro = (s: Pick<State, 'sub'>) => s.sub.plan === 'pro';
export function requestsUsed(s: Pick<State, 'sub'>, now = new Date()) {
  return s.sub.usage.month === monthKey(now) ? s.sub.usage.requests : 0;
}
export function requestsLeft(s: Pick<State, 'sub'>, now = new Date()) {
  return isPro(s) ? Infinity : Math.max(0, FREE_REQUESTS_PER_MONTH - requestsUsed(s, now));
}
/** Filters that are really applied: Free users only get city, rating and who. */
export function effectiveFilters(s: Pick<State, 'sub' | 'filters'>): Filters {
  return isPro(s) ? s.filters : { ...s.filters, interests: [], age: 'any', ageMax: 60 };
}

export const money = (n: number) => `$${n.toFixed(2)}`;
const LOCALE: Record<Lang, string> = { en: 'en-GB', ru: 'ru-RU', kk: 'kk-KZ' };
export const fmtLongDate = (lang: Lang, ts: number) => new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(ts));

/* Demo payment form helpers. No card data leaves the browser and none is stored except the brand and last 4 digits. */
export const digits = (s: string) => s.replace(/\D/g, '');
export const formatCardNumber = (s: string) => digits(s).slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
export const formatExpiry = (s: string) => { const d = digits(s).slice(0, 4); return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; };
export function luhn(num: string): boolean {
  const d = digits(num); if (d.length < 13) return false;
  let sum = 0; for (let i = 0; i < d.length; i++) { let n = Number(d[d.length - 1 - i]); if (i % 2) { n *= 2; if (n > 9) n -= 9; } sum += n; }
  return sum % 10 === 0;
}
export function expiryOk(s: string, now = new Date()): boolean {
  const m = /^(\d{2})\/(\d{2})$/.exec(s); if (!m) return false;
  const mm = Number(m[1]); const yy = 2000 + Number(m[2]);
  if (mm < 1 || mm > 12) return false;
  return yy > now.getFullYear() || (yy === now.getFullYear() && mm >= now.getMonth() + 1);
}
export const cardBrand = (num: string) => { const d = digits(num); return d.startsWith('4') ? 'Visa' : /^(5[1-5]|2[2-7])/.test(d) ? 'Mastercard' : 'Card'; };
export const DEMO_CARD = { name: 'Demo Traveler', number: '4242 4242 4242 4242', expiry: '12/30', cvc: '123' };
/** The one test number that the demo gateway declines. */
export const DECLINED_CARD = '4000000000000002';
