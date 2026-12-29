import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ArrowLeft, Eye, EyeOff, Loader2, LockKeyhole, Mail, User as UserIcon } from 'lucide-react';
import {
  classifyAuthError,
  clearAuthCallbackParams,
  getAuthCallbackError,
  isValidEmail,
  normalizeEmail,
  type AuthFailure,
} from '../lib/auth';
import {
  requestPasswordReset,
  resendVerification,
  signInWithOAuth,
  signInWithPassword,
  signUpWithPassword,
  updatePassword,
  type OAuthProvider,
} from '../lib/authService';
import { LEGAL_LINKS } from '../lib/constants';
import { getRememberSession } from '../lib/supabase';
import type { Profile } from '../types';
import type { Translation } from '../lib/i18n';

interface Props {
  t: Translation;
  /** Called after a verified sign-in; parent resolves the allowlisted redirect. */
  onAuthenticated: () => void;
  /** Continue as guest (no Supabase session). */
  onComplete: (profile: Profile) => void;
  /** True when the app opened via a Supabase password-recovery link. */
  recovery?: boolean;
}

type AuthStep =
  | 'signin'
  | 'signup'
  | 'forgot'
  | 'verify'
  | 'reset'
  | 'personal'
  | 'fitness';

const BG_IMAGE =
  'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=' +
  encodeURIComponent(
    'dark moody empty gym interior with rows of dumbbells and weight plates, dramatic blue cinematic lighting, low key photorealistic, wide shot',
  ) +
  '&image_size=landscape_16_9';

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d="M16.365 1.43c0 1.14-.46 2.24-1.21 3.05-.79.86-2.06 1.52-3.11 1.44-.13-1.1.44-2.27 1.2-3.08.83-.9 2.27-1.55 3.12-1.41zM20.9 17.02c-.55 1.26-.82 1.82-1.53 2.94-.99 1.55-2.38 3.48-4.11 3.5-1.53.02-1.93-1-4.01-.99-2.08.01-2.52 1.02-4.05 1-1.73-.02-3.05-1.76-4.04-3.31C.94 17.62.67 12.92 2.16 10.5c1.06-1.72 2.74-2.72 4.31-2.72 1.6 0 2.61 1.01 3.94 1.01 1.29 0 2.07-1.01 3.93-1.01 1.4 0 2.88.77 3.94 2.09-3.46 1.9-2.9 6.76.82 8.15z" />
    </svg>
  );
}

function errorCopy(failure: AuthFailure, t: Translation): string {
  switch (failure.kind) {
    case 'invalid_credentials': return t.auth.errorInvalidCredentials;
    case 'rate_limited':
      return failure.retryAfter
        ? t.auth.errorRateLimitedRetry.replace('{seconds}', String(failure.retryAfter))
        : t.auth.errorRateLimited;
    case 'unverified_email': return t.auth.errorUnverified;
    case 'network': return t.auth.errorNetwork;
    case 'oauth_cancelled': return t.auth.errorCancelled;
    case 'oauth_unavailable': return t.auth.errorProviderUnavailable;
    case 'weak_password': return t.auth.errorWeakPassword;
    default: return t.auth.errorGeneric;
  }
}

export default function Login({ t, onAuthenticated, onComplete, recovery = false }: Props) {
  const [step, setStep] = useState<AuthStep>(recovery ? 'reset' : 'signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [remember, setRemember] = useState(getRememberSession);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string; confirm?: string }>({});
  const [formError, setFormError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [cooldownLeft, setCooldownLeft] = useState(0);

  // Onboarding state.
  const [isGuest, setIsGuest] = useState(false);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [gender, setGender] = useState('male');
  const [level, setLevel] = useState('beginner');
  const [genetics, setGenetics] = useState('');

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const pendingRef = useRef(false);
  const emailId = useId();
  const passwordId = useId();
  const confirmId = useId();
  const rememberId = useId();
  const nameId = useId();
  const ageId = useId();
  const heightId = useId();
  const weightId = useId();
  const genderId = useId();
  const levelId = useId();
  const geneticsId = useId();

  // Return from a password-recovery link Supabase already exchanged into a session.
  useEffect(() => {
    if (recovery) {
      setStep('reset');
      setFormError('');
      setFieldErrors({});
      setStatusMessage(t.auth.resetDescription);
    }
  }, [recovery, t.auth.resetDescription]);

  // Return from a cancelled or failed OAuth flow: explain calmly and clean the URL.
  useEffect(() => {
    const failure = getAuthCallbackError();
    if (!failure) return;
    if (failure.kind === 'oauth_cancelled') {
      setStatusMessage(t.auth.errorCancelled);
    } else {
      setFormError(errorCopy(failure, t));
    }
    clearAuthCallbackParams();
  }, [t]);

  useEffect(() => {
    if (!cooldownUntil) return;
    const tick = () => {
      const left = Math.ceil((cooldownUntil - Date.now()) / 1000);
      if (left <= 0) {
        setCooldownLeft(0);
        setCooldownUntil(0);
        setFormError('');
      } else {
        setCooldownLeft(left);
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [cooldownUntil]);

  const clearMessages = () => {
    setFormError('');
    setStatusMessage('');
    setFieldErrors({});
  };

  const goTo = (next: AuthStep) => {
    setStep(next);
    clearMessages();
    setShowPassword(false);
    setConfirmPassword('');
  };

  /** Guard against double-submits even when React state updates are batched. */
  const beginRequest = (key: string): boolean => {
    if (pendingRef.current || cooldownLeft > 0) return false;
    pendingRef.current = true;
    setPending(key);
    clearMessages();
    return true;
  };

  const endRequest = (failure?: AuthFailure) => {
    pendingRef.current = false;
    setPending(null);
    if (failure) {
      setFormError(errorCopy(failure, t));
      if (failure.kind === 'rate_limited') {
        const seconds = failure.retryAfter ?? 30;
        setCooldownUntil(Date.now() + seconds * 1000);
        setCooldownLeft(seconds);
      }
    }
  };

  const validateEmailField = (): string | undefined => {
    if (!email.trim()) return t.auth.emailRequired;
    if (!isValidEmail(email)) return t.auth.emailInvalid;
    return undefined;
  };

  const validatePasswordField = (mode: 'signin' | 'signup' | 'reset'): string | undefined => {
    if (!password) return t.auth.passwordRequired;
    if (mode !== 'signin' && password.length < 6) return t.auth.passwordTooShort;
    return undefined;
  };

  const handleCapsKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!beginRequest('submit')) return;

    if (step === 'forgot') {
      const emailError = validateEmailField();
      if (emailError) {
        setFieldErrors({ email: emailError });
        emailRef.current?.focus();
        endRequest();
        return;
      }
      const result = await requestPasswordReset(email);
      if (!result.ok && result.error.kind === 'rate_limited') {
        endRequest(result.error);
        return;
      }
      // Generic confirmation even on error — never reveal if an account exists.
      setStatusMessage(t.auth.forgotSuccess);
      endRequest();
      return;
    }

    if (step === 'reset') {
      const passwordError = validatePasswordField('reset');
      if (passwordError) {
        setFieldErrors({ password: passwordError });
        passwordRef.current?.focus();
        endRequest();
        return;
      }
      if (password !== confirmPassword) {
        setFieldErrors({ confirm: t.auth.confirmPasswordMismatch });
        endRequest();
        return;
      }
      const result = await updatePassword(password);
      if (result.ok) {
        setPassword('');
        setConfirmPassword('');
        setStep('signin');
        endRequest();
        setStatusMessage(t.auth.passwordUpdated);
      } else {
        endRequest(result.error);
      }
      return;
    }

    if (step === 'verify') {
      const result = await resendVerification(email);
      if (result.ok) {
        setStatusMessage(t.auth.verificationSent);
        endRequest();
      } else {
        endRequest(result.error);
      }
      return;
    }

    const emailError = validateEmailField();
    const passwordError = validatePasswordField(step === 'signup' ? 'signup' : 'signin');
    const confirmError =
      step === 'signup' && password !== confirmPassword
        ? t.auth.confirmPasswordMismatch
        : undefined;
    if (emailError || passwordError || confirmError) {
      setFieldErrors({ email: emailError, password: passwordError, confirm: confirmError });
      (emailError ? emailRef : passwordRef).current?.focus();
      endRequest();
      return;
    }

    // Trim and lowercase once at the boundary so validation and SDK agree.
    const normalizedEmail = normalizeEmail(email);
    setEmail(normalizedEmail);

    if (step === 'signup') {
      const result = await signUpWithPassword(normalizedEmail, password);
      if (!result.ok) {
        endRequest(result.error);
        return;
      }
      setPassword('');
      setConfirmPassword('');
      if (result.data.needsVerification) {
        endRequest();
        goTo('verify');
        setStatusMessage(t.auth.verificationSent);
      } else {
        onAuthenticated();
        endRequest();
      }
      return;
    }

    const result = await signInWithPassword(normalizedEmail, password, remember);
    if (!result.ok) {
      // Never keep a failed password in memory.
      setPassword('');
      if (result.error.kind === 'unverified_email') {
        endRequest();
        goTo('verify');
        setStatusMessage(t.auth.errorUnverified);
        return;
      }
      endRequest(result.error);
      return;
    }
    if (!result.data.emailVerified) {
      // Supabase returns no session for unverified accounts when email confirmation is on.
      setPassword('');
      endRequest();
      goTo('verify');
      setStatusMessage(t.auth.errorUnverified);
      return;
    }
    setPassword('');
    onAuthenticated();
    endRequest();
  };

  const handleOAuth = async (provider: OAuthProvider) => {
    if (!beginRequest(provider)) return;
    const result = await signInWithOAuth(provider);
    if (!result.ok) {
      // OAuth cancels are calm notices, not scary errors.
      endRequest(result.error.kind === 'oauth_cancelled' ? undefined : result.error);
      if (result.error.kind === 'oauth_cancelled') {
        setStatusMessage(t.auth.errorCancelled);
      }
      return;
    }
    // Browser is redirected to the provider; keep button disabled until navigation.
  };

  const startGuestOnboarding = () => {
    setIsGuest(true);
    goTo('personal');
  };

  const handleOnboardingSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step === 'personal') {
      goTo('fitness');
      return;
    }
    onComplete({
      name: name.trim() || (isGuest ? 'Guest' : 'Athlete'),
      age: parseInt(age, 10) || 25,
      height,
      weight,
      level,
      gender,
      geneticAdvantages: genetics,
      isGuest,
    });
  };

  const busy = pending !== null;
  const submitLabel =
    pending === 'submit'
      ? step === 'signup'
        ? t.auth.creatingAccount
        : step === 'forgot'
          ? t.auth.sendingReset
          : step === 'reset'
            ? t.auth.updatingPassword
            : step === 'verify'
              ? t.auth.resending
              : t.auth.signingIn
      : step === 'signup'
        ? t.auth.createAccount
        : step === 'forgot'
          ? t.auth.sendResetLink
          : step === 'reset'
            ? t.auth.saveNewPassword
            : step === 'verify'
              ? t.auth.resendVerification
              : t.auth.signIn;

  const inputClass =
    'w-full min-h-[44px] rounded-xl border border-line bg-surface px-4 py-3 text-ink placeholder-subtle focus:border-emerald-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 disabled:opacity-60';
  const buttonClass =
    'flex min-h-[44px] w-full items-center justify-center gap-3 rounded-xl px-4 py-3 font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-app disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none';

  const passwordField = (id: string, label: string, autocomplete: string) => (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-muted">
        {label}
      </label>
      <div className="relative">
        <input
          ref={passwordRef}
          id={id}
          name={step === 'signup' && id === passwordId ? 'new-password' : 'password'}
          type={showPassword ? 'text' : 'password'}
          autoComplete={autocomplete}
          required
          disabled={busy}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setFieldErrors((prev) => ({ ...prev, password: undefined }));
          }}
          onKeyDown={handleCapsKey}
          onKeyUp={handleCapsKey}
          aria-invalid={Boolean(fieldErrors.password)}
          aria-describedby={fieldErrors.password ? `${id}-error` : undefined}
          className={`${inputClass} pr-12`}
        />
        <button
          type="button"
          onClick={() => setShowPassword((v) => !v)}
          aria-pressed={showPassword}
          aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}
          className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:bg-elevated hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      </div>
      {fieldErrors.password && (
        <p id={`${id}-error`} className="mt-1 text-xs text-rose-700 dark:text-rose-400">
          {fieldErrors.password}
        </p>
      )}
      {capsLockOn && (
        <p className="mt-1 flex items-center gap-1.5 text-xs text-amber-800 dark:text-amber-300">
          <LockKeyhole size={12} aria-hidden="true" /> {t.auth.capsLock}
        </p>
      )}
    </div>
  );

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-app p-4">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-30 dark:opacity-40"
        style={{ backgroundImage: `url(${BG_IMAGE})` }}
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-app/70 via-app/80 to-app" aria-hidden="true" />

      <div className="relative w-full max-w-md animate-fade-in rounded-3xl border border-line/60 bg-surface/90 p-8 shadow-2xl backdrop-blur-md motion-reduce:animate-none">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold text-emerald-700 dark:text-emerald-400">
            {step === 'forgot'
              ? t.auth.forgotTitle
              : step === 'verify'
                ? t.auth.verifyTitle
                : step === 'reset'
                  ? t.auth.resetTitle
                  : step === 'signup'
                    ? t.auth.createAccount
                    : t.auth.welcome}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {step === 'forgot'
              ? t.auth.forgotDescription
              : step === 'verify'
                ? t.auth.verifyDescription.replace('{email}', email || t.auth.email)
                : step === 'reset'
                  ? t.auth.resetDescription
                  : step === 'signup'
                    ? t.auth.passwordHint
                    : t.auth.signInPrompt}
          </p>
        </div>

        {statusMessage && (
          <p
            aria-live="polite"
            className="mb-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200"
          >
            {statusMessage}
          </p>
        )}
        {formError && (
          <p role="alert" className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
            {formError}
          </p>
        )}
        {cooldownLeft > 0 && (
          <p role="status" className="mb-4 text-center text-xs text-muted">
            {t.auth.errorRateLimitedRetry.replace('{seconds}', String(cooldownLeft))}
          </p>
        )}

        {(step === 'signin' || step === 'signup' || step === 'forgot' || step === 'verify' || step === 'reset') && (
          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-3">
            {(step !== 'reset' && step !== 'verify') && (
              <div>
                <label htmlFor={emailId} className="mb-1.5 block text-sm font-medium text-muted">
                  {t.auth.email}
                </label>
                <div className="relative">
                  <Mail size={16} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-subtle" />
                  <input
                    ref={emailRef}
                    id={emailId}
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    disabled={busy}
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    onBlur={() => setEmail((v) => v.trim())}
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? `${emailId}-error` : undefined}
                    className={`${inputClass} pl-11`}
                  />
                </div>
                {fieldErrors.email && (
                  <p id={`${emailId}-error`} className="mt-1 text-xs text-rose-700 dark:text-rose-400">
                    {fieldErrors.email}
                  </p>
                )}
              </div>
            )}

            {(step === 'signin' || step === 'signup' || step === 'reset') &&
              passwordField(
                passwordId,
                step === 'reset' ? t.auth.newPassword : t.auth.password,
                step === 'signin' ? 'current-password' : 'new-password',
              )}

            {(step === 'signup' || step === 'reset') && (
              <div>
                <label htmlFor={confirmId} className="mb-1.5 block text-sm font-medium text-muted">
                  {t.auth.confirmPassword}
                </label>
                <input
                  id={confirmId}
                  name="confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  disabled={busy}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, confirm: undefined }));
                  }}
                  aria-invalid={Boolean(fieldErrors.confirm)}
                  aria-describedby={fieldErrors.confirm ? `${confirmId}-error` : undefined}
                  className={inputClass}
                />
                {fieldErrors.confirm && (
                  <p id={`${confirmId}-error`} className="mt-1 text-xs text-rose-700 dark:text-rose-400">
                    {fieldErrors.confirm}
                  </p>
                )}
              </div>
            )}

            {step === 'signin' && (
              <div className="flex flex-wrap items-center justify-between gap-2 py-1">
                <label htmlFor={rememberId} className="flex min-h-[44px] items-center gap-2 text-sm text-muted">
                  <input
                    id={rememberId}
                    name="remember"
                    type="checkbox"
                    checked={remember}
                    disabled={busy}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-4 w-4 rounded border-line accent-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  />
                  {t.auth.rememberMe}
                </label>
                <button
                  type="button"
                  onClick={() => goTo('forgot')}
                  className="min-h-[44px] rounded-lg px-1 text-sm font-medium text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  {t.auth.forgotPassword}
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={busy || cooldownLeft > 0}
              className={`${buttonClass} bg-emerald-700 text-white hover:bg-emerald-800`}
            >
              {pending === 'submit' && <Loader2 size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}
              {submitLabel}
            </button>
          </form>
        )}

        {step === 'signin' && (
          <>
            <div className="flex items-center gap-3 py-3 text-xs text-subtle">
              <div className="h-px flex-1 bg-line/60" />
              <span>{t.auth.orEmail}</span>
              <div className="h-px flex-1 bg-line/60" />
            </div>

            <div className="space-y-3">
              {(
                [
                  { provider: 'google' as OAuthProvider, label: t.auth.continueGoogle, icon: <GoogleIcon />, cls: 'bg-white text-slate-900 hover:bg-slate-100' },
                  { provider: 'apple' as OAuthProvider, label: t.auth.continueApple, icon: <AppleIcon />, cls: 'border border-line bg-elevated/70 text-ink hover:bg-elevated' },
                ]
              ).map(({ provider, label, icon, cls }) => (
                <button
                  key={provider}
                  type="button"
                  disabled={busy || cooldownLeft > 0}
                  onClick={() => void handleOAuth(provider)}
                  className={`${buttonClass} ${cls}`}
                >
                  {pending === provider ? <Loader2 size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : icon}
                  {label}
                </button>
              ))}
              <button
                type="button"
                disabled={busy}
                onClick={startGuestOnboarding}
                className={`${buttonClass} bg-elevated text-ink hover:bg-line/40`}
              >
                <UserIcon size={16} aria-hidden="true" /> {t.auth.continueGuest}
              </button>
            </div>

            <div className="mt-4 text-center">
              <button
                type="button"
                disabled={busy}
                onClick={() => goTo('signup')}
                className="min-h-[44px] rounded-lg px-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                {t.auth.haveAccount}
              </button>
            </div>
          </>
        )}

        {(step === 'signup' || step === 'forgot' || step === 'verify' || step === 'reset') && (
          <div className="mt-4 text-center">
            <button
              type="button"
              disabled={busy}
              onClick={() => goTo('signin')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <ArrowLeft size={16} aria-hidden="true" /> {t.auth.backToSignIn}
            </button>
          </div>
        )}

        {(step === 'signin' || step === 'signup') && (
          <p className="mt-5 text-center text-xs text-subtle">
            {t.auth.legalNotice}{' '}
            <a href={LEGAL_LINKS.terms} className="inline-flex min-h-[44px] items-center underline underline-offset-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
              {t.auth.terms}
            </a>{' '}
            &amp;{' '}
            <a href={LEGAL_LINKS.privacy} className="inline-flex min-h-[44px] items-center underline underline-offset-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
              {t.auth.privacy}
            </a>
          </p>
        )}

        {(step === 'personal' || step === 'fitness') && (
          <form onSubmit={handleOnboardingSubmit} className="space-y-3">
            {step === 'personal' ? (
              <>
                <h2 className="text-center text-lg font-semibold text-ink">{t.auth.personal}</h2>
                <div>
                  <label htmlFor={nameId} className="mb-1 block text-sm text-muted">{t.auth.name}</label>
                  <input id={nameId} className={inputClass} autoComplete="name" placeholder={t.auth.namePlaceholder} value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: ageId, label: t.auth.age, value: age, onChange: setAge },
                      { id: heightId, label: t.auth.height, value: height, onChange: setHeight },
                      { id: weightId, label: t.auth.weight, value: weight, onChange: setWeight },
                    ]
                  ).map(({ id, label, value, onChange }) => (
                    <div key={id}>
                      <label htmlFor={id} className="mb-1 block text-xs text-muted">{label}</label>
                      <input id={id} className={inputClass} type="number" value={value} onChange={(e) => onChange(e.target.value)} />
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                <h2 className="text-center text-lg font-semibold text-ink">{t.auth.fitness}</h2>
                <div>
                  <label htmlFor={genderId} className="mb-1 block text-sm text-muted">{t.auth.gender}</label>
                  <select id={genderId} className={inputClass} value={gender} onChange={(e) => setGender(e.target.value)}>
                    {(['male', 'female', 'prefer_not'] as const).map((g) => (
                      <option key={g} value={g}>{g === 'male' ? 'Male' : g === 'female' ? 'Female' : 'Prefer not to say'}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={levelId} className="mb-1 block text-sm text-muted">{t.auth.level}</label>
                  <select id={levelId} className={inputClass} value={level} onChange={(e) => setLevel(e.target.value)}>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label htmlFor={geneticsId} className="mb-1 block text-sm text-muted">{t.auth.genetics}</label>
                  <textarea id={geneticsId} className={inputClass} rows={2} value={genetics} onChange={(e) => setGenetics(e.target.value)} />
                </div>
              </>
            )}
            <div className="flex gap-3 pt-2">
              {step === 'fitness' && (
                <button
                  type="button"
                  onClick={() => goTo('personal')}
                  className="w-1/3 rounded-xl border border-line py-3 font-medium text-muted hover:bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  {t.auth.back}
                </button>
              )}
              <button
                type="submit"
                className={`${buttonClass} flex-1 bg-emerald-700 text-white hover:bg-emerald-800`}
              >
                {step === 'personal' ? t.auth.continue : t.auth.finish}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
