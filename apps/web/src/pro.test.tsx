import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, cleanup, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

vi.mock('./components/MapView', () => ({ MapView: () => <div /> }));

beforeEach(() => {
  cleanup(); localStorage.clear(); window.location.hash = '';
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as never;
});

const go = async (hash: string) => { await act(async () => { window.location.hash = hash; window.dispatchEvent(new PopStateEvent('popstate')); }); };

async function signIn(u: ReturnType<typeof userEvent.setup>) {
  render(<App />);
  await u.click(screen.getByRole('button', { name: 'English' })); await u.click(screen.getByRole('button', { name: 'Continue' }));
  await u.type(screen.getByPlaceholderText('Email'), 'a@b.co'); await u.type(screen.getByPlaceholderText('Password'), 'secret1');
  await u.click(screen.getByRole('button', { name: 'Log in' }));
  await u.type(screen.getByPlaceholderText('Age'), '22'); await u.click(screen.getByRole('button', { name: 'Continue' }));
  await u.type(screen.getByPlaceholderText('Name'), 'Maria'); await u.click(screen.getByRole('button', { name: 'Continue' }));
  await u.click(screen.getByRole('button', { name: 'Continue' }));
  await u.type(screen.getByPlaceholderText('@'), 'maria_k'); await u.click(screen.getByRole('button', { name: 'Continue' }));
  await u.click(screen.getByRole('button', { name: 'Continue' }));
  await u.click(screen.getByRole('button', { name: /Coffee/ })); await u.click(screen.getByRole('button', { name: 'Continue' }));
  await u.click(screen.getByRole('button', { name: 'Finish' }));
  await screen.findByRole('button', { name: 'Filters' });
}

async function bookOnce(u: ReturnType<typeof userEvent.setup>) {
  await go('#/book/kiryukha');
  await u.click(await screen.findByRole('button', { name: 'Send request' }));
}

describe('MeetMates Pro', () => {
  it('Free plan sends 3 requests, then the paywall opens; a declined card fails, the demo card unlocks Pro and returns to the booking', async () => {
    const u = userEvent.setup(); await signIn(u);
    await go('#/book/kiryukha');
    expect(await screen.findByText('Free plan: 3 of 3 requests left this month')).toBeTruthy();
    await u.click(screen.getByRole('button', { name: 'Send request' })); await screen.findByPlaceholderText('Message...');
    await bookOnce(u); await bookOnce(u);
    await go('#/book/kiryukha');
    expect(await screen.findByText('You have used all 3 free requests this month', { selector: 'span' })).toBeTruthy();
    await u.click(screen.getByRole('button', { name: 'Send request' }));
    expect(await screen.findByRole('heading', { name: 'MeetMates Pro' })).toBeTruthy();
    expect(screen.getByText(/used all 3 free requests/, { selector: 'b' })).toBeTruthy();

    await u.click(screen.getByRole('button', { name: 'Get Pro for $12 a month' }));
    expect((await screen.findAllByText('$12.00', { selector: 'b' })).length).toBe(2);
    // validation
    await u.click(screen.getByRole('button', { name: 'Pay $12.00' }));
    expect(screen.getByText('Enter a valid card number')).toBeTruthy(); expect(screen.getByText('Enter the name on the card')).toBeTruthy();
    // declined test card
    await u.type(screen.getByLabelText('Name on card'), 'Maria K'); await u.type(screen.getByLabelText('Card number'), '4000000000000002');
    await u.type(screen.getByLabelText('Expiry (MM/YY)'), '1230'); await u.type(screen.getByLabelText('CVC'), '123');
    await u.click(screen.getByRole('button', { name: 'Pay $12.00' }));
    expect((await screen.findByRole('alert', {}, { timeout: 3000 })).textContent).toMatch(/declined/);
    // demo card succeeds
    await u.click(screen.getByRole('button', { name: 'Use demo card' }));
    await u.click(screen.getByRole('button', { name: 'Pay $12.00' }));
    expect(await screen.findByRole('heading', { name: 'Welcome to Pro' }, { timeout: 3000 })).toBeTruthy();
    expect(screen.getByText('Receipt sent to a@b.co')).toBeTruthy();
    await u.click(screen.getByRole('button', { name: 'Start exploring' }));
    // back on the booking screen, no quota hint, sending works
    expect(await screen.findByRole('button', { name: 'Send request' })).toBeTruthy();
    expect(screen.queryByText(/requests left this month/)).toBeNull();
    await u.click(screen.getByRole('button', { name: 'Send request' })); await screen.findByPlaceholderText('Message...');
    expect(JSON.parse(localStorage.getItem('meetmates.v1')!).sub).toMatchObject({ plan: 'pro', card: { brand: 'Visa', last4: '4242' } });
  });

  it('interest and age filters are locked on Free and open on Pro', async () => {
    const u = userEvent.setup(); await signIn(u);
    await u.click(screen.getByRole('button', { name: 'Filters' }));
    await u.click(await screen.findByRole('button', { name: /Coffee/ }));
    expect(await screen.findByRole('heading', { name: 'MeetMates Pro' })).toBeTruthy();
    expect(screen.getByText('Interest and age filters are part of Pro', { selector: 'b' })).toBeTruthy();
    await go('#/checkout'); await u.click(await screen.findByRole('button', { name: 'Use demo card' }));
    await u.click(screen.getByRole('button', { name: 'Pay $12.00' }));
    await screen.findByRole('heading', { name: 'Welcome to Pro' }, { timeout: 3000 });
    await go('#/filters');
    await u.click(await screen.findByRole('button', { name: /Coffee/ }));
    expect(screen.getByRole('button', { name: /Coffee/ }).getAttribute('aria-pressed')).toBe('true');
  });

  it('manage subscription: cancel keeps Pro until the end date, resume and switch back to Free', async () => {
    const u = userEvent.setup(); await signIn(u);
    await go('#/checkout'); await u.click(await screen.findByRole('button', { name: 'Apple Pay' })); await u.click(screen.getByRole('button', { name: 'Pay with Apple Pay' }));
    await screen.findByRole('heading', { name: 'Welcome to Pro' }, { timeout: 3000 });
    await u.click(screen.getByRole('button', { name: 'View subscription' }));
    expect(await screen.findByText(/^Renews on /)).toBeTruthy(); expect(screen.getByText('Apple Pay')).toBeTruthy();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    await u.click(screen.getByRole('button', { name: 'Cancel subscription' }));
    expect(await screen.findByText(/^Pro ends on /)).toBeTruthy();
    await u.click(screen.getByRole('button', { name: 'Resume subscription' }));
    expect(await screen.findByText(/^Renews on /)).toBeTruthy();
    await u.click(screen.getByRole('button', { name: 'Switch back to Free' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Upgrade to Pro' })).toBeTruthy());
  });
});
