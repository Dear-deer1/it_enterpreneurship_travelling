import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import { translate, type Key, type Lang } from './i18n';
import { PEOPLE, personById, type InterestId } from './data/people';
import { addDays, iso, uid } from './util';
import { FREE_SUB, addMonth, isPro, monthKey, normalizeSub, requestsLeft, PRO_PRICE, type Card, type PayMethod, type Sub } from './subscription';

export type Mode = 'traveling' | 'showing';
export type Format = 'walk' | 'food' | 'coffee' | 'museum';
export type Msg = { id: string; from: string; text: string; ts: number };
export type Chat = { personId: string; messages: Msg[]; unread: number; meetingId?: string };
export type Request = { id: string; personId: string; date: string; time: string; format: Format; hours: number; text: string; status: 'new' | 'accepted' | 'declined'; place: string };
export type Meeting = { id: string; personId: string; date: string; time: string; format: Format; hours: number; place: string; status: 'pending' | 'upcoming' | 'done' | 'cancelled'; rating?: number; tags?: string[]; comment?: string; createdAt: number };
export type Notif = { id: string; type: 'request' | 'friend' | 'accepted' | 'message'; personId: string; ts: number; read: boolean };
export type Filters = { city: string; rating: number; interests: InterestId[]; age: 'any' | 'peers' | 'pm2'; who: 'any' | 'f' | 'm'; ageMax: number };
export type User = { email: string; age: number; name: string; photo: string | null; handle: string; role: 'trav' | 'show' | 'both'; interests: InterestId[]; bio: string; onboarded: boolean };

export type State = {
  lang: Lang | null; user: User | null; mode: Mode; requests: Request[]; chats: Chat[]; meetings: Meeting[]; friends: string[];
  notifs: Notif[]; filters: Filters; settings: { push: boolean; email: boolean }; blocked: string[]; sub: Sub;
};
export const DEFAULT_FILTERS: Filters = { city: '', rating: 0, interests: [], age: 'any', who: 'any', ageMax: 60 };

function seed(): State {
  const now = new Date(); const t = Date.now();
  const place: Record<string, string> = { anika: 'Kok-Tobe, cable car station', tomas: 'Green Bazaar, main entrance', hana: 'Big Almaty Lake' };
  return {
    lang: null, user: null, mode: 'traveling', friends: ['kiryukha', 'sofi', 'mila'], blocked: [], settings: { push: true, email: false }, filters: DEFAULT_FILTERS, sub: FREE_SUB(now),
    requests: [
      { id: 'r1', personId: 'anika', date: iso(addDays(now, 3)), time: '14:00', format: 'walk', hours: 3, status: 'new', place: place.anika, text: 'Hi! I am here for 3 days. Could you show me Kok-Tobe and a good coffee spot?' },
      { id: 'r2', personId: 'tomas', date: iso(addDays(now, 4)), time: '11:00', format: 'food', hours: 2, status: 'new', place: place.tomas, text: 'Free Sunday morning. I would love to see the Green Bazaar and try local food.' },
      { id: 'r3', personId: 'hana', date: iso(addDays(now, 5)), time: '09:00', format: 'walk', hours: 4, status: 'declined', place: place.hana, text: 'Looking for a hiking buddy.' },
    ],
    chats: [
      { personId: 'kiryukha', unread: 0, messages: [
        { id: uid(), from: 'kiryukha', text: 'Hi!', ts: t - 3600e3 * 30 }, { id: uid(), from: 'kiryukha', text: 'I got your request 😊', ts: t - 3600e3 * 30 + 1000 },
        { id: uid(), from: 'kiryukha', text: 'When do you want to meet? We can call and discuss)', ts: t - 3600e3 * 29 }, { id: uid(), from: 'me', text: 'Hi, Kiryukha! Nice to meet you))', ts: t - 3600e3 * 28 } ] },
      { personId: 'mila', unread: 1, messages: [
        { id: uid(), from: 'mila', text: 'Hey! Are you still in Oslo in November?', ts: t - 3600e3 * 5 }, { id: uid(), from: 'me', text: 'Yes, until the 20th. Want to meet at the Opera House?', ts: t - 3600e3 * 5 + 120e3 },
        { id: uid(), from: 'mila', text: 'Perfect, see you at 10!', ts: t - 3600e3 * 4.9 } ] },
      { personId: 'sofi', unread: 0, messages: [{ id: uid(), from: 'me', text: 'Thank you for the bazaar tip!', ts: t - 3600e3 * 30 }] },
      { personId: 'steff', unread: 0, messages: [{ id: uid(), from: 'me', text: 'Sounds great, see you there', ts: t - 3600e3 * 24 * 3 }] },
    ],
    meetings: [
      { id: 'm1', personId: 'kiryukha', date: iso(addDays(now, -1)), time: '17:00', format: 'walk', hours: 2, place: 'Oslo, Opera House', status: 'done', createdAt: t },
      { id: 'm2', personId: 'mila', date: iso(addDays(now, 2)), time: '10:00', format: 'museum', hours: 2, place: 'Oslo, Munch Museum', status: 'upcoming', createdAt: t },
    ],
    notifs: [
      { id: 'n1', type: 'request', personId: 'alex', ts: t - 600e3, read: false },
      { id: 'n2', type: 'accepted', personId: 'mia', ts: t - 900e3, read: false },
      { id: 'n3', type: 'friend', personId: 'sofia', ts: t - 3600e3 * 24, read: true },
    ],
  };
}

export type Action =
  | { type: 'lang'; lang: Lang } | { type: 'user'; user: Partial<User> & { email?: string } } | { type: 'mode'; mode: Mode }
  | { type: 'accept'; id: string } | { type: 'decline'; id: string }
  | { type: 'send'; personId: string; from: string; text: string }
  | { type: 'read'; personId: string }
  | { type: 'book'; meeting: Meeting; text: string }
  | { type: 'resolve'; id: string } | { type: 'cancel'; id: string } | { type: 'rate'; id: string; rating: number; tags: string[]; comment?: string }
  | { type: 'friend'; id: string } | { type: 'notifs'; op: 'clear' | 'read-all' } | { type: 'notif-add'; notif: Notif }
  | { type: 'filters'; filters: Partial<Filters> | 'reset' } | { type: 'settings'; settings: Partial<State['settings']> }
  | { type: 'block'; id: string } | { type: 'logout' } | { type: 'wipe' }
  | { type: 'subscribe'; method: PayMethod; card?: Card; now?: number } | { type: 'sub-cancel' } | { type: 'sub-resume' } | { type: 'sub-reset' } | { type: 'usage-reset' };

function upsertChat(chats: Chat[], personId: string, fn: (c: Chat) => Chat): Chat[] {
  const i = chats.findIndex((c) => c.personId === personId);
  if (i < 0) return [fn({ personId, messages: [], unread: 0 }), ...chats];
  const next = chats.slice(); next[i] = fn(chats[i]);
  const [moved] = next.splice(i, 1); return [moved, ...next];
}

export function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'lang': return { ...s, lang: a.lang };
    case 'user': return { ...s, user: { email: '', age: 0, name: '', photo: null, handle: '', role: 'trav', interests: [], bio: '', onboarded: false, ...(s.user ?? {}), ...a.user } as User };
    case 'mode': return { ...s, mode: a.mode };
    case 'accept': {
      const r = s.requests.find((x) => x.id === a.id); if (!r) return s;
      const meeting: Meeting = { id: uid(), personId: r.personId, date: r.date, time: r.time, format: r.format, hours: r.hours, place: r.place, status: 'upcoming', createdAt: Date.now() };
      const ts = Date.now();
      return { ...s, requests: s.requests.map((x) => (x.id === a.id ? { ...x, status: 'accepted' } : x)), meetings: [...s.meetings, meeting],
        chats: upsertChat(s.chats, r.personId, (c) => ({ ...c, meetingId: meeting.id, messages: [...c.messages, { id: uid(), from: r.personId, text: r.text, ts: ts - 1 }, { id: uid(), from: 'system', text: 'accepted', ts }] })) };
    }
    case 'decline': return { ...s, requests: s.requests.map((x) => (x.id === a.id ? { ...x, status: 'declined' } : x)) };
    case 'send': return { ...s, chats: upsertChat(s.chats, a.personId, (c) => ({ ...c, unread: a.from === 'me' ? c.unread : c.unread + 1, messages: [...c.messages, { id: uid(), from: a.from, text: a.text, ts: Date.now() }] })) };
    case 'read': return { ...s, chats: s.chats.map((c) => (c.personId === a.personId ? { ...c, unread: 0 } : c)) };
    case 'book': { const now = new Date(); const used = s.sub.usage.month === monthKey(now) ? s.sub.usage.requests : 0;
      return { ...s, sub: isPro(s) ? s.sub : { ...s.sub, usage: { month: monthKey(now), requests: used + 1 } }, meetings: [...s.meetings, a.meeting], chats: upsertChat(s.chats, a.meeting.personId, (c) => ({ ...c, meetingId: a.meeting.id, messages: [...c.messages, { id: uid(), from: 'me', text: a.text, ts: Date.now() }] })) }; }
    case 'resolve': return { ...s, meetings: s.meetings.map((m) => (m.id === a.id && m.status === 'pending' ? { ...m, status: 'upcoming' } : m)) };
    case 'cancel': return { ...s, meetings: s.meetings.map((m) => (m.id === a.id ? { ...m, status: 'cancelled' } : m)) };
    case 'rate': return { ...s, meetings: s.meetings.map((m) => (m.id === a.id ? { ...m, rating: a.rating, tags: a.tags, comment: a.comment?.trim() || undefined } : m)) };
    case 'friend': return { ...s, friends: s.friends.includes(a.id) ? s.friends.filter((f) => f !== a.id) : [...s.friends, a.id] };
    case 'notifs': return { ...s, notifs: a.op === 'clear' ? [] : s.notifs.map((n) => ({ ...n, read: true })) };
    case 'notif-add': return { ...s, notifs: [a.notif, ...s.notifs] };
    case 'filters': return { ...s, filters: a.filters === 'reset' ? DEFAULT_FILTERS : { ...s.filters, ...a.filters } };
    case 'settings': return { ...s, settings: { ...s.settings, ...a.settings } };
    case 'block': return { ...s, blocked: [...new Set([...s.blocked, a.id])], friends: s.friends.filter((f) => f !== a.id) };
    case 'logout': return { ...s, user: null };
    case 'wipe': return { ...seed() };
    case 'subscribe': {
      if (isPro(s)) return s;
      const now = a.now ?? Date.now();
      return { ...s, sub: { ...s.sub, plan: 'pro', status: 'active', since: now, renewsAt: addMonth(now), method: a.method, card: a.card, invoices: [{ id: `inv-${now}`, ts: now, amount: PRO_PRICE }, ...s.sub.invoices] } };
    }
    case 'sub-cancel': return isPro(s) ? { ...s, sub: { ...s.sub, status: 'canceling' } } : s;
    case 'sub-resume': return isPro(s) ? { ...s, sub: { ...s.sub, status: 'active' } } : s;
    case 'sub-reset': return { ...s, sub: { ...FREE_SUB(), invoices: s.sub.invoices, usage: s.sub.usage } };
    case 'usage-reset': return { ...s, sub: { ...s.sub, usage: { month: monthKey(new Date()), requests: 0 } } };
  }
}

const KEY = 'meetmates.v1';
function load(): State {
  try { const raw = localStorage.getItem(KEY); if (raw) { const saved = JSON.parse(raw); return { ...seed(), ...saved, sub: normalizeSub(saved.sub) }; } } catch { /* ignore */ }
  return seed();
}

type Toast = { id: string; text: string; to?: string };
type Ctx = {
  s: State; dispatch: (a: Action) => void; lang: Lang; t: (k: Key, v?: Record<string, string | number>) => string;
  toasts: Toast[]; toast: (text: string, to?: string) => void; dismissToast: (id: string) => void;
  /** Returns false (and books nothing) when the Free plan has no requests left this month. */
  book: (personId: string, f: { date: string; time: string; format: Format; hours: number; text: string }) => boolean;
  chat: (personId: string, text: string) => void; pro: boolean; requestsLeft: number; unreadTotal: number; newRequests: number; unreadNotifs: number;
};
const AppCtx = createContext<Ctx | null>(null);
export const useApp = () => { const c = useContext(AppCtx); if (!c) throw new Error('AppProvider missing'); return c; };

export function AppProvider({ children }: { children: ReactNode }) {
  const [s, dispatch] = useReducer(reducer, undefined, load);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<number[]>([]);
  const lang: Lang = s.lang ?? 'en';
  const t = useCallback((k: Key, v?: Record<string, string | number>) => translate(lang, k, v), [lang]);

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* quota */ } }, [s]);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const dismissToast = useCallback((id: string) => setToasts((x) => x.filter((y) => y.id !== id)), []);
  const toast = useCallback((text: string, to?: string) => {
    const id = uid(); setToasts((x) => [...x.slice(-2), { id, text, to }]);
    timers.current.push(window.setTimeout(() => dismissToast(id), 5000));
  }, [dismissToast]);

  const sRef = useRef(s); sRef.current = s;
  const langRef = useRef(lang); langRef.current = lang;
  const tr = (k: Key, v?: Record<string, string | number>) => translate(langRef.current, k, v);

  const book: Ctx['book'] = useCallback((personId, f) => {
    if (requestsLeft(sRef.current) <= 0) return false;
    const m: Meeting = { id: uid(), personId, ...f, place: personById(personId)?.city ?? '', status: 'pending', createdAt: Date.now() };
    dispatch({ type: 'book', meeting: m, text: f.text });
    // Demo: the other person answers after a few seconds.
    timers.current.push(window.setTimeout(() => {
      dispatch({ type: 'resolve', id: m.id });
      dispatch({ type: 'notif-add', notif: { id: uid(), type: 'accepted', personId, ts: Date.now(), read: false } });
      const name = personById(personId)?.name ?? '';
      toast(tr('n_accepted', { name }), `/chat/${personId}`);
    }, 4000));
    return true;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toast]);

  const chat: Ctx['chat'] = useCallback((personId, text) => {
    dispatch({ type: 'send', personId, from: 'me', text });
    timers.current.push(window.setTimeout(() => dispatch({ type: 'send', personId, from: personId, text: ['👍', '🙂', '😊'][Math.floor(Math.random() * 3)] }), 1500));
  }, []);

  // Resolve bookings that were pending when the page was closed.
  useEffect(() => { sRef.current.meetings.filter((m) => m.status === 'pending').forEach((m) => dispatch({ type: 'resolve', id: m.id })); }, []);

  const value = useMemo<Ctx>(() => ({
    s, dispatch, lang, t, toasts, toast, dismissToast, book, chat, pro: isPro(s), requestsLeft: requestsLeft(s),
    unreadTotal: s.chats.reduce((n, c) => n + c.unread, 0), newRequests: s.requests.filter((r) => r.status === 'new').length, unreadNotifs: s.notifs.filter((n) => !n.read).length,
  }), [s, lang, t, toasts, toast, dismissToast, book, chat]);
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export const peopleVisible = (s: State) => PEOPLE.filter((p) => !s.blocked.includes(p.id));
