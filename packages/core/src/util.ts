import type { Lang } from './i18n';

export const uid = () => Math.random().toString(36).slice(2, 10);
export const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const fromIso = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const sameDay = (a: string, b: string) => a === b;

const LOCALE: Record<Lang, string> = { en: 'en-GB', ru: 'ru-RU', kk: 'kk-KZ' };
export const fmtDate = (lang: Lang, s: string) =>
  new Intl.DateTimeFormat(LOCALE[lang], { weekday: 'short', day: 'numeric', month: 'short' }).format(fromIso(s));
export const fmtTime = (ts: number) => { const d = new Date(ts); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

export function avatarColor(name: string) {
  let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360;
  return `linear-gradient(135deg, hsl(${h} 65% 55%), hsl(${(h + 50) % 360} 70% 38%))`;
}
export const initials = (name: string) => name.trim().slice(0, 1).toUpperCase();

import type { Person } from './data/people';
import type { Filters, Mode, User } from './store';
import { CITIES } from './data/people';

/** Where a person's pin sits on the map: locals at home, travelers in the city they are visiting. */
export function pinPosition(p: Person): [number, number] {
  const c = p.role === 'traveler' && p.visiting ? CITIES.find((x) => x.name === p.visiting!.city) : undefined;
  const base: [number, number] = c ? [c.lat, c.lng] : [p.lat, p.lng];
  let h = 0; for (const ch of p.id) h = (h * 33 + ch.charCodeAt(0)) % 1000;
  return c ? [base[0] + ((h % 20) - 10) * 0.004, base[1] + (((h / 20) | 0) % 20 - 10) * 0.006] : base;
}

export function filterPeople(people: Person[], mode: Mode, f: Filters, user: User | null): Person[] {
  const want = mode === 'traveling' ? 'local' : 'traveler';
  const q = f.city.trim().toLowerCase();
  return people.filter((p) => {
    if (p.role !== want) return false;
    if (f.rating && p.rating < f.rating) return false;
    if (f.who !== 'any' && p.gender !== f.who) return false;
    if (p.age > f.ageMax && f.ageMax < 60) return false;
    if (f.age !== 'any' && user?.age) { const d = Math.abs(p.age - user.age); if (f.age === 'peers' ? d > 5 : d > 2) return false; }
    if (f.interests.length && !f.interests.some((i) => p.interests.includes(i))) return false;
    if (q) { const place = p.role === 'traveler' && p.visiting ? p.visiting.city : p.city; if (!`${p.name} ${place} ${p.country}`.toLowerCase().includes(q)) return false; }
    return true;
  });
}
