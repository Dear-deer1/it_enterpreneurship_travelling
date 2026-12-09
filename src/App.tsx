import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AppProvider, useApp } from './store';
import { Toasts } from './components/ui';
import { Rail, TabBar } from './components/Nav';
import { MapView } from './components/MapView';
import { LanguagePage, LoginPage, OnboardingPage } from './pages/Auth';
import { BookPage, FiltersPage, MapPage, useVisiblePeople } from './pages/Discover';
import { CalendarPage, ChatPage, MessagesPage, RatePage, RequestsPage } from './pages/Social';
import { EditProfilePage, FriendsPage, HelpPage, NotificationsPage, ProfilePage, SettingsPage, TermsPage } from './pages/Account';

function useDesktop() {
  const [d, setD] = useState(() => window.matchMedia('(min-width: 900px)').matches);
  useEffect(() => { const m = window.matchMedia('(min-width: 900px)'); const f = () => setD(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
  return d;
}

/** Sends the visitor to the right step: language, login, onboarding. */
function Guard({ children }: { children: ReactNode }) {
  const { s } = useApp();
  if (!s.lang) return <Navigate to="/" replace />;
  if (!s.user) return <Navigate to="/login" replace />;
  if (!s.user.onboarded) return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}

function Shell() {
  const { pathname } = useLocation(); const nav = useNavigate(); const { s } = useApp(); const desktop = useDesktop();
  const people = useVisiblePeople();
  const authed = !!s.user?.onboarded && !!s.lang;
  const isMap = pathname.startsWith('/map');
  const mapVisible = authed && (desktop || isMap);
  const selected = pathname.startsWith('/map/') ? pathname.split('/')[2] : undefined;
  const onSelect = useCallback((id: string) => nav(`/map/${id}`), [nav]);
  const publicRoute = ['/', '/login', '/onboarding'].includes(pathname) || (!authed && ['/help', '/terms'].includes(pathname));
  return (
    <div className={`shell${desktop && authed ? " shell--desk-with-rail" : ""}`}>
      {authed && <div className={`shell__map${mapVisible ? '' : ' shell__map--hidden'}`}><MapView people={people} visible={mapVisible} onSelect={onSelect} selectedId={selected} /></div>}
      <Routes>
        <Route path="/" element={<LanguagePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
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
        <Route path="/notifications" element={<Guard><NotificationsPage /></Guard>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!publicRoute && authed && (desktop ? <Rail /> : !pathname.startsWith('/chat/') && !pathname.startsWith('/book/') && !pathname.startsWith('/filters') && !pathname.startsWith('/calendar/rate') && !['/settings', '/edit-profile', '/help', '/terms'].includes(pathname) && <TabBar />)}
      <Toasts />
    </div>
  );
}

export default function App() {
  return <AppProvider><HashRouter><Shell /></HashRouter></AppProvider>;
}
