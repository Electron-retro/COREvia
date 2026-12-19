import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Mail, Lock, ArrowLeft, Loader2 } from 'lucide-react';
import { sendPasswordReset, updatePassword, signOut } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { navigate } from '@/lib/nav';
import Logo from '@/components/Logo';

function Shell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-mist-100 px-5 py-20">
      <div className="relative w-full max-w-md">
        <button
          onClick={() => navigate('/login')}
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-navy-600 hover:text-navy-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to login
        </button>
        <div className="rounded-2xl border border-mist-200 bg-white p-7 shadow-card sm:p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            <Logo />
            <h1 className="mt-5 font-display text-2xl font-bold text-navy-900">{title}</h1>
            <p className="mt-1.5 text-sm text-navy-500">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

function InputRow({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-3 focus-within:border-teal-500 focus-within:bg-white">
      <span className="text-navy-400">{icon}</span>
      {children}
    </div>
  );
}

const inputCls = 'w-full bg-transparent text-sm text-navy-900 placeholder-navy-300 outline-none';
const btnCls =
  'inline-flex w-full items-center justify-center rounded-xl bg-teal-500 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-600 disabled:opacity-60';

/** Step 1: ask for the email address and send the reset link. */
export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    setLoading(true);
    const { error: err } = await sendPasswordReset(email.trim());
    setLoading(false);
    if (err) {
      setError(
        /rate limit|too many|over_email_send_rate_limit/i.test(err.message)
          ? 'Too many emails requested. Please wait a while and try again.'
          : err.message
      );
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <Shell title="Check your email" subtitle="If that address has an account, a reset link is on its way.">
        <p className="text-center text-sm text-navy-500">
          Open the link in the email <strong>on this same device and browser</strong> to choose a new
          password. Check your spam folder if you don't see it.
        </p>
      </Shell>
    );
  }

  return (
    <Shell title="Reset your password" subtitle="Enter your account email and we'll send you a reset link.">
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <InputRow icon={<Mail className="h-4 w-4" />}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            className={inputCls}
          />
        </InputRow>
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}
        <button type="submit" disabled={loading} className={btnCls}>
          {loading ? 'Sending…' : 'Send reset link'}
        </button>
      </form>
    </Shell>
  );
}

/** Step 2: the emailed link lands here; the user picks a new password. */
export function ResetPasswordPage() {
  const { user, loading } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  // Give supabase-js a moment to exchange the ?code= in the link for a session.
  const [waited, setWaited] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setWaited(true), 2500);
    return () => clearTimeout(t);
  }, []);

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    setError(null);
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    if (password !== confirm) return setError('Passwords do not match.');
    setSaving(true);
    const { error: err } = await updatePassword(password);
    if (err) {
      setSaving(false);
      setError(err.message);
      return;
    }
    setDone(true);
    await signOut();
    setTimeout(() => navigate('/login'), 2000);
  }

  if (done) {
    return (
      <Shell title="Password updated" subtitle="You can now log in with your new password.">
        <button onClick={() => navigate('/login')} className={btnCls}>
          Go to login
        </button>
      </Shell>
    );
  }

  if (loading || (!user && !waited)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mist-100">
        <Loader2 className="h-7 w-7 animate-spin text-teal-500" />
      </div>
    );
  }

  if (!user) {
    return (
      <Shell title="Link expired or invalid" subtitle="This reset link can't be used.">
        <p className="mb-4 text-center text-sm text-navy-500">
          Reset links work once, expire after a while, and must be opened in the same browser where you
          requested them.
        </p>
        <button onClick={() => navigate('/forgot-password')} className={btnCls}>
          Request a new link
        </button>
      </Shell>
    );
  }

  return (
    <Shell title="Choose a new password" subtitle={user.email ? `For ${user.email}` : 'Enter your new password.'}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <InputRow icon={<Lock className="h-4 w-4" />}>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password (min 6 characters)"
            autoComplete="new-password"
            className={inputCls}
          />
        </InputRow>
        <InputRow icon={<Lock className="h-4 w-4" />}>
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Confirm new password"
            autoComplete="new-password"
            className={inputCls}
          />
        </InputRow>
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}
        <button type="submit" disabled={saving} className={btnCls}>
          {saving ? 'Saving…' : 'Update password'}
        </button>
      </form>
    </Shell>
  );
}
