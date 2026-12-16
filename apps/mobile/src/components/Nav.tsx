import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '@meetmates/core';
import { Icon } from './ui';

const active = (path: string, ...prefixes: string[]) => prefixes.some((p) => path === p || path.startsWith(p + '/'));

/** Mobile bottom tab bar. */
export function TabBar() {
  const { pathname } = useLocation(); const nav = useNavigate(); const { t, unreadTotal } = useApp();
  const tabs = [
    { to: '/map', icon: Icon.pin, label: t('findOnMap'), on: active(pathname, '/map', '/filters', '/book') },
    { to: '/messages', icon: Icon.chat, label: t('messages'), on: active(pathname, '/messages', '/chat', '/requests'), dot: unreadTotal > 0 },
    { to: '/calendar', icon: Icon.cal, label: t('myMeetings'), on: active(pathname, '/calendar') },
    { to: '/profile', icon: Icon.user, label: t('profile'), on: active(pathname, '/profile', '/settings', '/edit-profile', '/friends', '/notifications', '/help', '/terms', '/subscription', '/pro', '/checkout', '/subscribed') },
  ];
  return (
    <nav className="tabbar glass" aria-label="Main">
      {tabs.map((x) => <button key={x.to} type="button" aria-label={x.label} aria-current={x.on ? 'page' : undefined} onClick={() => nav(x.to)}>{x.icon}{x.dot && <i className="dot" />}</button>)}
    </nav>
  );
}

