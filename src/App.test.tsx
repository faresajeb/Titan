import { describe, expect, it, vi, beforeEach } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';

vi.mock('./lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
      onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
    },
    from: vi.fn(() => ({ select: () => ({ eq: () => ({ order: () => Promise.resolve({ data: [] }) }) }) })),
  },
  getRememberSession: () => true,
  setRememberSession: vi.fn(),
}));

vi.mock('./lib/authService', () => ({ signOut: vi.fn() }));
vi.mock('./components/Sidebar', () => ({
  default: ({ onSelect }: { onSelect: (tab: string) => void }) => (
    <div>
      <button onClick={() => onSelect('dashboard')}>GO_DASHBOARD</button>
      <button onClick={() => onSelect('workout')}>GO_WORKOUT</button>
      <button onClick={() => onSelect('nutrition')}>GO_NUTRITION</button>
    </div>
  ),
}));
vi.mock('./components/AuthGate', () => ({
  default: ({ recovery }: { recovery?: boolean }) => <div>{recovery ? 'RECOVERY_GATE' : 'AUTH_GATE'}</div>,
}));
vi.mock('./components/Dashboard', () => ({ default: () => <div>DASHBOARD</div> }));
vi.mock('./components/WorkoutGenerator', () => ({ default: () => <div>GENERATOR</div> }));
vi.mock('./components/Workouts', () => ({ default: () => <div>WORKOUTS</div> }));
vi.mock('./components/Nutrition', () => ({ default: () => <div>NUTRITION</div> }));
vi.mock('./components/Coach', () => ({ default: () => <div>COACH</div> }));
vi.mock('./components/ProfileSettings', () => ({ default: () => <div>PROFILE_SETTINGS</div> }));

import { supabase } from './lib/supabase';

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.setItem('titanProfile', JSON.stringify({ name: 'Alex', isGuest: false }));
});

describe('App auth guard & safe redirects', () => {
  it('redirects an already-authenticated user away from /login without looping', async () => {
    window.history.replaceState(null, '', '/login?redirect=%2F%2Fevil.com');
    vi.mocked(supabase.auth.getSession).mockResolvedValueOnce({
      data: { session: { user: { id: 'u1' } } },
      error: null,
    } as never);

    render(<App />);

    await waitFor(() => {
      expect(window.location.pathname).toBe('/');
      expect(window.location.search).toBe('');
    });
    expect(screen.getByText('DASHBOARD')).toBeInTheDocument();
    expect(screen.queryByText('AUTH_GATE')).not.toBeInTheDocument();
    expect(supabase.auth.getSession).toHaveBeenCalledTimes(1);
  });

  it('honors an allowlisted relative redirect for a signed-in user', async () => {
    window.history.replaceState(null, '', '/login?redirect=%2Fnutrition');
    vi.mocked(supabase.auth.getSession).mockResolvedValueOnce({
      data: { session: { user: { id: 'u1' } } },
      error: null,
    } as never);

    render(<App />);

    await waitFor(() => expect(window.location.pathname).toBe('/nutrition'));
    expect(screen.getByText('NUTRITION')).toBeInTheDocument();
    expect(screen.queryByText('AUTH_GATE')).not.toBeInTheDocument();
  });

  it('allows switching tabs away from a nested URL', async () => {
    window.history.replaceState(null, '', '/workout');
    vi.mocked(supabase.auth.getSession).mockResolvedValueOnce({
      data: { session: null },
      error: null,
    } as never);

    render(<App />);
    expect(await screen.findByText('GENERATOR')).toBeInTheDocument();

    fireEvent.click(screen.getByText('GO_DASHBOARD'));
    expect(screen.getByText('DASHBOARD')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');

    fireEvent.click(screen.getByText('GO_NUTRITION'));
    expect(screen.getByText('NUTRITION')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/nutrition');

    fireEvent.click(screen.getByText('GO_WORKOUT'));
    expect(screen.getByText('GENERATOR')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/workout');
  });

  it('routes the legacy /profile URL to the merged Profile & Settings screen', async () => {
    window.history.replaceState(null, '', '/profile');
    vi.mocked(supabase.auth.getSession).mockResolvedValueOnce({
      data: { session: null },
      error: null,
    } as never);

    render(<App />);
    expect(await screen.findByText('PROFILE_SETTINGS')).toBeInTheDocument();
    await waitFor(() => expect(window.location.pathname).toBe('/settings'));
  });

  it('shows the password-reset form after a recovery callback', async () => {
    localStorage.removeItem('titanProfile');
    let onAuthEvent: ((event: string, session: unknown) => void) | undefined;
    vi.mocked(supabase.auth.getSession).mockResolvedValueOnce({
      data: { session: null },
      error: null,
    } as never);
    vi.mocked(supabase.auth.onAuthStateChange).mockImplementationOnce((callback) => {
      onAuthEvent = callback as typeof onAuthEvent;
      return { data: { subscription: { unsubscribe: vi.fn() } } } as never;
    });

    render(<App />);
    expect(await screen.findByText('AUTH_GATE')).toBeInTheDocument();

    act(() => {
      onAuthEvent?.('PASSWORD_RECOVERY', { user: { id: 'u1' } });
    });
    expect(await screen.findByText('RECOVERY_GATE')).toBeInTheDocument();
  });
});
