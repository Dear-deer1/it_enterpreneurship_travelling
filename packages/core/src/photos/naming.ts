export const PHOTO_CATEGORIES = ['avatar', 'profile-photo', 'city', 'place', 'map-background', 'other'] as const;
export type PhotoCategory = (typeof PHOTO_CATEGORIES)[number];

export type PhotoDraft = { id: string; originalName: string; category: PhotoCategory; subject: string; include: boolean; size: number };
export type PhotoNamed = { id: string; originalName: string; newName: string; category: PhotoCategory; subject: string; size: number };

const CYR: Record<string, string> = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya', ә: 'a', ғ: 'g', қ: 'k', ң: 'n', ө: 'o', ұ: 'u', ү: 'u', һ: 'h', і: 'i' };

/** Lower-case latin slug: "Тая Иванова" -> "taya-ivanova". Empty input gives "unsorted". */
export function slug(input: string): string {
  const s = input.toLowerCase().split('').map((ch) => CYR[ch] ?? ch).join('').normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return s || 'unsorted';
}

export function extOf(name: string): string {
  const m = /\.([A-Za-z0-9]{1,5})$/.exec(name);
  const e = m ? m[1].toLowerCase() : 'jpg';
  return e === 'jpeg' ? 'jpg' : e;
}

/** Names look like `{category}_{subject}_{nn}.{ext}`; the counter is per category and subject, in list order. */
export function buildPhotoNames(items: PhotoDraft[]): PhotoNamed[] {
  const counters = new Map<string, number>();
  const out: PhotoNamed[] = [];
  for (const it of items) {
    if (!it.include) continue;
    const subject = slug(it.subject);
    const key = `${it.category}_${subject}`;
    const n = (counters.get(key) ?? 0) + 1;
    counters.set(key, n);
    out.push({ id: it.id, originalName: it.originalName, newName: `${key}_${String(n).padStart(2, '0')}.${extOf(it.originalName)}`, category: it.category, subject: it.subject.trim(), size: it.size });
  }
  return out;
}

const q = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
export function manifestCsv(rows: PhotoNamed[]): string {
  const head = ['new_name', 'original_name', 'category', 'subject', 'size_bytes'];
  return '﻿' + [head.join(','), ...rows.map((r) => [r.newName, r.originalName, r.category, r.subject, r.size].map(q).join(','))].join('\n') + '\n';
}
