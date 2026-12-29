import { act, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  listener: null,
  getSession: vi.fn(),
  select: vi.fn(),
  track: vi.fn(),
}));

vi.mock('@/services/supabase', () => ({
  auth: {
    getSession: mocks.getSession,
    onAuthStateChange: (callback) => {
      mocks.listener = callback;
      return { data: { subscription: { unsubscribe: vi.fn() } } };
    },
  },
  db: { select: mocks.select },
}));

vi.mock('@/lib/analytics', () => ({
  identify: vi.fn(),
  clearUserId: vi.fn(),
  track: mocks.track,
  EVENTS: { LOGIN: 'login', LOGOUT: 'logout' },
}));

import { AuthProvider, useAuth } from '../AuthContext';

const session = { user: { id: 'user-1', email: 'test@example.com' } };
const found = { data: [{ id: 'user-1', name: 'Sam', onboarding_completed: true }], error: null };

function Probe() {
  const { loading, profile, profileStatus } = useAuth();
  return <p>{loading ? 'loading' : `${profile?.name ?? 'none'} ${profileStatus}`}</p>;
}

const renderProbe = () => render(
  <QueryClientProvider client={new QueryClient()}>
    <AuthProvider><Probe /></AuthProvider>
  </QueryClientProvider>
);

describe('AuthProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.getSession.mockResolvedValue({ session, error: null });
    mocks.select.mockResolvedValue(found);
  });

  it('keeps the profile and asks for nothing when someone comes back to the app', async () => {
    renderProbe();
    await screen.findByText('Sam ready');
    mocks.select.mockClear();
    mocks.select.mockResolvedValue({ data: null, error: 'timed out' });

    let returned;
    await act(async () => { returned = mocks.listener('SIGNED_IN', session); });

    expect(returned).toBeUndefined();
    expect(mocks.select).not.toHaveBeenCalled();
    expect(mocks.track).not.toHaveBeenCalled();
    expect(screen.getByText('Sam ready')).toBeInTheDocument();
  });

  it('never queries inside the auth callback, and says pending until the profile arrives', async () => {
    mocks.getSession.mockResolvedValue({ session: null, error: null });
    renderProbe();
    await screen.findByText('none pending');

    act(() => {
      mocks.listener('SIGNED_IN', session);
      expect(mocks.select).not.toHaveBeenCalled();
    });
    expect(screen.getByText('none pending')).toBeInTheDocument();

    await screen.findByText('Sam ready');
    expect(mocks.track).toHaveBeenCalledTimes(1);
  });

  it('tells a failed lookup apart from having no profile yet', async () => {
    mocks.select.mockResolvedValue({ data: null, error: 'timed out' });
    const first = renderProbe();
    await screen.findByText('none failed');
    first.unmount();

    mocks.select.mockResolvedValue({ data: [], error: null });
    renderProbe();
    await waitFor(() => expect(screen.getByText('none ready')).toBeInTheDocument());
  });
});
