import { describe, expect, it } from 'vitest';
import { FREE_SUB, PRO_PRICE, addMonth, expiryOk, formatCardNumber, formatExpiry, luhn, normalizeSub, requestsLeft } from '@meetmates/core';

describe('subscription helpers', () => {
  it('validates card numbers and expiry dates', () => {
    expect(luhn('4242 4242 4242 4242')).toBe(true); expect(luhn('4242 4242 4242 4241')).toBe(false); expect(luhn('123')).toBe(false);
    expect(formatCardNumber('4242424242424242999')).toBe('4242 4242 4242 4242'); expect(formatExpiry('1230')).toBe('12/30');
    const now = new Date(2026, 11, 17);
    expect(expiryOk('12/26', now)).toBe(true); expect(expiryOk('11/26', now)).toBe(false); expect(expiryOk('13/30', now)).toBe(false); expect(expiryOk('1/30', now)).toBe(false);
  });
  it('counts the Free quota per month and gives Pro no limit', () => {
    const now = new Date(2026, 11, 17);
    const free = { sub: { ...FREE_SUB(now), usage: { month: '2026-12', requests: 3 } } };
    expect(requestsLeft(free, now)).toBe(0);
    expect(requestsLeft(free, new Date(2027, 0, 2))).toBe(3);
    expect(requestsLeft({ sub: { ...free.sub, plan: 'pro' } }, now)).toBe(Infinity);
  });
  it('renews an active plan and ends a cancelled one', () => {
    const t0 = new Date(2026, 0, 31, 12).getTime();
    expect(new Date(addMonth(t0)).getMonth()).toBe(1); expect(new Date(addMonth(t0)).getDate()).toBe(28);
    const pro = { plan: 'pro' as const, status: 'active' as const, since: t0, renewsAt: addMonth(t0), invoices: [{ id: 'a', ts: t0, amount: PRO_PRICE }] };
    const later = new Date(2026, 3, 15).getTime();
    const renewed = normalizeSub(pro, later);
    expect(renewed.plan).toBe('pro'); expect(renewed.renewsAt! > later).toBe(true); expect(renewed.invoices.length).toBeGreaterThan(1);
    expect(normalizeSub({ ...pro, status: 'canceling' }, later).plan).toBe('free');
    expect(normalizeSub({ plan: 'pro', status: 'active', invoices: [] }, later).plan).toBe('free');
  });
});
