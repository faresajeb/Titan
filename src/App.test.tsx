import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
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
vi.mock('./components/Sidebar', () => ({ default: () => <div>Sidebar</div> }));
vi.mock('./components/AuthGate', () => ({ default: () => <div>AUTH_GATE</div> }));
vi.mock('./components/Dashboard', () => ({ default: () => <div>DASHBOARD</div> }));
vi.mock('./components/WorkoutGenerator', () => ({ default: () => <div>GENERATOR</div> }));
vi.mock('./components/Workouts', () => ({ default: () => <div>WORKOUTS</div> }));
vi.mock('./components/Nutrition', () => ({ default: () => <div>NUTRITION</div> }));
vi.mock('./components/Coach', () => ({ default: () => <div>COACH</div> }));
vi.mock('./components/Profile', () => ({ default: () => <div>PROFILE</div> }));
vi.mock('./components/Settings', () => ({ default: () => <div>SETTINGS</div> }));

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
});
