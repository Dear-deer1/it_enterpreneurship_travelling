import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../store';
import { Avatar, Icon } from './ui';

const active = (path: string, ...prefixes: string[]) => prefixes.some((p) => path === p || path.startsWith(p + '/'));

/** Mobile bottom tab bar. */
export function TabBar() {
  const { pathname } = useLocation(); const nav = useNavigate(); const { t, unreadTotal } = useApp();
  const tabs = [
    { to: '/map', icon: Icon.pin, label: t('findOnMap'), on: active(pathname, '/map', '/filters', '/book') },
    { to: '/messages', icon: Icon.chat, label: t('messages'), on: active(pathname, '/messages', '/chat', '/requests'), dot: unreadTotal > 0 },
    { to: '/calendar', icon: Icon.cal, label: t('myMeetings'), on: active(pathname, '/calendar') },
    { to: '/profile', icon: Icon.user, label: t('profile'), on: active(pathname, '/profile', '/settings', '/edit-profile', '/friends', '/notifications', '/help', '/terms') },
  ];
  return (
    <nav className="tabbar glass" aria-label="Main">
      {tabs.map((x) => <button key={x.to} type="button" aria-label={x.label} aria-current={x.on ? 'page' : undefined} onClick={() => nav(x.to)}>{x.icon}{x.dot && <i className="dot" />}</button>)}
    </nav>
  );
}

/** Desktop left rail. */
export function Rail() {
  const { pathname } = useLocation(); const nav = useNavigate(); const { t, s, unreadNotifs, unreadTotal } = useApp();
  const items = [
    { to: '/map', icon: Icon.pin, label: t('findOnMap'), on: active(pathname, '/map', '/filters', '/book') },
    { to: '/messages', icon: Icon.chat, label: t('messages'), on: active(pathname, '/messages', '/chat', '/requests'), dot: unreadTotal > 0 },
    { to: '/calendar', icon: Icon.cal, label: t('myMeetings'), on: active(pathname, '/calendar') },
    { to: '/notifications', icon: Icon.bell, label: t('notifications'), on: active(pathname, '/notifications'), dot: unreadNotifs > 0 },
    { to: '/friends', icon: Icon.users, label: t('friends'), on: active(pathname, '/friends') },
  ];
  return (
    <nav className="rail glass" aria-label="Main">
      {items.map((x) => <button key={x.to} type="button" aria-label={x.label} aria-current={x.on ? 'page' : undefined} onClick={() => nav(x.to)}>{x.icon}{x.dot && <i className="dot" />}</button>)}
      <span className="spacer" />
      <button type="button" aria-label={t('settings')} aria-current={active(pathname, '/settings', '/help', '/terms') ? 'page' : undefined} onClick={() => nav('/settings')}>{Icon.gear}</button>
      <button type="button" aria-label={t('profile')} aria-current={active(pathname, '/profile', '/edit-profile') ? 'page' : undefined} onClick={() => nav('/profile')} style={{ background: 'none' }}>
        <Avatar name={s.user?.name || 'Me'} size={48} photo={s.user?.photo} />
      </button>
    </nav>
  );
}
