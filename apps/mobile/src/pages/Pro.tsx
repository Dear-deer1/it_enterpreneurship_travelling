import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  COMMISSION, addMonth, DECLINED_CARD, DEMO_CARD, FREE_REQUESTS_PER_MONTH, PRO_PRICE, cardBrand, digits, expiryOk, fmtLongDate, formatCardNumber, formatExpiry,
  luhn, money, nextMonthStart, requestsUsed, useApp, CobeBackground, type Card, type PayMethod,
} from '@meetmates/core';
import { Button, Field, Icon, Page, Segmented, TopBar } from '../components/ui';

/** Where the visitor came from and why the paywall opened. Passed through the router state. */
export type ProState = { from?: string; reason?: 'requests' | 'filters' };
const useProState = () => (useLocation().state ?? {}) as ProState;

const Included = ({ yes }: { yes: boolean }) => {
  const { t } = useApp();
  return <span className={`tick tick--${yes ? 'yes' : 'no'}`}>{yes ? Icon.check : Icon.close}<span className="sr-only">{yes ? t('included') : t('notIncluded')}</span></span>;
};

/** Paywall: what Pro gives, Free against Pro, and the way to checkout. */
export function ProPage() {
  const { t, pro, lang } = useApp(); const nav = useNavigate(); const st = useProState();
  useEffect(() => { if (pro) nav('/subscription', { replace: true }); }, [pro, nav]);
  if (pro) return null;
  const benefits = [['pb1t', 'pb1d'], ['pb2t', 'pb2d'], ['pb3t', 'pb3d'], ['pb4t', 'pb4d']] as const;
  return (
    <Page bar={false}>
      <TopBar title="" onBack={() => nav(st.from ?? '/profile')} />
      <div className="pro-hero">
        <div className="pro-globe" aria-hidden="true"><CobeBackground /></div>
        <span className="pro-hero__icon">{Icon.star}</span>
        <h1 className="pro-title">{t('proName')}</h1>
        <p className="page-sub">{t('proTagline')}</p>
      </div>
      {st.reason && (
        <div className="pro-banner" role="status">
          <span className="pro-banner__icon">{Icon.lock}</span>
          <span><b>{st.reason === 'requests' ? t('whyRequests', { n: FREE_REQUESTS_PER_MONTH }) : t('whyFilters')}</b>
            <small>{st.reason === 'requests' ? t('whyRequestsSub', { date: fmtLongDate(lang, nextMonthStart()) }) : t('whyFiltersSub')}</small></span>
        </div>)}
      <ul className="benefits">
        {benefits.map(([h, d]) => <li key={h}><span className="benefit__icon">{Icon.check}</span><span><b>{t(h)}</b><small>{t(d)}</small></span></li>)}
      </ul>
      <div className="compare" role="table" aria-label={t('proName')}>
        <div className="compare__row compare__row--head" role="row"><span role="columnheader">{t('cmpFeature')}</span><span role="columnheader">{t('planFree')}</span><span role="columnheader" className="is-pro">{t('planPro')}</span></div>
        <div className="compare__row" role="row"><span role="cell">{t('cmpRequests')}</span><span role="cell">{t('cmpThree')}</span><span role="cell" className="is-pro">{t('cmpUnlimited')}</span></div>
        <div className="compare__row" role="row"><span role="cell">{t('cmpFilters')}</span><span role="cell"><Included yes={false} /></span><span role="cell" className="is-pro"><Included yes /></span></div>
        <div className="compare__row" role="row"><span role="cell">{t('cmpCommission')}</span><span role="cell">{COMMISSION.free}%</span><span role="cell" className="is-pro">{COMMISSION.pro}%</span></div>
        <div className="compare__row" role="row"><span role="cell">{t('cmpBadge')}</span><span role="cell"><Included yes={false} /></span><span role="cell" className="is-pro"><Included yes /></span></div>
        <div className="compare__row" role="row"><span role="cell">{t('cmpPrice')}</span><span role="cell">$0</span><span role="cell" className="is-pro">${PRO_PRICE}</span></div>
      </div>
      <div className="footer-actions footer-actions--col footer-actions--sticky">
        <Button block onClick={() => nav('/checkout', { state: st })}>{t('getPro', { price: `$${PRO_PRICE}` })}</Button>
        <small className="pro-fine">{t('cancelAnytime')}</small>
        <Button block variant="ghost" onClick={() => nav(st.from ?? '/profile')}>{t('notNow')}</Button>
      </div>
    </Page>
  );
}

/** Demo checkout. Nothing is charged and only the card brand and last 4 digits are kept. */
export function CheckoutPage() {
  const { t, pro, lang, dispatch } = useApp(); const nav = useNavigate(); const st = useProState();
  const [method, setMethod] = useState<PayMethod>('card');
  const [f, setF] = useState({ name: '', number: '', expiry: '', cvc: '' });
  const [errs, setErrs] = useState<Partial<Record<keyof typeof f, string>>>({});
  const [busy, setBusy] = useState(false); const [declined, setDeclined] = useState(false);
  const timer = useRef<number>(); const paid = useRef(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => { if (pro && !paid.current) nav('/subscription', { replace: true }); }, [pro, nav]);
  
  const finish = (m: PayMethod, card?: Card) => {
    setBusy(true); setDeclined(false);
    timer.current = window.setTimeout(() => {
      if (m === 'card' && digits(f.number) === DECLINED_CARD) { setBusy(false); setDeclined(true); return; }
      paid.current = true; dispatch({ type: 'subscribe', method: m, card }); nav('/subscribed', { replace: true, state: st });
    }, 1400);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault(); if (busy) return;
    const next: typeof errs = {};
    if (f.name.trim().length < 2) next.name = t('errName');
    if (!luhn(f.number)) next.number = t('errCard');
    if (!expiryOk(f.expiry)) next.expiry = t('errExp');
    if (!/^\d{3}$/.test(f.cvc)) next.cvc = t('errCvc');
    setErrs(next); if (Object.keys(next).length) return;
    finish('card', { brand: cardBrand(f.number), last4: digits(f.number).slice(-4) });
  };
  const set = (k: keyof typeof f, v: string) => { setErrs((x) => ({ ...x, [k]: undefined })); setDeclined(false); setF((x) => ({ ...x, [k]: v })); };
  const fillDemo = () => { setErrs({}); setDeclined(false); setF({ ...DEMO_CARD }); };
  return (
    <Page bar={false}>
      <TopBar title={t('checkout')} onBack={() => nav('/pro', { state: st })} />
      <div className="order" aria-label={t('orderSummary')}>
        <div className="section-h" style={{ margin: '0 0 8px' }}>{t('orderSummary')}</div>
        <div className="order__row"><span>{t('orderItem')}</span><b>{money(PRO_PRICE)}</b></div>
        <div className="order__row order__row--total"><span>{t('orderTotal')}</span><b>{money(PRO_PRICE)}</b></div>
        <small>{t('orderRenews', { date: fmtLongDate(lang, addMonth(Date.now())) })}</small>
      </div>
      <div className="section-h">{t('payMethod')}</div>
      <Segmented value={method} onChange={(m) => { setMethod(m); setDeclined(false); }} options={[{ id: 'card', label: t('mCard') }, { id: 'apple', label: t('mApple') }, { id: 'google', label: t('mGoogle') }]} />
      {declined && <p className="pay-error" role="alert">{t('errDeclined')}</p>}
      {method === 'card' ? (
        <form onSubmit={submit} noValidate style={{ marginTop: 16 }}>
          <Field label={t('cardName')} error={errs.name} htmlFor="c-name"><input id="c-name" className={`input${errs.name ? ' input--error' : ''}`} autoComplete="off" value={f.name} maxLength={40} onChange={(e) => set('name', e.target.value)} /></Field>
          <Field label={t('cardNumber')} error={errs.number} htmlFor="c-num"><input id="c-num" className={`input${errs.number ? ' input--error' : ''}`} inputMode="numeric" autoComplete="off" placeholder="0000 0000 0000 0000" value={f.number} onChange={(e) => set('number', formatCardNumber(e.target.value))} /></Field>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label={t('cardExp')} error={errs.expiry} htmlFor="c-exp"><input id="c-exp" className={`input${errs.expiry ? ' input--error' : ''}`} inputMode="numeric" autoComplete="off" placeholder="MM/YY" value={f.expiry} onChange={(e) => set('expiry', formatExpiry(e.target.value))} /></Field>
            <Field label={t('cardCvc')} error={errs.cvc} htmlFor="c-cvc"><input id="c-cvc" className={`input${errs.cvc ? ' input--error' : ''}`} inputMode="numeric" autoComplete="off" placeholder="123" maxLength={3} value={f.cvc} onChange={(e) => set('cvc', digits(e.target.value))} /></Field>
          </div>
          <button type="button" className="link" onClick={fillDemo}>{t('useDemoCard')}</button>
          <div className="footer-actions footer-actions--col" style={{ paddingInline: 0 }}>
            <Button block type="submit" disabled={busy}>{busy ? t('processing') : t('payNow', { price: money(PRO_PRICE) })}</Button>
          </div>
        </form>
      ) : (
        <div className="footer-actions footer-actions--col" style={{ paddingInline: 0, marginTop: 16 }}>
          <Button block className={`btn--${method}`} disabled={busy} onClick={() => finish(method)}>{busy ? t('processing') : method === 'apple' ? t('payApple') : t('payGoogle')}</Button>
        </div>
      )}
      <p className="pro-fine pro-fine--note">{t('demoPayNote')}</p>
    </Page>
  );
}

/** Shown right after a successful payment. */
export function SubscribedPage() {
  const { t, pro, s, lang } = useApp(); const nav = useNavigate(); const st = useProState();
  useEffect(() => { if (!pro) nav('/pro', { replace: true }); }, [pro, nav]);
  if (!pro) return null;
  const inv = s.sub.invoices[0];
  return (
    <Page bar={false}>
      <div className="pro-hero pro-hero--done">
        <span className="pro-hero__icon pro-hero__icon--ok">{Icon.check}</span>
        <h1 className="pro-title">{t('welcomePro')}</h1>
        <p className="page-sub">{t('welcomeSub', { price: money(inv?.amount ?? PRO_PRICE) })}</p>
        {s.user?.email && <p className="pro-fine">{t('receiptSent', { email: s.user.email })}</p>}
        {s.sub.renewsAt && <p className="pro-fine">{t('renewsOn', { date: fmtLongDate(lang, s.sub.renewsAt) })}</p>}
      </div>
      <ul className="benefits">{(['pb1t', 'pb2t', 'pb3t', 'pb4t'] as const).map((k) => <li key={k}><span className="benefit__icon">{Icon.check}</span><span><b>{t(k)}</b></span></li>)}</ul>
      <div className="footer-actions footer-actions--col">
        <Button block onClick={() => nav(st.reason && st.from ? st.from : '/map', { replace: true })}>{t('startExploring')}</Button>
        <Button block variant="ghost" onClick={() => nav('/subscription', { replace: true })}>{t('viewSub')}</Button>
      </div>
    </Page>
  );
}

/** Manage the plan: status, usage, payment method, receipts, cancel or resume, demo controls. */
export function SubscriptionPage() {
  const { s, t, pro, lang, dispatch, toast } = useApp(); const nav = useNavigate(); const sub = s.sub;
  const used = requestsUsed(s); const left = Math.max(0, FREE_REQUESTS_PER_MONTH - used);
  const ending = pro && sub.status === 'canceling';
  const method = sub.method === 'apple' ? t('mApple') : sub.method === 'google' ? t('mGoogle') : sub.card ? t('cardEnding', { brand: sub.card.brand, last4: sub.card.last4 }) : '';
  const cancel = () => {
    if (!sub.renewsAt || !window.confirm(t('cancelSubConfirm', { date: fmtLongDate(lang, sub.renewsAt) }))) return;
    dispatch({ type: 'sub-cancel' }); toast(t('subCancelled', { date: fmtLongDate(lang, sub.renewsAt) }));
  };
  return (
    <Page>
      <TopBar title={t('subTitle')} onBack={() => nav('/profile')} />
      <section className={`plan-card${pro ? ' plan-card--pro' : ''}`} aria-label={t('curPlan')}>
        <small>{t('curPlan')}</small>
        <div className="plan-card__name"><b>{pro ? t('proName') : t('planFree')}</b>{pro && <span className="pro-badge">{t('proBadge')}</span>}</div>
        {pro && sub.renewsAt && <p>{ending ? t('endsOn', { date: fmtLongDate(lang, sub.renewsAt) }) : t('renewsOn', { date: fmtLongDate(lang, sub.renewsAt) })}</p>}
        <p className="plan-card__line">{t('cmpCommission')}: {pro ? COMMISSION.pro : COMMISSION.free}%</p>
        {pro ? <p className="plan-card__line">{t('proUnlimited')}</p> : (
          <>
            <p className="plan-card__line">{t('usageLeft')}: {t('usageOf', { n: used, max: FREE_REQUESTS_PER_MONTH })}</p>
            <div className="meter" role="progressbar" aria-label={t('usageLeft')} aria-valuemin={0} aria-valuemax={FREE_REQUESTS_PER_MONTH} aria-valuenow={Math.min(used, FREE_REQUESTS_PER_MONTH)}><i style={{ width: `${Math.min(100, (used / FREE_REQUESTS_PER_MONTH) * 100)}%` }} /></div>
            <small>{left === 0 ? t('whyRequests', { n: FREE_REQUESTS_PER_MONTH }) : t('requestsLeftHint', { n: left, max: FREE_REQUESTS_PER_MONTH })}</small>
          </>)}
      </section>
      {!pro && <Button block onClick={() => nav('/pro', { state: { from: '/subscription' } })} style={{ marginTop: 14 }}>{t('upgrade')}</Button>}
      {pro && method && <div className="list" style={{ marginTop: 16 }}><div className="list__row"><span>{t('payMethod')}</span><small>{method}</small></div></div>}
      <div className="section-h">{t('billing')}</div>
      {sub.invoices.length === 0 ? <p className="empty">{t('noBilling')}</p> : (
        <div className="list">{sub.invoices.map((i) => <div key={i.id} className="list__row"><span>{t('receipt')}<small style={{ display: 'block', margin: 0 }}>{fmtLongDate(lang, i.ts)}</small></span><b>{money(i.amount)}</b></div>)}</div>)}
      {pro && <div style={{ display: 'grid', gap: 10, marginTop: 20 }}>
        {ending ? <Button block onClick={() => { dispatch({ type: 'sub-resume' }); toast(t('subResumed')); }}>{t('resumeSub')}</Button>
          : <Button block variant="secondary" onClick={cancel}>{t('cancelSub')}</Button>}
      </div>}
      <div className="section-h">{t('demoControls')}</div>
      <p className="page-sub" style={{ marginBottom: 10 }}>{t('demoNote')}</p>
      <div style={{ display: 'grid', gap: 10 }}>
        {pro && <Button block variant="ghost" onClick={() => { dispatch({ type: 'sub-reset' }); toast(t('planFree')); }}>{t('demoToFree')}</Button>}
        <Button block variant="ghost" onClick={() => { dispatch({ type: 'usage-reset' }); toast(t('done')); }}>{t('demoResetUsage')}</Button>
      </div>
    </Page>
  );
}
