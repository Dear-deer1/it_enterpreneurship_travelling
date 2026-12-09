import { useEffect, useMemo, useRef, useState, type DragEvent } from 'react';
import JSZip from 'jszip';
import { PHOTO_CATEGORIES, buildPhotoNames, manifestCsv, slug, type PhotoCategory } from './naming';

type Item = { id: string; file: File; originalName: string; url: string; category: PhotoCategory; subject: string; include: boolean };

const IMG = /\.(jpe?g|png|webp|gif|avif|heic|svg)$/i;
const TXT = {
  en: { title: 'Photo packer', hint: 'Drop a ZIP or photos here, or pick files. Each photo gets a clear name. Download the renamed ZIP and attach it to the chat.', pick: 'Choose files', drop: 'Drop files here', bulkTitle: 'Apply to selected', category: 'Category', subject: 'Who or what (name, city)', apply: 'Apply', all: 'Select all', none: 'Clear selection', download: 'Download renamed ZIP', empty: 'No photos yet', back: 'Back', clear: 'Remove all', count: 'photos', selected: 'selected', skipped: 'Skipped files that are not images:', newName: 'New name', manifest: 'manifest.csv inside the ZIP maps every new name to the original file.', cats: { avatar: 'Avatar', 'profile-photo': 'Profile photo', city: 'City', place: 'Place', 'map-background': 'Map background', other: 'Other' } },
  ru: { title: 'Упаковщик фото', hint: 'Перетащите сюда ZIP или фото, либо выберите файлы. Каждое фото получит понятное имя. Скачайте переименованный ZIP и пришлите его в чат.', pick: 'Выбрать файлы', drop: 'Перетащите файлы сюда', bulkTitle: 'Применить к выбранным', category: 'Категория', subject: 'Кто или что (имя, город)', apply: 'Применить', all: 'Выбрать все', none: 'Снять выбор', download: 'Скачать ZIP с новыми именами', empty: 'Фото пока нет', back: 'Назад', clear: 'Удалить все', count: 'фото', selected: 'выбрано', skipped: 'Пропущены файлы, которые не являются изображениями:', newName: 'Новое имя', manifest: 'Файл manifest.csv внутри ZIP сопоставляет новые имена с исходными.', cats: { avatar: 'Аватар', 'profile-photo': 'Фото профиля', city: 'Город', place: 'Место', 'map-background': 'Фон карты', other: 'Другое' } },
} as const;

let seq = 0;
async function expand(files: File[]): Promise<{ items: Item[]; skipped: string[] }> {
  const items: Item[] = []; const skipped: string[] = [];
  const add = (file: File, name: string, hint: string) => items.push({ id: `p${++seq}`, file, originalName: name, url: URL.createObjectURL(file), category: 'other', subject: hint, include: true });
  for (const f of files) {
    if (/\.zip$/i.test(f.name) || f.type === 'application/zip') {
      const zip = await JSZip.loadAsync(f);
      for (const entry of Object.values(zip.files)) {
        if (entry.dir || entry.name.startsWith('__MACOSX') || entry.name.split('/').pop()!.startsWith('.')) continue;
        const base = entry.name.split('/').pop()!;
        if (!IMG.test(base)) { skipped.push(entry.name); continue; }
        const blob = await entry.async('blob');
        const parts = entry.name.split('/'); const folder = parts.length > 1 ? parts[parts.length - 2] : '';
        add(new File([blob], base, { type: blob.type || 'image/jpeg' }), entry.name, folder);
      }
    } else if (IMG.test(f.name) || f.type.startsWith('image/')) add(f, f.name, '');
    else skipped.push(f.name);
  }
  return { items, skipped };
}

export function PhotoPacker({ lang = 'en', onBack }: { lang?: string; onBack?: () => void }) {
  const tx = lang === 'en' ? TXT.en : TXT.ru;
  const [items, setItems] = useState<Item[]>([]); const [sel, setSel] = useState<Set<string>>(new Set()); const [skipped, setSkipped] = useState<string[]>([]);
  const [bulkCat, setBulkCat] = useState<PhotoCategory>('avatar'); const [bulkSubject, setBulkSubject] = useState(''); const [busy, setBusy] = useState(false); const [over, setOver] = useState(false); const [err, setErr] = useState('');
  const input = useRef<HTMLInputElement>(null); const urls = useRef<string[]>([]);
  useEffect(() => { urls.current = items.map((i) => i.url); }, [items]);
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const named = useMemo(() => buildPhotoNames(items.map((i) => ({ id: i.id, originalName: i.originalName, category: i.category, subject: i.subject, include: i.include, size: i.file.size }))), [items]);
  const nameOf = (id: string) => named.find((n) => n.id === id)?.newName ?? '';

  const load = async (list: FileList | File[]) => {
    setBusy(true); setErr('');
    try { const r = await expand(Array.from(list)); setItems((x) => [...x, ...r.items]); setSkipped((x) => [...x, ...r.skipped]); }
    catch { setErr(lang === 'en' ? 'Could not read the archive.' : 'Не удалось прочитать архив.'); }
    finally { setBusy(false); if (input.current) input.current.value = ''; }
  };
  const onDrop = (e: DragEvent) => { e.preventDefault(); setOver(false); if (e.dataTransfer.files.length) void load(e.dataTransfer.files); };
  const patch = (id: string, p: Partial<Item>) => setItems((x) => x.map((i) => (i.id === id ? { ...i, ...p } : i)));
  const toggle = (id: string) => setSel((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const apply = () => setItems((x) => x.map((i) => (sel.has(i.id) ? { ...i, category: bulkCat, subject: bulkSubject } : i)));
  const clearAll = () => { items.forEach((i) => URL.revokeObjectURL(i.url)); setItems([]); setSel(new Set()); setSkipped([]); };

  const download = async () => {
    setBusy(true);
    try {
      const zip = new JSZip();
      for (const n of named) zip.file(n.newName, items.find((i) => i.id === n.id)!.file);
      zip.file('manifest.csv', manifestCsv(named));
      const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'meetmates-photos-renamed.zip'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    } finally { setBusy(false); }
  };

  return (
    <div className="pk" data-testid="photo-packer">
      <div className="pk__inner">
        <header className="pk__head">
          {onBack && <button type="button" className="pk__btn pk__btn--ghost" onClick={onBack}>{tx.back}</button>}
          <h1>{tx.title}</h1>
        </header>
        <p className="pk__hint">{tx.hint}</p>
        <div className={`pk__drop${over ? ' is-over' : ''}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={onDrop}>
          <span>{tx.drop}</span>
          <button type="button" className="pk__btn" onClick={() => input.current?.click()}>{tx.pick}</button>
          <input ref={input} type="file" multiple accept="image/*,.zip,application/zip" hidden aria-label={tx.pick} onChange={(e) => e.target.files && void load(e.target.files)} />
        </div>
        {busy && <p className="pk__hint" role="status">…</p>}
        {err && <p className="pk__err" role="alert">{err}</p>}
        {skipped.length > 0 && <p className="pk__hint">{tx.skipped} {skipped.slice(0, 5).join(', ')}{skipped.length > 5 ? ` +${skipped.length - 5}` : ''}</p>}
        {items.length === 0 ? <p className="pk__empty">{tx.empty}</p> : (
          <>
            <section className="pk__bulk" aria-label={tx.bulkTitle}>
              <b>{tx.bulkTitle}</b><span className="pk__muted">{sel.size} {tx.selected} / {items.length} {tx.count}</span>
              <label>{tx.category}<select value={bulkCat} onChange={(e) => setBulkCat(e.target.value as PhotoCategory)}>{PHOTO_CATEGORIES.map((c) => <option key={c} value={c}>{tx.cats[c]}</option>)}</select></label>
              <label>{tx.subject}<input value={bulkSubject} onChange={(e) => setBulkSubject(e.target.value)} placeholder="tatiana" /></label>
              <div className="pk__row">
                <button type="button" className="pk__btn" disabled={!sel.size} onClick={apply}>{tx.apply}</button>
                <button type="button" className="pk__btn pk__btn--ghost" onClick={() => setSel(new Set(items.map((i) => i.id)))}>{tx.all}</button>
                <button type="button" className="pk__btn pk__btn--ghost" onClick={() => setSel(new Set())}>{tx.none}</button>
              </div>
            </section>
            <ul className="pk__grid">
              {items.map((i) => (
                <li key={i.id} className={`pk__card${i.include ? '' : ' is-off'}`}>
                  <label className="pk__pick"><input type="checkbox" checked={sel.has(i.id)} onChange={() => toggle(i.id)} aria-label={i.originalName} /><img src={i.url} alt={i.originalName} loading="lazy" /></label>
                  <select aria-label={tx.category} value={i.category} onChange={(e) => patch(i.id, { category: e.target.value as PhotoCategory })}>{PHOTO_CATEGORIES.map((c) => <option key={c} value={c}>{tx.cats[c]}</option>)}</select>
                  <input aria-label={tx.subject} value={i.subject} placeholder={tx.subject} onChange={(e) => patch(i.id, { subject: e.target.value })} />
                  <code title={tx.newName}>{i.include ? nameOf(i.id) : `(${slug(i.subject)})`}</code>
                  <small className="pk__muted">{i.originalName}</small>
                  <button type="button" className="pk__btn pk__btn--ghost" onClick={() => { URL.revokeObjectURL(i.url); setItems((x) => x.filter((y) => y.id !== i.id)); setSel((s) => { const n = new Set(s); n.delete(i.id); return n; }); }}>×</button>
                </li>
              ))}
            </ul>
            <p className="pk__hint">{tx.manifest}</p>
            <div className="pk__row pk__row--bar">
              <button type="button" className="pk__btn pk__btn--main" disabled={!named.length || busy} onClick={() => void download()}>{tx.download} ({named.length})</button>
              <button type="button" className="pk__btn pk__btn--ghost" onClick={clearAll}>{tx.clear}</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
