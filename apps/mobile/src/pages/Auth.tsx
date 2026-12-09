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
          <Button block onClick={social}> {t('signApple')}</Button>
          <Button block onClick={social}>G {t('signGoogle')}</Button>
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
