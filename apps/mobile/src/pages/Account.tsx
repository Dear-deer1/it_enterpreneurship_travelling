import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LANGS } from '@meetmates/core';
import { INTERESTS, personById, type InterestId } from '@meetmates/core';
import { useApp } from '@meetmates/core';
import { Avatar, Button, Chip, Field, Icon, Page, Switch, TopBar, Segmented } from '../components/ui';
import { fmtTime } from '@meetmates/core';

export function ProfilePage() {
  const { s, t, unreadNotifs, newRequests, pro } = useApp(); const nav = useNavigate(); const u = s.user!;
  const done = s.meetings.filter((m) => m.status === 'done' || (m.status === 'upcoming' && m.rating !== undefined));
  const rated = s.meetings.filter((m) => m.rating !== undefined);
  const avg = rated.length ? (rated.reduce((a, m) => a + (m.rating ?? 0), 0) / rated.length).toFixed(1) : '0';
  const rows: [string, string, number | string | undefined][] = [
    ['/subscription', t('proName'), pro ? t('planPro') : t('planFree')], ['/calendar', t('myMeetings'), s.meetings.filter((m) => m.status === 'upcoming').length], ['/messages', t('messages'), s.chats.length],
    ['/requests', t('requests'), newRequests], ['/notifications', t('notifications'), unreadNotifs], ['/friends', t('friends'), s.friends.length], ['/edit-profile', t('editProfile'), undefined],
  ];
  return (
    <Page>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}><button type="button" className="icon-btn" aria-label={t('settings')} onClick={() => nav('/settings')}>{Icon.gear}</button></div>
      <div style={{ display: 'grid', placeItems: 'center', gap: 6, textAlign: 'center' }}>
        <Avatar name={u.name || 'Me'} size={110} photo={u.photo} />
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 30, textTransform: 'uppercase', letterSpacing: '.04em' }}>{u.name}</h1>
        <span style={{ color: 'var(--accent-purple)' }}>@{u.handle}</span>{pro && <span className="pro-badge">{t('proBadge')}</span>}<span>{t('yearsOld', { n: u.age })}</span>
        {u.bio && <p className="page-sub" style={{ margin: 0 }}>{u.bio}</p>}
      </div>
      <div className="stats"><div><b>{done.length}</b><span>{t('walks')}</span></div><div><b>{avg}</b><span>{t('ratingL')}</span></div><div><b>{rated.length}</b><span>{t('ratings')}</span></div></div>
      <div className="list">{rows.map(([to, l, n]) => <button key={to} type="button" className="list__row" onClick={() => nav(to)}><span>{l}</span>{n !== undefined && <small>{n}</small>}{Icon.chevron}</button>)}</div>
    </Page>
  );
}

export function SettingsPage() {
  const { s, t, dispatch, toast } = useApp(); const nav = useNavigate();
  return (
    <Page>
      <TopBar title={t('settings')} onBack={() => nav('/profile')} />
      <div className="section-h">{t('language')}</div>
      <Segmented value={s.lang ?? 'en'} onChange={(l) => dispatch({ type: 'lang', lang: l })} options={LANGS.map((l) => ({ id: l.code, label: l.code.toUpperCase() }))} />
      <div className="list" style={{ marginTop: 20 }}>
        <div className="list__row"><span>{t('pushNotif')}</span><Switch label={t('pushNotif')} checked={s.settings.push} onChange={(v) => dispatch({ type: 'settings', settings: { push: v } })} /></div>
        <div className="list__row"><span>{t('emailNotif')}</span><Switch label={t('emailNotif')} checked={s.settings.email} onChange={(v) => dispatch({ type: 'settings', settings: { email: v } })} /></div>
        <button type="button" className="list__row" onClick={() => nav('/help')}><span>{t('helpSupport')}</span>{Icon.chevron}</button>
        <button type="button" className="list__row" onClick={() => nav('/terms')}><span>{t('terms')}</span>{Icon.chevron}</button>
      </div>
      <div style={{ display: 'grid', gap: 10, marginTop: 24 }}>
        <Button variant="secondary" block onClick={() => { dispatch({ type: 'logout' }); nav('/login', { replace: true }); }}>{t('logOut')}</Button>
        <Button variant="ghost" block style={{ color: 'var(--status-danger)' }} onClick={() => { if (window.confirm(t('deleteConfirm'))) { dispatch({ type: 'wipe' }); localStorage.clear(); toast(t('deleteAcc')); nav('/', { replace: true }); } }}>{t('deleteAcc')}</Button>
      </div>
    </Page>
  );
}

export function EditProfilePage() {
  const { s, t, dispatch, toast } = useApp(); const nav = useNavigate(); const u = s.user!;
  const [name, setName] = useState(u.name); const [handle, setHandle] = useState(u.handle); const [bio, setBio] = useState(u.bio); const [ints, setInts] = useState<InterestId[]>(u.interests);
  const hOk = /^[a-z0-9._]{3,20}$/i.test(handle); const ok = name.trim().length >= 2 && hOk && ints.length >= 1;
  return (
    <Page bar={false}>
      <TopBar title={t('editProfile')} onBack={() => nav('/profile')} />
      <Field label={t('namePh')}><input className="input" value={name} maxLength={30} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label={t('handle')} error={!hOk ? t('handleErr') : ''}><input className="input" value={handle} maxLength={20} onChange={(e) => setHandle(e.target.value)} /></Field>
      <Field label={t('about')}><textarea className="input input--area" value={bio} maxLength={280} onChange={(e) => setBio(e.target.value)} /></Field>
      <div className="section-h">{t('interests')}</div>
      <div className="chips">{INTERESTS.map((i) => <Chip key={i.id} on={ints.includes(i.id)} onClick={() => setInts((x) => x.includes(i.id) ? x.filter((y) => y !== i.id) : x.length < 5 ? [...x, i.id] : x)}>{t(i.key)}</Chip>)}</div>
      <div className="footer-actions" style={{ padding: '24px 0' }}><Button block disabled={!ok} onClick={() => { dispatch({ type: 'user', user: { name: name.trim(), handle, bio: bio.trim(), interests: ints } }); toast(t('saved')); nav('/profile'); }}>{t('save')}</Button></div>
    </Page>
  );
}

export function FriendsPage() {
  const { s, t, dispatch, toast } = useApp(); const nav = useNavigate();
  return (
    <Page>
      <TopBar title={t('friends')} onBack={() => nav('/profile')} />
      {s.friends.length === 0 && <p className="empty">{t('noFriends')}</p>}
      {s.friends.map((id) => { const p = personById(id); if (!p) return null; return (
        <div key={id} className="conv"><button type="button" style={{ display: 'flex', gap: 10, alignItems: 'center', flex: 1, textAlign: 'left' }} onClick={() => nav(`/map/${p.id}`)}><Avatar name={p.name} size={52} online={p.online} /><span className="conv__body"><b>{p.name} {p.flag}</b><span className="conv__prev">{p.city}</span></span></button>
          <button type="button" className="icon-btn" aria-label={t('message')} onClick={() => nav(`/chat/${p.id}`)}>{Icon.chat}</button>
          <button type="button" className="icon-btn" aria-label={t('friendRemoved')} onClick={() => { dispatch({ type: 'friend', id }); toast(t('friendRemoved')); }}>{Icon.close}</button></div>); })}
    </Page>
  );
}

export function NotificationsPage() {
  const { s, t, dispatch } = useApp(); const nav = useNavigate();
  const key = { request: 'n_request', friend: 'n_friend', accepted: 'n_accepted', message: 'n_message' } as const;
  return (
    <Page>
      <TopBar title={t('notifications')} onBack={() => nav('/profile')} right={<button type="button" className="icon-btn" aria-label={t('clear')} onClick={() => dispatch({ type: 'notifs', op: 'clear' })}>{Icon.trash}</button>} />
      {s.notifs.length === 0 && <p className="empty">{t('noNotif')}</p>}
      {s.notifs.map((n) => { const p = personById(n.personId); if (!p) return null; return (
        <button key={n.id} type="button" className="conv" onClick={() => { dispatch({ type: 'notifs', op: 'read-all' }); nav(n.type === 'request' ? '/requests' : n.type === 'friend' ? `/map/${p.id}` : `/chat/${p.id}`); }}>
          <Avatar name={p.name} size={48} /><span className="conv__body"><b style={{ fontWeight: n.read ? 500 : 700 }}>{t(key[n.type], { name: p.name })}</b></span>
          <span className="conv__meta"><span>{fmtTime(n.ts)}</span><span className="conv__slot">{!n.read && <span className="badge badge--unread">&nbsp;</span>}</span></span></button>); })}
    </Page>
  );
}

export function HelpPage() {
  const { t, toast } = useApp(); const nav = useNavigate(); const [msg, setMsg] = useState('');
  return (
    <Page bar={false}>
      <TopBar title={t('helpSupport')} />
      {(['1', '2', '3'] as const).map((n) => <details key={n} className="faq"><summary>{t(`faq${n}q` as const)}</summary><p>{t(`faq${n}a` as const)}</p></details>)}
      <div className="section-h">{t('contactSupport')}</div>
      <Field><textarea className="input input--area" aria-label={t('contactSupport')} placeholder={t('supportPh')} value={msg} onChange={(e) => setMsg(e.target.value)} /></Field>
      <Button block disabled={!msg.trim()} onClick={() => { toast(t('supportSent')); setMsg(''); nav(-1); }}>{t('send')}</Button>
    </Page>
  );
}

export function TermsPage() {
  const { t } = useApp();
  return (
    <Page bar={false}>
      <TopBar title={t('terms')} />
      <h2 className="section-h">{t('termsTitle')}</h2><p className="page-sub">{t('termsP1')}</p><p className="page-sub">{t('termsP2')}</p>
      <h2 className="section-h">{t('termsPrivacy')}</h2><p className="page-sub">{t('termsP3')}</p><p className="page-sub"><i>{t('termsNote')}</i></p>
    </Page>
  );
}
