import { useRef, useState } from 'react';
import { FileText } from 'lucide-react';
import { signIn, signUp } from '../api.js';

export default function AuthForm({ onAuthenticated }) {
  const [mode, setMode] = useState('signin');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const pendingRef = useRef(false);
  const signingUp = mode === 'signup';

  async function submit(event) {
    event.preventDefault();
    if (pendingRef.current) return;
    pendingRef.current = true;
    setPending(true);
    setError('');
    const form = new FormData(event.currentTarget);
    const details = Object.fromEntries(form.entries());

    try {
      const session = signingUp ? await signUp(details) : await signIn(details);
      onAuthenticated(session);
    } catch (err) {
      setError(err.message);
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  }

  function changeMode(nextMode) {
    setMode(nextMode);
    setError('');
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <a className="brand auth-brand" href="/" aria-label="QuickNotes home">
          <span className="brand-mark"><FileText size={19} strokeWidth={2.2} /></span>
          <span>quick<span>notes</span></span>
        </a>
        <h1>{signingUp ? 'Create your account' : 'Welcome back'}</h1>
        <p className="auth-subtitle">
          {signingUp ? 'Sign up to start collecting your thoughts.' : 'Sign in to pick up where you left off.'}
        </p>
        {signingUp && (
          <label className="auth-field">
            Name
            <input name="name" type="text" autoComplete="name" required maxLength={100} />
          </label>
        )}
        <label className="auth-field">
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label className="auth-field">
          Password
          <input
            name="password"
            type="password"
            autoComplete={signingUp ? 'new-password' : 'current-password'}
            minLength={8}
            required
          />
        </label>
        {error && <div className="error-banner" role="alert">{error}</div>}
        <button className="primary-button auth-submit" disabled={pending}>
          {pending ? 'Please wait...' : signingUp ? 'Create account' : 'Sign in'}
        </button>
        <p className="auth-switch">
          {signingUp ? 'Already have an account?' : 'New to QuickNotes?'}{' '}
          <button type="button" onClick={() => changeMode(signingUp ? 'signin' : 'signup')}>
            {signingUp ? 'Sign in' : 'Create an account'}
          </button>
        </p>
      </form>
    </main>
  );
}
