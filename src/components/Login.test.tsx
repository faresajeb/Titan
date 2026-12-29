import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Login from './Login';
import { getTranslation } from '../lib/i18n';

vi.mock('../lib/authService', () => ({
  signInWithPassword: vi.fn(),
  signUpWithPassword: vi.fn(),
  requestPasswordReset: vi.fn(),
  resendVerification: vi.fn(),
  updatePassword: vi.fn(),
  signInWithOAuth: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock('../lib/supabase', () => ({
  getRememberSession: () => true,
  supabase: {},
}));

import * as authService from '../lib/authService';

const t = getTranslation('en');
const onAuthenticated = vi.fn();
const onComplete = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
});

function renderLogin() {
  return render(<Login t={t} onAuthenticated={onAuthenticated} onComplete={onComplete} />);
}

describe('Login form semantics & autofill', () => {
  it('uses a real form with labelled inputs, proper autocomplete, and accessible password toggle', async () => {
    const user = userEvent.setup();
    renderLogin();

    const email = screen.getByLabelText(t.auth.email);
    const password = screen.getByLabelText(t.auth.password);
    expect(email.closest('form')).toBeInTheDocument();
    expect(email).toHaveAttribute('type', 'email');
    expect(email).toHaveAttribute('autoComplete', 'email');
    expect(password).toHaveAttribute('type', 'password');
    expect(password).toHaveAttribute('autoComplete', 'current-password');

    const toggle = screen.getByRole('button', { name: t.auth.showPassword });
    expect(toggle).toHaveAttribute('type', 'button');
    expect(toggle).toHaveAttribute('aria-pressed', 'false');

    await user.click(toggle);
    expect(password).toHaveAttribute('type', 'text');
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: t.auth.hidePassword })).toBeInTheDocument();
    expect(onAuthenticated).not.toHaveBeenCalled();
  });

  it('offers only Google and Apple OAuth options', () => {
    renderLogin();
    expect(screen.getByRole('button', { name: t.auth.continueGoogle })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: t.auth.continueApple })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /facebook/i })).not.toBeInTheDocument();
  });

  it('uses new-password autocomplete on sign-up', async () => {
    const user = userEvent.setup();
    renderLogin();
    await user.click(screen.getByRole('button', { name: t.auth.haveAccount }));
    expect(screen.getByLabelText(t.auth.password)).toHaveAttribute('autoComplete', 'new-password');
    expect(screen.getByLabelText(t.auth.confirmPassword)).toHaveAttribute('autoComplete', 'new-password');
  });
});

describe('Login validation & feedback', () => {
  it('shows inline errors for empty and malformed input without calling the backend', async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.click(screen.getByRole('button', { name: t.auth.signIn }));
    expect(screen.getByText(t.auth.emailRequired)).toBeInTheDocument();
    expect(screen.getByText(t.auth.passwordRequired)).toBeInTheDocument();
    expect(authService.signInWithPassword).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(t.auth.email), 'not-an-email');
    await user.type(screen.getByLabelText(t.auth.password), 'secret123');
    await user.keyboard('{Enter}');
    expect(screen.getByText(t.auth.emailInvalid)).toBeInTheDocument();
    expect(authService.signInWithPassword).not.toHaveBeenCalled();
  });

  it('signs in with trimmed/lowercased email, preserves email on failure, and clears password', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.signInWithPassword).mockResolvedValueOnce({
      ok: false,
      error: { kind: 'invalid_credentials' },
    });
    renderLogin();

    await user.type(screen.getByLabelText(t.auth.email), '  ALEX@Example.COM  ');
    await user.type(screen.getByLabelText(t.auth.password), 'wrong-password');
    await user.keyboard('{Enter}');

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(t.auth.errorInvalidCredentials);
    });
    expect(authService.signInWithPassword).toHaveBeenCalledWith('alex@example.com', 'wrong-password', true);
    expect(screen.getByLabelText(t.auth.email)).toHaveValue('alex@example.com');
    expect(screen.getByLabelText(t.auth.password)).toHaveValue('');
    expect(onAuthenticated).not.toHaveBeenCalled();
  });

  it('handles valid login and calls onAuthenticated', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.signInWithPassword).mockResolvedValueOnce({
      ok: true,
      data: { userId: 'u1', emailVerified: true },
    });
    renderLogin();

    await user.type(screen.getByLabelText(t.auth.email), 'athlete@example.com');
    await user.type(screen.getByLabelText(t.auth.password), 'correct-horse');
    await user.click(screen.getByRole('button', { name: t.auth.signIn }));

    await waitFor(() => expect(onAuthenticated).toHaveBeenCalledTimes(1));
    expect(screen.getByLabelText(t.auth.password)).toHaveValue('');
  });

  it('guides unverified accounts to the resend-verification state', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.signInWithPassword).mockResolvedValueOnce({
      ok: false,
      error: { kind: 'unverified_email' },
    });
    renderLogin();

    await user.type(screen.getByLabelText(t.auth.email), 'new@example.com');
    await user.type(screen.getByLabelText(t.auth.password), 'secret123');
    await user.click(screen.getByRole('button', { name: t.auth.signIn }));

    expect(await screen.findByRole('button', { name: t.auth.resendVerification })).toBeInTheDocument();
    expect(onAuthenticated).not.toHaveBeenCalled();
  });

  it('shows cooldown feedback on 429 and disables submit', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.signInWithPassword).mockResolvedValueOnce({
      ok: false,
      error: { kind: 'rate_limited', retryAfter: 30 },
    });
    renderLogin();

    await user.type(screen.getByLabelText(t.auth.email), 'athlete@example.com');
    await user.type(screen.getByLabelText(t.auth.password), 'secret123');
    await user.click(screen.getByRole('button', { name: t.auth.signIn }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('30 seconds');
    });
    expect(screen.getByRole('button', { name: t.auth.signIn })).toBeDisabled();
    expect(authService.signInWithPassword).toHaveBeenCalledTimes(1);
  });
});

describe('Loading & double-submit prevention', () => {
  it('disables submit while in flight and ignores a second submission', async () => {
    const user = userEvent.setup();
    type Success = { ok: true; data: { userId: string; emailVerified: boolean } };
    let resolve!: (value: Success) => void;
    const pending = new Promise<Success>((r) => {
      resolve = r;
    });
    vi.mocked(authService.signInWithPassword).mockReturnValueOnce(pending as never);
    renderLogin();

    await user.type(screen.getByLabelText(t.auth.email), 'athlete@example.com');
    await user.type(screen.getByLabelText(t.auth.password), 'secret123');
    await user.click(screen.getByRole('button', { name: t.auth.signIn }));

    const submit = screen.getByRole('button', { name: t.auth.signingIn });
    expect(submit).toBeDisabled();
    await user.click(submit);
    await user.keyboard('{Enter}');
    expect(authService.signInWithPassword).toHaveBeenCalledTimes(1);

    resolve({ ok: true, data: { userId: 'u1', emailVerified: true } });
    await waitFor(() => expect(onAuthenticated).toHaveBeenCalledTimes(1));
  });
});

describe('Forgot password & OAuth', () => {
  it('triggers forgot-password and shows generic confirmation without enumeration', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.requestPasswordReset).mockResolvedValue({ ok: false, error: { kind: 'invalid_credentials' } });
    renderLogin();

    await user.click(screen.getByRole('button', { name: t.auth.forgotPassword }));
    await user.type(screen.getByLabelText(t.auth.email), 'unknown@example.com');
    await user.click(screen.getByRole('button', { name: t.auth.sendResetLink }));

    await waitFor(() => expect(screen.getByText(t.auth.forgotSuccess)).toBeInTheDocument());
    expect(authService.requestPasswordReset).toHaveBeenCalledWith('unknown@example.com');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows a calm message when OAuth is cancelled', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.signInWithOAuth).mockResolvedValueOnce({
      ok: false,
      error: { kind: 'oauth_cancelled' },
    });
    renderLogin();

    await user.click(screen.getByRole('button', { name: t.auth.continueGoogle }));
    await waitFor(() => expect(screen.getByText(t.auth.errorCancelled)).toBeInTheDocument());
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('starts Apple OAuth through the SDK', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.signInWithOAuth).mockResolvedValueOnce({ ok: true, data: true });
    renderLogin();

    await user.click(screen.getByRole('button', { name: t.auth.continueApple }));
    expect(authService.signInWithOAuth).toHaveBeenCalledWith('apple');
  });

  it('shows the new-password form on recovery and re-enables submit after saving', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.updatePassword).mockResolvedValueOnce({ ok: true, data: true });
    render(<Login t={t} onAuthenticated={onAuthenticated} onComplete={onComplete} recovery />);

    expect(screen.getByRole('heading', { name: t.auth.resetTitle })).toBeInTheDocument();
    const password = screen.getByLabelText(t.auth.newPassword);
    expect(password).toHaveAttribute('autoComplete', 'new-password');
    await user.type(password, 'new-strong-password');
    await user.type(screen.getByLabelText(t.auth.confirmPassword), 'new-strong-password');
    await user.click(screen.getByRole('button', { name: t.auth.saveNewPassword }));

    await waitFor(() => expect(authService.updatePassword).toHaveBeenCalledWith('new-strong-password'));
    expect(await screen.findByText(t.auth.passwordUpdated)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: t.auth.signIn })).toBeEnabled();
  });
});
