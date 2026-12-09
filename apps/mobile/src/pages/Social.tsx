import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { personById } from '@meetmates/core';
import { useApp, type Request, type Meeting } from '@meetmates/core';
import { fmtDate, fmtTime, iso, sameDay } from '@meetmates/core';
import { Avatar, Button, Chip, Icon, Page, TopBar } from '../components/ui';

function when(ts: number, t: ReturnType<typeof useApp>['t']) {
  const d = new Date(ts); const n = new Date(); const day = 86400e3;
  const start = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((start(n) - start(d)) / day);
  if (diff <= 0) return fmtTime(ts); if (diff === 1) return t('yesterday');
  return new Intl.DateTimeFormat(document.documentElement.lang, { weekday: 'short' }).format(d);
}

export function MessagesPage() {
  const { s, t, newRequests } = useApp(); const nav = useNavigate(); const [q, setQ] = useState('');
  const rows = s.chats.filter((c) => !s.blocked.includes(c.personId)).map((c) => ({ c, p: personById(c.personId)! })).filter((r) => r.p && r.p.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <Page>
      <input className="input" aria-label={t('search')} placeholder={t('search')} value={q} onChange={(e) => setQ(e.target.value)} style={{ marginTop: 4 }} />
      <h1 className="page-title" style={{ marginTop: 20 }}>{t('messages')}</h1>
      {(s.mode === 'showing' || newRequests > 0) && (
        <button type="button" className="list__row glass" style={{ borderRadius: 20, marginBottom: 12 }} onClick={() => nav('/requests')}>
          <span>{t('requests')}</span>{newRequests > 0 && <span className="badge badge--new">{newRequests}</span>}
        </button>)}
      {rows.length === 0 && <p className="empty">{t('noChats')}</p>}
      {rows.map(({ c, p }) => {
        const last = c.messages.filter((m) => m.from !== 'system').at(-1);
        return (
          <button key={p.id} type="button" className="conv" onClick={() => nav(`/chat/${p.id}`)}>
            <Avatar name={p.name} size={52} online={p.online} />
            <span className="conv__body"><b>{p.name}</b><span className="conv__prev">{last ? (last.from === 'me' ? t('youPrefix') : '') + last.text : ''}</span></span>
            <span className="conv__meta"><span>{last ? when(last.ts, t) : ''}</span><span className="conv__slot">{c.unread > 0 && <span className="badge badge--unread">{c.unread}</span>}</span></span>
          </button>);
      })}
    </Page>
  );
}

export function ChatPage() {
  const { s, t, chat, dispatch, toast } = useApp(); const nav = useNavigate(); const { id = '' } = useParams(); const p = personById(id);
  const c = s.chats.find((x) => x.personId === id); const [text, setText] = useState(''); const [menu, setMenu] = useState(false); const end = useRef<HTMLDivElement>(null);
  const meeting = s.meetings.find((m) => m.id === c?.meetingId);
  useEffect(() => { if (!p) nav('/messages', { replace: true }); }, [p, nav]);
  useEffect(() => { dispatch({ type: 'read', personId: id }); }, [id, dispatch, c?.messages.length]);
  useEffect(() => { end.current?.scrollIntoView?.({ block: 'end' }); }, [c?.messages.length]);
  if (!p) return null;
  const send = (v = text) => { const x = v.trim(); if (!x) return; chat(p.id, x); setText(''); };
  const friend = s.friends.includes(p.id);
  const label = meeting && `${t(`f_${meeting.format}` as const).toUpperCase()}, ${meeting.status === 'pending' ? t('pending') : t('tabAccepted')}`;
  return (
    <main className="page">
      <div className="topbar">
        <button type="button" className="icon-btn" aria-label={t('back')} onClick={() => nav(-1)}>{Icon.back}</button>
        <button type="button" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center' }} onClick={() => nav(`/map/${p.id}`)}>
          <Avatar name={p.name} size={36} online={p.online} /><span style={{ fontWeight: 600 }}>{p.name} {p.flag}</span>
        </button>
        <button type="button" className="icon-btn" aria-label="Call" onClick={() => toast(t('callsDemo'))}>{Icon.phone}</button>
        <div style={{ position: 'relative' }}>
          <button type="button" className="icon-btn" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>{Icon.dots}</button>
          {menu && <div className="list glass" style={{ position: 'absolute', right: 0, top: 52, width: 220, zIndex: 10, background: 'var(--bg-toast)' }} role="menu">
            <button type="button" role="menuitem" className="list__row" onClick={() => { setMenu(false); dispatch({ type: 'friend', id: p.id }); toast(friend ? t('friendRemoved') : t('friendAdded', { name: p.name })); }}>{friend ? t('friendRemoved') : t('addFriend')}</button>
            <button type="button" role="menuitem" className="list__row" onClick={() => { setMenu(false); toast(t('reported')); }}>{t('reportUser')}</button>
            <button type="button" role="menuitem" className="list__row" style={{ color: 'var(--status-danger)' }} onClick={() => { dispatch({ type: 'block', id: p.id }); toast(t('blocked')); nav('/messages', { replace: true }); }}>{t('block')}</button>
          </div>}
        </div>
      </div>
      <div className="chat">
        <div className="chat__date">{t('today')}</div>
        {meeting && <div className="meeting-card"><small>{label}</small><b>{fmtDate(s.lang ?? 'en', meeting.date)}, {meeting.time}</b><span>{meeting.place}</span></div>}
        {(c?.messages ?? []).map((m) => m.from === 'system'
          ? <div key={m.id} className="chat__system">{t('sysAccepted', { name: p.name })}</div>
          : <div key={m.id} className={`bubble ${m.from === 'me' ? 'bubble--out' : 'bubble--in'}`}><span>{m.text}</span><time>{fmtTime(m.ts)}</time></div>)}
        <div ref={end} />
      </div>
      {meeting && <div className="quick">
        <button type="button" className="chip chip--quick" onClick={() => send(t('locShared', { place: meeting.place }))}>{t('shareLoc')}</button>
        <button type="button" className="chip chip--quick" onClick={() => send(t('timeAsk'))}>{t('changeTime')}</button>
        <button type="button" className="chip chip--quick" onClick={() => send(t('quickQ'))}>{t('askQ')}</button>
      </div>}
      <form className="composer" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <button type="button" className="icon-btn" aria-label={t('attach')} onClick={() => meeting ? send(t('locShared', { place: meeting.place })) : toast(t('callsDemo'))}>{Icon.plus}</button>
        <input className="input" aria-label={t('typeMsg')} placeholder={t('typeMsg')} value={text} onChange={(e) => setText(e.target.value)} />
        <button type="submit" className="icon-btn icon-btn--lime" aria-label={t('send')} disabled={!text.trim()}>{Icon.chevron}</button>
      </form>
    </main>
  );
}

function RequestCard({ r }: { r: Request }) {
  const { s, t, dispatch } = useApp(); const nav = useNavigate(); const p = personById(r.personId)!;
  const L = s.lang ?? 'en';
  const answered = r.status !== 'new';
  const open = () => { if (r.status === 'accepted') nav(`/chat/${p.id}`); };
  const accept = () => { dispatch({ type: 'accept', id: r.id }); nav(`/chat/${p.id}`); };
  return (
    <article className={`request-card${answered ? ' request-card--answered' : ''} ${r.status}`}>
      <button type="button" className="request-card__head" onClick={() => (answered ? open() : accept())} aria-label={p.name}>
        <Avatar name={p.name} size={48} />
        <span style={{ flex: 1 }}><b>{p.name}, {p.age}</b><span>{p.city}{p.visiting ? `, ${t('visiting', { city: p.visiting.city })}` : ''}</span></span>
        {!answered && <span className="badge badge--new">{t('newBadge')}</span>}
      </button>
      {!answered ? <>
        <div className="request-card__meta"><Chip solid>{fmtDate(L, r.date)}, {r.time}</Chip><Chip solid>{t(`f_${r.format}` as const)}</Chip><Chip solid>{t('hours', { n: r.hours })}</Chip></div>
        <p className="request-card__msg">{r.text}</p>
        <div className="request-card__actions"><Button variant="secondary" onClick={() => dispatch({ type: 'decline', id: r.id })}>{t('decline')}</Button><Button onClick={accept}>{t('accept')}</Button></div>
      </> : <p className="request-card__status">{r.status === 'declined' ? t('declinedMsg') : t('acceptedMsg')}</p>}
    </article>
  );
}

export function RequestsPage() {
  const { s, t } = useApp(); const nav = useNavigate();
  const nNew = s.requests.filter((r) => r.status === 'new').length;
  const list = [...s.requests].sort((a, b) => Number(b.status === 'new') - Number(a.status === 'new'));
  return (
    <Page>
      <TopBar onBack={() => nav('/messages')} />
      <h1 className="page-title">{t('requests')}</h1><p className="page-sub">{t('requestsSub', { n: nNew, m: s.requests.length - nNew })}</p>
      {list.length === 0 && <p className="empty">{t('noRequests')}</p>}
      {list.map((r) => <RequestCard key={r.id} r={r} />)}
    </Page>
  );
}

export function CalendarPage() {
  const { s, t, dispatch, toast } = useApp(); const nav = useNavigate(); const L = s.lang ?? 'en';
  const now = new Date(); const st = (useLocation().state as { date?: string } | null)?.date; const start = st ? new Date(st + 'T12:00:00') : now;
  const [cur, setCur] = useState({ y: start.getFullYear(), m: start.getMonth() }); const [sel, setSel] = useState(st ?? iso(now));
  const months = t('months').split(','); const dows = t('dows').split(',');
  const live = s.meetings.filter((m) => m.status !== 'cancelled');
  const marks = new Set(live.map((m) => m.date));
  const first = (new Date(cur.y, cur.m, 1).getDay() + 6) % 7; const dim = new Date(cur.y, cur.m + 1, 0).getDate();
  const cells = useMemo(() => Array.from({ length: Math.ceil((first + dim) / 7) * 7 }, (_, i) => { const d = new Date(cur.y, cur.m, i - first + 1); return { d, iso: iso(d), muted: d.getMonth() !== cur.m }; }), [cur, first, dim]);
  const move = (n: number) => setCur((c) => { const d = new Date(c.y, c.m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  const day = live.filter((m) => sameDay(m.date, sel)).sort((a, b) => a.time.localeCompare(b.time));
  return (
    <Page>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 className="page-title">{t('myMeetings')}</h1>
        <button type="button" className="icon-btn icon-btn--lime" aria-label={t('newMeeting')} onClick={() => nav('/map')}>{Icon.plus}</button>
      </div>
      <div className="cal" style={{ marginTop: 12 }}>
        <div className="cal__head"><button type="button" className="icon-btn" aria-label="Previous month" onClick={() => move(-1)}>{Icon.back}</button><span className="cal__title">{months[cur.m]} {cur.y}</span><button type="button" className="icon-btn" aria-label="Next month" onClick={() => move(1)}>{Icon.chevron}</button></div>
        <div className="cal__grid">{dows.map((d) => <span key={d} className="cal__dow">{d}</span>)}
          {cells.map((c) => <button key={c.iso} type="button" className={`cal__day${c.muted ? ' cal__day--muted' : ''}`} aria-pressed={sel === c.iso} aria-label={fmtDate(L, c.iso)} onClick={() => { setSel(c.iso); if (c.muted) setCur({ y: c.d.getFullYear(), m: c.d.getMonth() }); }}>{c.d.getDate()}{marks.has(c.iso) && <i className="mark" />}</button>)}</div>
      </div>
      {day.length === 0 && <p className="empty">{t('noMeetings')}</p>}
      {day.map((m) => <MeetingRow key={m.id} m={m} onCancel={() => { dispatch({ type: 'cancel', id: m.id }); toast(t('meetingCancelled')); }} />)}
    </Page>
  );
}

function MeetingRow({ m, onCancel }: { m: Meeting; onCancel: () => void }) {
  const { s, t } = useApp(); const nav = useNavigate(); const p = personById(m.personId)!;
  const past = m.date < iso(new Date()) || m.status === 'done';
  const canRate = past && m.rating === undefined && m.status !== 'pending';
  return (
    <div className="meet" style={{ cursor: 'pointer' }}>
      <button type="button" style={{ width: '100%', textAlign: 'left' }} onClick={() => (canRate ? nav(`/calendar/rate/${m.id}`) : nav(`/chat/${p.id}`))}>
        <span className="meet__top"><b>{p.city} · {p.name}</b><span>{m.time} · {fmtDate(s.lang ?? 'en', m.date)}</span></span>
      </button>
      <div className="meet__bottom">
        <Avatar name={p.name} size={32} />
        {m.rating !== undefined ? <span>{t('ratedLabel', { n: m.rating })}</span>
          : canRate ? <Button small onClick={() => nav(`/calendar/rate/${m.id}`)}>{t('rate')}</Button>
          : m.status === 'pending' ? <span>{t('pending')}</span>
          : <button type="button" className="link" onClick={onCancel}>{t('cancelMeeting')}</button>}
      </div>
      {m.comment && <p className="meet__comment">{m.comment}</p>}
    </div>
  );
}

export function RatePage() {
  const { t, dispatch, toast, s } = useApp(); const nav = useNavigate(); const { id } = useParams(); const m = s.meetings.find((x) => x.id === id); const p = m && personById(m.personId);
  const [stars, setStars] = useState(0); const [tags, setTags] = useState<string[]>([]); const [comment, setComment] = useState('');
  useEffect(() => { if (!m) nav('/calendar', { replace: true }); }, [m, nav]);
  if (!m || !p) return null;
  const TAGS = ['t_kind', 't_punctual', 't_fun', 't_safe', 't_guide'] as const;
  return (
    <Page bar={false}>
      <TopBar title={t('rate')} onBack={() => nav('/calendar')} />
      <div style={{ display: 'grid', placeItems: 'center', gap: 10, margin: '16px 0' }}><Avatar name={p.name} size={88} /><h2 style={{ textAlign: 'center', fontSize: 22 }}>{t('rateQ', { name: p.name })}</h2></div>
      <div className="stars" role="radiogroup" aria-label={t('rate')}>{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={stars === n} aria-label={`${n}`} aria-pressed={n <= stars} onClick={() => setStars(n)}>★</button>)}</div>
      {stars > 0 && <><div className="section-h">{t('rateTags')}</div><div className="chips">{TAGS.map((k) => <Chip key={k} on={tags.includes(k)} onClick={() => setTags((x) => x.includes(k) ? x.filter((y) => y !== k) : [...x, k])}>{t(k)}</Chip>)}</div></>}
      <label className="section-h" htmlFor="rate-comment">{t('commentLabel')}</label><textarea id="rate-comment" className="input input--area" rows={4} maxLength={300} value={comment} onChange={(e) => setComment(e.target.value)} placeholder={t('commentPh')} /><div className="char-count">{comment.length}/300</div>
      <div className="footer-actions" style={{ padding: '24px 0' }}><Button block disabled={!stars} onClick={() => { dispatch({ type: 'rate', id: m.id, rating: stars, tags, comment }); toast(t('rated')); nav('/calendar', { replace: true, state: { date: m.date } }); }}>{t('rateSend')}</Button></div>
    </Page>
  );
}

