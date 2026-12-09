import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LANGS, type Lang } from '@meetmates/core';
import { INTERESTS, type InterestId } from '@meetmates/core';
import { useApp, GlobeHero, CobeBackground } from '@meetmates/core';
import { Button, Chip, Field, Icon, Avatar } from '../components/ui';

export function LanguagePage() {
  const { dispatch, lang, t } = useApp(); const nav = useNavigate();
  const [sel, setSel] = useState<Lang>(lang);
  return (
    <main className="page">
      <div className="globe-bg"><CobeBackground /><div className="globe-fade" /></div>
      <div className="hero globe-front">
        <div className="logo">MeetMates</div>
        <h1 style={{ fontSize: 24 }}>{t('chooseLanguage')}</h1>
        <div style={{ width: '100%', maxWidth: 360, display: 'grid', gap: 10 }}>
          {LANGS.map((l) => <Chip key={l.code} on={sel === l.code} onClick={() => { setSel(l.code); dispatch({ type: 'lang', lang: l.code }); }}>{l.label}</Chip>)}
        </div>
        <Button onClick={() => { dispatch({ type: 'lang', lang: sel }); nav('/login'); }}>{t('continue')}</Button>
      </div>
    </main>
  );
}

const AppleLogo = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#161616" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>
);
const GoogleLogo = () => (
  <span style={{ display: 'grid', placeItems: 'center', width: 26, height: 26, borderRadius: '50%', background: '#fff' }}><svg viewBox="0 0 18 18" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M17.64 9.2045c0-.6381-.0573-1.2518-.1636-1.8409H9v3.4814h4.8436c-.2086 1.125-.8427 2.0782-1.7959 2.7164v2.2581h2.9087c1.7018-1.5668 2.6836-3.874 2.6836-6.615z"/><path fill="#34A853" d="M9 18c2.43 0 4.4673-.806 5.9564-2.1805l-2.9087-2.2581c-.8059.54-1.8368.859-3.0477.859-2.3441 0-4.3282-1.5831-5.0359-3.7104H.9574v2.3318C2.4382 15.9832 5.4818 18 9 18z"/><path fill="#FBBC05" d="M3.9641 10.71c-.18-.54-.2823-1.1168-.2823-1.71s.1023-1.17.2823-1.71V4.9582H.9573A8.9965 8.9965 0 0 0 0 9c0 1.4523.3477 2.8268.9573 4.0418L3.9641 10.71z"/><path fill="#EA4335" d="M9 3.5795c1.3214 0 2.5077.4541 3.4405 1.346l2.5813-2.5814C13.4632.8918 11.426 0 9 0 5.4818 0 2.4382 2.0168.9573 4.9582L3.9641 7.29C4.6718 5.1627 6.6559 3.5795 9 3.5795z"/></svg></span>
);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function LoginPage() {
  const { s, dispatch, t, toast } = useApp(); const nav = useNavigate();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [email, setEmail] = useState(s.user?.email ?? ''); const [pass, setPass] = useState(''); const [show, setShow] = useState(false);
  const [tried, setTried] = useState(false);
  const emailErr = tried && !EMAIL.test(email) ? t('emailErr') : ''; const passErr = tried && pass.length < 6 ? t('passErr') : '';
  const enter = (e: string) => { dispatch({ type: 'user', user: { email: e } }); nav(s.user?.onboarded ? '/map' : '/onboarding', { replace: true }); };
  const submit = (ev: React.FormEvent) => { ev.preventDefault(); setTried(true); if (EMAIL.test(email) && pass.length >= 6) enter(email); };
  const social = () => { toast(t('demoSignIn')); enter('demo@meetmates.app'); };
  return (
    <main className="page">
      <div className="globe-bg"><GlobeHero /><div className="globe-fade" /></div>
      <div className="page__scroll page__scroll--nobar globe-front" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 8 }}>
        <div className="logo" style={{ textAlign: 'center', marginBottom: 4 }}>MeetMates</div>
        <p className="page-sub" style={{ textAlign: 'center' }}>{t('tagline')}</p>
        <form onSubmit={submit} noValidate style={{ maxWidth: 380, width: '100%', margin: '0 auto' }}>
          <Field error={emailErr} htmlFor="email"><input id="email" className={`input${emailErr ? ' input--error' : ''}`} type="email" autoComplete="email" placeholder={t('email')} value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <Field error={passErr} htmlFor="pass">
            <div style={{ position: 'relative' }}>
              <input id="pass" className={`input${passErr ? ' input--error' : ''}`} type={show ? 'text' : 'password'} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} placeholder={t('password')} value={pass} onChange={(e) => setPass(e.target.value)} />
              <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)} style={{ position: 'absolute', right: 14, top: 14, color: '#666', fontSize: 14 }}>{show ? '🙈' : '👁'}</button>
            </div>
          </Field>
          <div style={{ textAlign: 'right', marginBottom: 12 }}><button type="button" className="link" style={{ color: 'var(--text-secondary-on-dark)' }} onClick={() => EMAIL.test(email) ? toast(t('forgotSent', { email })) : setTried(true)}>{t('forgot')}</button></div>
          <Button type="submit" block>{mode === 'in' ? t('logIn') : t('signUp')}</Button>
        </form>
        <div style={{ textAlign: 'center', margin: '8px 0' }}><button type="button" className="link" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setTried(false); }}>{mode === 'in' ? t('signUp') : t('logIn')}</button></div>
        <div style={{ maxWidth: 380, width: '100%', margin: '0 auto', display: 'grid', gap: 10 }}>
          <Button block onClick={social}><AppleLogo />{t('signApple')}</Button>
          <Button block onClick={social}><GoogleLogo />{t('signGoogle')}</Button>
        </div>
        <div style={{ textAlign: 'center', marginTop: 12 }}><button type="button" className="link" style={{ color: 'var(--text-secondary-on-dark)' }} onClick={() => nav('/help')}>{t('support')}</button></div>
      </div>
    </main>
  );
}

const TOTAL = 7;
export function OnboardingPage() {
  const { s, dispatch, t } = useApp(); const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [age, setAge] = useState(s.user?.age ? String(s.user.age) : ''); const [name, setName] = useState(s.user?.name ?? '');
  const [photo, setPhoto] = useState<string | null>(s.user?.photo ?? null); const [handle, setHandle] = useState(s.user?.handle ?? '');
  const [role, setRole] = useState<'trav' | 'show' | 'both'>(s.user?.role ?? 'trav'); const [ints, setInts] = useState<InterestId[]>(s.user?.interests ?? []);
  const [bio, setBio] = useState(s.user?.bio ?? ''); const file = useRef<HTMLInputElement>(null);
  const ageN = Number(age); const ageBad = age !== '' && (!Number.isInteger(ageN) || ageN < 18 || ageN > 99);
  const handleOk = /^[a-z0-9._]{3,20}$/i.test(handle);
  const ok = [age !== '' && !ageBad, name.trim().length >= 2, true, handleOk, true, ints.length >= 1, true][step];
  const pick = (f?: File) => {
    if (!f) return; const r = new FileReader();
    r.onload = () => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); const z = Math.min(1, 320 / Math.max(img.width, img.height)); c.width = img.width * z; c.height = img.height * z; c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height); setPhoto(c.toDataURL('image/jpeg', 0.8)); }; img.src = String(r.result); };
    r.readAsDataURL(f);
  };
  const next = () => {
    if (step < TOTAL - 1) return setStep(step + 1);
    dispatch({ type: 'user', user: { age: ageN, name: name.trim(), photo, handle, role, interests: ints, bio: bio.trim(), onboarded: true } });
    dispatch({ type: 'mode', mode: role === 'show' ? 'showing' : 'traveling' }); nav('/map', { replace: true });
  };
  const toggleInt = (id: InterestId) => setInts((x) => x.includes(id) ? x.filter((i) => i !== id) : x.length < 5 ? [...x, id] : x);
  return (
    <main className="page">
      <div className="topbar"><button type="button" className="icon-btn" aria-label={t('back')} onClick={() => (step === 0 ? nav('/login') : setStep(step - 1))}>{Icon.back}</button><h1 className="topbar__title">{t('createProfile')}</h1><span style={{ width: 44 }} /></div>
      <div className="page__scroll page__scroll--nobar" style={{ paddingTop: 8 }}>
        <div className="steps" aria-label={t('step', { n: step + 1, total: TOTAL })}>{Array.from({ length: TOTAL }, (_, i) => <i key={i} className={i <= step ? 'on' : ''} />)}</div>
        {step === 0 && <><h2 className="page-title">{t('ageQ')}</h2><Field error={ageBad ? t('ageErr') : ''}><input className={`input${ageBad ? ' input--error' : ''}`} inputMode="numeric" placeholder={t('agePh')} value={age} onChange={(e) => setAge(e.target.value.replace(/\D/g, '').slice(0, 2))} autoFocus /></Field></>}
        {step === 1 && <><h2 className="page-title">{t('nameQ')}</h2><Field><input className="input" placeholder={t('namePh')} value={name} maxLength={30} onChange={(e) => setName(e.target.value)} autoFocus /></Field></>}
        {step === 2 && <><h2 className="page-title">{t('photoQ')}</h2>
          <div style={{ display: 'grid', placeItems: 'center', gap: 14, margin: '12px 0' }}><Avatar name={name || '?'} size={140} photo={photo} />
            <input ref={file} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
            <Button small onClick={() => file.current?.click()}>{t('photoPick')}</Button>
            {photo && <Button small variant="secondary" onClick={() => setPhoto(null)}>{t('photoRemove')}</Button>}
            <p className="page-sub">{t('photoHint')}</p></div></>}
        {step === 3 && <><h2 className="page-title">{t('handleQ')}</h2><Field error={handle && !handleOk ? t('handleErr') : ''}><input className="input" placeholder="@" value={handle} maxLength={20} onChange={(e) => setHandle(e.target.value.replace(/^@/, ''))} autoCapitalize="none" /></Field><p className="page-sub">{t('handleHint')}</p></>}
        {step === 4 && <><h2 className="page-title">{t('roleQ')}</h2><div style={{ display: 'grid', gap: 10 }}>
          {([['trav', 'roleTrav', 'roleTravD'], ['show', 'roleShow', 'roleShowD'], ['both', 'roleBoth', 'roleBothD']] as const).map(([id, a, b]) => (
            <button key={id} type="button" className={`list__row glass`} aria-pressed={role === id} onClick={() => setRole(id)} style={{ borderRadius: 24, flexDirection: 'column', alignItems: 'flex-start', border: role === id ? '2px solid var(--accent-lime)' : undefined }}><b>{t(a)}</b><small style={{ margin: 0 }}>{t(b)}</small></button>))}</div></>}
        {step === 5 && <><h2 className="page-title">{t('interestsQ')}</h2><p className="page-sub">{t('interestsHint')}</p><div className="chips">{INTERESTS.map((i) => <Chip key={i.id} on={ints.includes(i.id)} onClick={() => toggleInt(i.id)}>{t(i.key)}</Chip>)}</div></>}
        {step === 6 && <><h2 className="page-title">{t('descQ')}</h2><Field><textarea className="input input--area" placeholder={t('descPh')} maxLength={280} value={bio} onChange={(e) => setBio(e.target.value)} /></Field></>}
      </div>
      <div className="footer-actions"><Button block disabled={!ok} onClick={next}>{step === TOTAL - 1 ? t('finish') : t('continue')}</Button></div>
    </main>
  );
}
