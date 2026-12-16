import { useCallback, type ReactNode } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AppProvider, PhotoPacker, useApp } from '@meetmates/core';
import { Toasts } from './components/ui';
import { TabBar } from './components/Nav';
import { MapView } from './components/MapView';
import { LanguagePage, LoginPage, OnboardingPage } from './pages/Auth';
import { BookPage, FiltersPage, MapPage, useVisiblePeople } from './pages/Discover';
import { CalendarPage, ChatPage, MessagesPage, RatePage, RequestsPage } from './pages/Social';
import { CheckoutPage, ProPage, SubscribedPage, SubscriptionPage } from './pages/Pro';
import { EditProfilePage, FriendsPage, HelpPage, NotificationsPage, ProfilePage, SettingsPage, TermsPage } from './pages/Account';

/** Sends the visitor to the right step: language, login, onboarding. */
function Guard({ children }: { children: ReactNode }) {
  const { s } = useApp();
  if (!s.lang) return <Navigate to="/" replace />;
  if (!s.user) return <Navigate to="/login" replace />;
  if (!s.user.onboarded) return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}

function Shell() {
  const { pathname } = useLocation(); const nav = useNavigate(); const { s } = useApp();
  const people = useVisiblePeople();
  const authed = !!s.user?.onboarded && !!s.lang;
  const isMap = pathname.startsWith('/map');
  const mapVisible = authed && isMap;
  const selected = pathname.startsWith('/map/') ? pathname.split('/')[2] : undefined;
  const onSelect = useCallback((id: string) => nav(`/map/${id}`), [nav]);
  const publicRoute = ['/', '/login', '/onboarding'].includes(pathname) || (!authed && ['/help', '/terms'].includes(pathname));
  return (
    <div className="shell">
      {authed && <div className={`shell__map${mapVisible ? '' : ' shell__map--hidden'}`}><MapView people={people} visible={mapVisible} onSelect={onSelect} selectedId={selected} /></div>}
      <Routes>
        <Route path="/" element={<LanguagePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/photos" element={<PhotosRoute />} />
        <Route path="/help" element={<HelpPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/map" element={<Guard><MapPage /></Guard>} />
        <Route path="/map/:id" element={<Guard><MapPage /></Guard>} />
        <Route path="/filters" element={<Guard><FiltersPage /></Guard>} />
        <Route path="/book/:id" element={<Guard><BookPage /></Guard>} />
        <Route path="/messages" element={<Guard><MessagesPage /></Guard>} />
        <Route path="/chat/:id" element={<Guard><ChatPage /></Guard>} />
        <Route path="/requests" element={<Guard><RequestsPage /></Guard>} />
        <Route path="/calendar" element={<Guard><CalendarPage /></Guard>} />
        <Route path="/calendar/rate/:id" element={<Guard><RatePage /></Guard>} />
        <Route path="/profile" element={<Guard><ProfilePage /></Guard>} />
        <Route path="/settings" element={<Guard><SettingsPage /></Guard>} />
        <Route path="/edit-profile" element={<Guard><EditProfilePage /></Guard>} />
        <Route path="/friends" element={<Guard><FriendsPage /></Guard>} />
        <Route path="/pro" element={<Guard><ProPage /></Guard>} />
        <Route path="/checkout" element={<Guard><CheckoutPage /></Guard>} />
        <Route path="/subscribed" element={<Guard><SubscribedPage /></Guard>} />
        <Route path="/subscription" element={<Guard><SubscriptionPage /></Guard>} />
        <Route path="/notifications" element={<Guard><NotificationsPage /></Guard>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!publicRoute && authed && (!pathname.startsWith('/chat/') && !pathname.startsWith('/map/') && !pathname.startsWith('/book/') && !pathname.startsWith('/filters') && !pathname.startsWith('/calendar/rate') && !['/settings', '/edit-profile', '/help', '/terms', '/pro', '/checkout', '/subscribed'].includes(pathname) && <TabBar />)}
      <Toasts />
    </div>
  );
}

function PhotosRoute() { const nav = useNavigate(); const { s } = useApp(); return <PhotoPacker lang={s.lang ?? 'en'} onBack={() => nav(-1)} />; }

export default function App() {
  return <AppProvider><HashRouter><Shell /></HashRouter></AppProvider>;
}
