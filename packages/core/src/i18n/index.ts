import { en, type Key } from './en';
import { ru } from './ru';
import { kk } from './kk';

export type Lang = 'en' | 'ru' | 'kk';
export const LANGS: { code: Lang; label: string }[] = [
  { code: 'en', label: 'English' }, { code: 'ru', label: 'Русский' }, { code: 'kk', label: 'Қазақша' },
];
const dict: Record<Lang, Record<Key, string>> = { en, ru, kk };

export function translate(lang: Lang, key: Key, vars?: Record<string, string | number>): string {
  let s = dict[lang][key] ?? en[key];
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
  return s;
}
export type { Key };
