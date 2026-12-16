import { type ButtonHTMLAttributes, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { avatarColor, initials, photoByName } from '@meetmates/core';
import { useApp } from '@meetmates/core';

const I = (d: string, extra?: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} />{extra}</svg>
);
export const Icon = {
  pin: I('M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z', <circle cx="12" cy="9.5" r="2.5" />),
  chat: I('M7.12 9.08H15.9M7.12 12.98H15.9M7.12 16.88H12M21.75 12C21.75 17.38 17.38 21.75 12 21.75H2.25V12C2.25 6.62 6.62 2.25 12 2.25C17.38 2.25 21.75 6.62 21.75 12Z'),
  cal: I('M5 5h14v15H5zM5 10h14M9 3v4M15 3v4'),
  user: I('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20a7.5 7.5 0 0 1 15 0'),
  users: I('M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5a6.5 6.5 0 0 1 3.5 5.5'),
  bell: I('M6 17V11a6 6 0 1 1 12 0v6l1.5 2h-15L6 17ZM10 21h4'),
  gear: I('M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z', <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />),
  back: I('M15 5l-7 7 7 7'), close: I('M6 6l12 12M18 6L6 18'), plus: I('M12 5v14M5 12h14'), check: I('M5 12.5l4.5 4.5L19 7.5'),
  search: I('M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4'), filter: I('M4 8h9M17 8h3M4 16h3M11 16h9', <><circle cx="15" cy="8" r="2" /><circle cx="9" cy="16" r="2" /></>),
  phone: I('M6 4h3l1.5 4-2 1.3a11 11 0 0 0 5.2 5.2L15 12.5l4 1.5v3a2 2 0 0 1-2 2A13 13 0 0 1 4 6a2 2 0 0 1 2-2Z'),
  video: I('M4 7h10a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1ZM15 11l6-3v8l-6-3'),
  dots: I('M12 5.5v.01M12 12v.01M12 18.5v.01'), chevron: I('M9 5l7 7-7 7'), userPlus: I('M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM3 20a7 7 0 0 1 14 0M19 8v6M16 11h6'),
  trash: I('M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3'),
  lock: I('M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z'),
  star: I('M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5l-5.4 3 1.2-6L3.3 9.3l6.1-.7L12 3Z'),
  card: I('M3 6h18v12H3zM3 10h18M7 15h4'),
};

export function Avatar({ name, size = 48, photo, online }: { name: string; size?: number; photo?: string | null; online?: boolean }) {
  photo = photo ?? photoByName(name);
  return (
    <span className={`avatar${online ? ' avatar--online' : ''}`} style={{ width: size, height: size, fontSize: size * 0.42, background: photo ? `center/cover url(${photo})` : avatarColor(name) }} aria-hidden="true">
      {photo ? '' : initials(name)}
    </span>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost'; small?: boolean; block?: boolean };
export function Button({ variant = 'primary', small, block, className = '', ...p }: BtnProps) {
  return <button type="button" {...p} className={`btn btn--${variant}${small ? ' btn--sm' : ''}${block ? ' btn--block' : ''} ${className}`} />;
}

export function Chip({ on, onClick, children, solid }: { on?: boolean; onClick?: () => void; children: ReactNode; solid?: boolean }) {
  const cls = `chip${solid ? ' chip--solid' : ''}${on ? ' chip--on' : ''}`;
  return onClick ? <button type="button" className={cls} aria-pressed={on} onClick={onClick}>{children}</button> : <span className={cls}>{children}</span>;
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} className="switch" onClick={() => onChange(!checked)} />;
}

export function Segmented<T extends string>({ value, options, onChange, className = '' }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; className?: string }) {
  return <div className={`seg glass ${className}`} role="group">{options.map((o) => <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onChange(o.id)}>{o.label}</button>)}</div>;
}

export function Field({ label, error, children, htmlFor }: { label?: string; error?: string; children: ReactNode; htmlFor?: string }) {
  return <div className="field">{label && <label htmlFor={htmlFor}>{label}</label>}{children}{error && <span className="error-text" role="alert">{error}</span>}</div>;
}

export function TopBar({ title, onBack, right }: { title?: string; onBack?: () => void; right?: ReactNode }) {
  const nav = useNavigate(); const { t } = useApp();
  return (
    <div className="topbar">
      <button type="button" className="icon-btn" aria-label={t('back')} onClick={onBack ?? (() => nav(-1))}>{Icon.back}</button>
      <h1 className="topbar__title">{title}</h1>
      {right ?? <span style={{ width: 44 }} />}
    </div>
  );
}

export function Page({ children, bar = true, scroll = true }: { children: ReactNode; bar?: boolean; scroll?: boolean }) {
  return <main className="page">{scroll ? <div className={`page__scroll${bar ? '' : ' page__scroll--nobar'}`}>{children}</div> : children}</main>;
}

export function Toasts() {
  const { toasts, dismissToast } = useApp(); const nav = useNavigate();
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((x) => (
        <div key={x.id} className="toast" role="status">
          <button type="button" style={{ flex: 1, textAlign: 'left' }} onClick={() => { dismissToast(x.id); if (x.to) nav(x.to); }}>{x.text}</button>
          <button type="button" className="x" aria-label="Close" onClick={() => dismissToast(x.id)}>×</button>
        </div>
      ))}
    </div>
  );
}
