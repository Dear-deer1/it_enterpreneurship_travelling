import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CITIES, INTERESTS, personById, type InterestId } from '@meetmates/core';
import { peopleVisible, useApp, type Format } from '@meetmates/core';
import { addDays, filterPeople, fmtDate, iso } from '@meetmates/core';
import { Avatar, Button, Chip, Field, Icon, Page, Segmented, TopBar } from '../components/ui';

export function useVisiblePeople() {
  const { s } = useApp();
  return useMemo(() => filterPeople(peopleVisible(s), s.mode, s.filters, s.user), [s]);
}

export function MapPage() {
  const { s, dispatch, t, toast } = useApp(); const nav = useNavigate(); const { id } = useParams();
  const people = useVisiblePeople(); const [q, setQ] = useState(s.filters.city);
  const p = id ? personById(id) : undefined;
  const search = (e: React.FormEvent) => {
    e.preventDefault(); dispatch({ type: 'filters', filters: { city: q } });
    const c = CITIES.find((x) => x.name.toLowerCase() === q.trim().toLowerCase());
    if (c) window.dispatchEvent(new CustomEvent('mm:flyto', { detail: { lat: c.lat, lng: c.lng, zoom: 10 } }));
  };
  const activeFilters = s.filters.rating || s.filters.interests.length || s.filters.age !== 'any' || s.filters.who !== 'any' || s.filters.ageMax < 60;
  return (
    <main className="page page--transparent" aria-label={t('findOnMap')}>
      <div className="map-top">
        <Segmented value={s.mode} onChange={(m) => { dispatch({ type: 'mode', mode: m }); nav('/map'); }} options={[{ id: 'traveling', label: t('traveling') }, { id: 'showing', label: t('showing') }]} />
        <form className="map-search" onSubmit={search} role="search">
          <input className="input" aria-label={t('findOnMap')} placeholder={t('findOnMap')} value={q} onChange={(e) => setQ(e.target.value)} list="cities" />
          <datalist id="cities">{CITIES.map((c) => <option key={c.name} value={c.name} />)}</datalist>
          <button type="button" className={`icon-btn glass${activeFilters ? ' icon-btn--lime' : ''}`} aria-label={t('filters')} onClick={() => nav('/filters')}>{Icon.filter}</button>
        </form>
        {s.mode === 'showing' && <Button small variant="ghost" onClick={() => nav('/requests')} style={{ alignSelf: 'flex-start' }}>{t('requests')}</Button>}
      </div>
      {!p && people.length === 0 && (
        <div className="toast" style={{ position: 'absolute', bottom: 130, left: 16, right: 16, width: 'auto', zIndex: 5 }}>
          <span>{t('nobody')}</span><button type="button" className="link" onClick={() => { dispatch({ type: 'filters', filters: 'reset' }); setQ(''); toast(t('clearFilters')); }}>{t('clearFilters')}</button>
        </div>)}
      {p && <LocalSheet id={p.id} />}
    </main>
  );
}

function LocalSheet({ id }: { id: string }) {
  const { s, dispatch, t, toast } = useApp(); const nav = useNavigate(); const p = personById(id)!;
  const friend = s.friends.includes(p.id);
  const L = s.lang ?? 'en';
  const visiting = p.visiting ? `${t('visiting', { city: p.visiting.city })}, ${fmtDate(L, iso(addDays(new Date(), Number(p.visiting.from))))} - ${fmtDate(L, iso(addDays(new Date(), Number(p.visiting.to))))}` : `${p.city}, ${p.country}`;
  return (
    <section className="sheet" aria-label={p.name}>
      <button type="button" className="sheet__close" aria-label={t('close')} onClick={() => nav('/map')}>×</button>
      <div style={{ display: 'grid', placeItems: 'center', marginBottom: 10 }}><Avatar name={p.name} size={84} online={p.online} /></div>
      <h2>{p.name}, {p.age} {p.flag}</h2>
      <p className="sheet__sub">{visiting}</p>
      <div className="sheet__stats"><div><b>{p.walks}</b><span>{t('walks')}</span></div><div><b>{p.rating}</b><span>{t('ratingL')}</span></div><div><b>{p.ratings}</b><span>{t('ratings')}</span></div></div>
      <div className="sheet__actions">
        <button type="button" aria-label={friend ? t('friendRemoved') : t('addFriend')} aria-pressed={friend} onClick={() => { dispatch({ type: 'friend', id: p.id }); toast(friend ? t('friendRemoved') : t('friendAdded', { name: p.name })); }}>{Icon.userPlus}</button>
        <button type="button" aria-label={t('message')} onClick={() => nav(`/chat/${p.id}`)}>{Icon.chat}</button>
        <button type="button" aria-label={t('book')} onClick={() => nav(`/book/${p.id}`)}>{Icon.cal}</button>
      </div>
      <div className="chips">{p.interests.map((i) => <Chip key={i}>{t(INTERESTS.find((x) => x.id === i)!.key)}</Chip>)}</div>
      <p className="sheet__bio">{p.bio}</p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 16 }}>
        <button type="button" className="link" onClick={() => toast(t('reported'))}>{t('reportUser')}</button>
        <button type="button" className="link" style={{ color: 'var(--status-danger)' }} onClick={() => { dispatch({ type: 'block', id: p.id }); toast(t('blocked')); nav('/map'); }}>{t('block')}</button>
      </div>
    </section>
  );
}

export function FiltersPage() {
  const { s, dispatch, t } = useApp(); const nav = useNavigate(); const f = s.filters;
  const set = (x: Partial<typeof f>) => dispatch({ type: 'filters', filters: x });
  const count = useVisiblePeople().length;
  const toggle = (i: InterestId) => set({ interests: f.interests.includes(i) ? f.interests.filter((x) => x !== i) : [...f.interests, i] });
  return (
    <Page bar={false}>
      <TopBar title={t('filters')} onBack={() => nav('/map')} />
      <div style={{ padding: '0 0 12px' }}>
        <Field label={t('where')}><input className="input" placeholder={t('city')} value={f.city} onChange={(e) => set({ city: e.target.value })} list="cities2" /><datalist id="cities2">{CITIES.map((c) => <option key={c.name} value={c.name} />)}</datalist></Field>
        <div className="section-h">{t('rating')}</div>
        <div className="chips">{[4.9, 4.5, 4, 3].map((r) => <Chip key={r} on={f.rating === r} onClick={() => set({ rating: f.rating === r ? 0 : r })}>min {r.toFixed(1)}</Chip>)}</div>
        <div className="section-h">{t('interests')}</div>
        <div className="chips">{INTERESTS.map((i) => <Chip key={i.id} on={f.interests.includes(i.id)} onClick={() => toggle(i.id)}>{t(i.key)}</Chip>)}</div>
        <div className="section-h">{t('age')}</div>
        <div className="chips">{([['peers', t('myPeers')], ['pm2', t('plusMinus')], ['any', t('any')]] as const).map(([id, l]) => <Chip key={id} on={f.age === id} onClick={() => set({ age: id })}>{l}</Chip>)}</div>
        <label style={{ display: 'block', marginTop: 14, fontSize: 14 }}>18 - {f.ageMax >= 60 ? '60+' : f.ageMax}<input className="range" type="range" min={18} max={60} value={f.ageMax} onChange={(e) => set({ ageMax: Number(e.target.value) })} aria-label={t('age')} /></label>
        <div className="section-h">{t('lookingFor')}</div>
        <div className="chips">{([['f', t('women')], ['m', t('men')], ['any', t('any')]] as const).map(([id, l]) => <Chip key={id} on={f.who === id} onClick={() => set({ who: id })}>{l}</Chip>)}</div>
      </div>
      <div className="footer-actions" style={{ padding: '16px 0' }}>
        <Button variant="ghost" onClick={() => dispatch({ type: 'filters', filters: 'reset' })} style={{ flex: 1 }}>{t('reset')}</Button>
        <Button onClick={() => nav('/map')} style={{ flex: 2 }}>{t('find')} ({count})</Button>
      </div>
    </Page>
  );
}

const FORMATS: Format[] = ['walk', 'food', 'coffee', 'museum'];
export function BookPage() {
  const { t, book, toast } = useApp(); const nav = useNavigate(); const { id } = useParams(); const p = personById(id ?? '');
  const today = iso(new Date());
  const [date, setDate] = useState(iso(addDays(new Date(), 1))); const [time, setTime] = useState('14:00'); const [format, setFormat] = useState<Format>('walk'); const [hours, setHours] = useState(2); const [text, setText] = useState('');
  useEffect(() => { if (!p) nav('/map', { replace: true }); }, [p, nav]);
  if (!p) return null;
  const dateBad = !date || date < today;
  const submit = () => { if (dateBad) return; book(p.id, { date, time, format, hours, text: text.trim() || t('notePh') }); toast(t('requestSent', { name: p.name })); nav(`/chat/${p.id}`, { replace: true }); };
  return (
    <Page bar={false}>
      <TopBar title={t('newMeeting')} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '8px 0 16px' }}><Avatar name={p.name} size={52} online={p.online} /><div><small style={{ opacity: .6 }}>{t('withWho')}</small><div style={{ fontSize: 20, fontWeight: 600 }}>{p.name}</div></div></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Field label={t('date')} error={dateBad ? t('pickDate') : ''} htmlFor="d"><input id="d" className="input" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} /></Field>
        <Field label={t('time')} htmlFor="tm"><input id="tm" className="input" type="time" value={time} onChange={(e) => setTime(e.target.value)} /></Field>
      </div>
      <div className="section-h" style={{ marginTop: 4 }}>{t('format')}</div>
      <div className="chips">{FORMATS.map((f) => <Chip key={f} on={format === f} onClick={() => setFormat(f)}>{t(`f_${f}` as const)}</Chip>)}</div>
      <div className="section-h">{t('duration')}</div>
      <div className="chips">{[1, 2, 3, 4].map((h) => <Chip key={h} on={hours === h} onClick={() => setHours(h)}>{t('hours', { n: h })}</Chip>)}</div>
      <Field label={t('note')}><textarea className="input input--area" placeholder={t('notePh')} value={text} maxLength={300} onChange={(e) => setText(e.target.value)} /></Field>
      <Button block disabled={dateBad} onClick={submit}>{t('sendRequest')}</Button>
    </Page>
  );
}
