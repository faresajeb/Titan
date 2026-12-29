import Login from './Login';
import type { Profile } from '../types';
import type { Translation } from '../lib/i18n';

interface Props {
  t: Translation;
  onComplete: (profile: Profile) => void;
  onAuthenticated: () => void;
  recovery?: boolean;
}

/** Backward-compatible wrapper around the production Login screen. */
export default function AuthGate({ t, onComplete, onAuthenticated, recovery }: Props) {
  return <Login t={t} onComplete={onComplete} onAuthenticated={onAuthenticated} recovery={recovery} />;
}
