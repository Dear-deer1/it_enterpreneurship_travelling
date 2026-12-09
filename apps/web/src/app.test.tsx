import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within, waitFor, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

vi.mock('./components/MapView', () => ({ MapView: ({ people, onSelect }: { people: { id: string; name: string }[]; onSelect: (id: string) => void }) => <div>{people.map((p) => <button key={p.id} onClick={() => onSelect(p.id)}>pin-{p.id}</button>)}</div> }));

beforeEach(() => {
  cleanup(); localStorage.clear(); window.location.hash = '';
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as never;
});

async function signIn(u: ReturnType<typeof userEvent.setup>) {
  render(<App />);
  await u.click(screen.getByRole('button', { name: 'English' })); await u.click(screen.getByRole('button', { name: 'Continue' }));
  await u.type(screen.getByPlaceholderText('Email'), 'a@b.co'); await u.type(screen.getByPlaceholderText('Password'), 'secret1');
  await u.click(screen.getByRole('button', { name: 'Log in' }));
  await u.type(screen.getByPlaceholderText('Age'), '22'); await u.click(screen.getByRole('button', { name: 'Continue' }));
  await u.type(screen.getByPlaceholderText('Name'), 'Maria'); await u.click(screen.getByRole('button', { name: 'Continue' }));
  await u.click(screen.getByRole('button', { name: 'Continue' })); // photo is optional
  await u.type(screen.getByPlaceholderText('@'), 'maria_k'); await u.click(screen.getByRole('button', { name: 'Continue' }));
  await u.click(screen.getByRole('button', { name: 'Continue' })); // role
  await u.click(screen.getByRole('button', { name: 'Coffee' })); await u.click(screen.getByRole('button', { name: 'Continue' }));
  await u.click(screen.getByRole('button', { name: 'Finish' }));
}

describe('MeetMates frontend', () => {
  it('validates login and blocks under-18 onboarding', async () => {
    const u = userEvent.setup(); render(<App />);
    await u.click(screen.getByRole('button', { name: 'Continue' }));
    await u.click(screen.getByRole('button', { name: 'Log in' }));
    expect(screen.getByText('Enter a valid email')).toBeTruthy();
    await u.type(screen.getByPlaceholderText('Email'), 'a@b.co'); await u.type(screen.getByPlaceholderText('Password'), 'secret1');
    await u.click(screen.getByRole('button', { name: 'Log in' }));
    await u.type(screen.getByPlaceholderText('Age'), '17');
    expect(screen.getByRole('alert').textContent).toMatch(/18/);
    expect((screen.getByRole('button', { name: 'Continue' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('completes onboarding and reaches the map with working filters', async () => {
    const u = userEvent.setup(); await signIn(u);
    expect(await screen.findByRole('button', { name: 'pin-kiryukha' })).toBeTruthy();
    await u.click(screen.getByRole('button', { name: 'Showing' }));
    expect(screen.getByRole('button', { name: 'pin-anika' })).toBeTruthy(); expect(screen.queryByRole('button', { name: 'pin-kiryukha' })).toBeNull();
  });

  it('accepting a request opens its own chat with a meeting card, and Messages shows other chats', async () => {
    const u = userEvent.setup(); await signIn(u);
    await u.click(screen.getByRole('button', { name: 'Messages' })); await u.click(screen.getByRole('button', { name: /^Requests/ }));
    const cards = screen.getAllByRole('article'); expect(cards).toHaveLength(3);
    await u.click(within(cards[0]).getByRole('button', { name: 'Accept' }));
    expect(await screen.findByText('You accepted the request from Anika')).toBeTruthy(); expect(screen.getByText('You accepted the request from Anika')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Share location' })).toBeTruthy();
    await u.type(screen.getByPlaceholderText('Message...'), 'See you!'); await u.click(screen.getByRole('button', { name: 'Send' }));
    expect(screen.getByText('See you!')).toBeTruthy();
    await u.click(screen.getByRole('button', { name: 'Back' })); // back to requests
    expect(screen.getAllByRole('article').length).toBe(3);
    await u.click(screen.getByRole('button', { name: 'Back' }));
    await u.click(screen.getByRole('button', { name: /Mila/ }));
    expect(screen.getByText('Perfect, see you at 10!')).toBeTruthy(); expect(screen.queryByRole('button', { name: 'Share location' })).toBeNull();
  });

  it('declines a request, rates a finished meeting and switches language', async () => {
    const u = userEvent.setup(); await signIn(u);
    await u.click(screen.getByRole('button', { name: 'Messages' })); await u.click(screen.getByRole('button', { name: /^Requests/ }));
    await u.click(within(screen.getAllByRole('article')[0]).getByRole('button', { name: 'Decline' }));
    expect(screen.getAllByText('Declined').length).toBe(2);
    await u.click(screen.getByRole('button', { name: 'Back' })); await u.click(screen.getByRole('button', { name: 'My meetings' }));
    await u.click(screen.getByRole('button', { name: /^Back$|Previous month/ }));
    await u.click(screen.getByRole('button', { name: 'Next month' }));
    const today = new Date(); const y = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
    const label = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).format(y);
    await u.click(screen.getAllByRole('button', { name: label })[0]);
    await u.click(await screen.findByRole('button', { name: 'Rate meeting' }));
    await u.click(screen.getByRole('radio', { name: '5' })); await u.click(screen.getByRole('button', { name: 'Kind' }));
    await u.type(screen.getByPlaceholderText('Add a comment (optional)'), 'Great walk');
    expect(screen.getByText('10/300')).toBeTruthy();
    await u.click(screen.getByRole('button', { name: 'Submit' }));
    await waitFor(() => expect(screen.getByText('Rated 5/5')).toBeTruthy());
    expect(screen.getByText('Great walk')).toBeTruthy();
    await u.click(screen.getByRole('button', { name: 'Profile' })); await u.click(screen.getAllByRole('button', { name: 'Settings' })[0]);
    await u.click(screen.getByRole('button', { name: 'RU' }));
    expect(screen.getByText('Настройки')).toBeTruthy();
  });
});
