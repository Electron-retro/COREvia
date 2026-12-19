import { useEffect, useState, type FormEvent } from 'react';
import { Mail, Lock, ArrowRight, ArrowLeft, User as UserIcon } from 'lucide-react';
import { signIn, signUp, resendConfirmation } from '@/lib/supabase';
import { checkIsOwner } from '@/lib/admin-portfolio';
import { useAuth } from '@/lib/auth';
import { navigate } from '@/lib/nav';
import Logo from '@/components/Logo';

type Mode = 'login' | 'signup';

type Props = {
  mode: Mode;
};

type FieldErrors = {
  email?: string;
  password?: string;
  confirm?: string;
  name?: string;
};

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default function AuthForm({ mode }: Props) {
  const { user } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [name, setName] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [signupDone, setSignupDone] = useState(false);

  const isSignup = mode === 'signup';

  useEffect(() => {
    if (user) void navigateAfterAuth();
  }, [user]);

  async function navigateAfterAuth() {
    const isOwner = await checkIsOwner();
    navigate(isOwner ? '/owner' : '/dashboard');
  }

  function validate(): boolean {
    const e: FieldErrors = {};
    if (isSignup && name.trim().length < 2) e.name = 'Please enter your full name.';
    if (!validateEmail(email)) e.email = 'Enter a valid email address.';
    if (password.length < 6) e.password = 'Password must be at least 6 characters.';
    if (isSignup && confirm !== password) e.confirm = 'Passwords do not match.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function friendlyAuthError(msg: string): string {
    if (/already.*registered|already.*in use|user already/i.test(msg))
      return 'An account with this email already exists. Try logging in instead.';
    if (/not confirmed|email_not_confirmed/i.test(msg))
      return 'Your email is not confirmed yet. Open the confirmation email we sent you, or resend it below.';
    if (/invalid.*credentials|invalid login/i.test(msg))
      return 'Incorrect email or password. Please try again.';
    if (/rate limit|too many|over_email_send_rate_limit/i.test(msg))
      return 'Too many attempts or emails sent. Please wait a while and try again.';
    if (/network|failed to fetch|fetch/i.test(msg))
      return 'Network problem — please check your connection and try again.';
    return msg || 'Something went wrong. Please try again.';
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    setFormError(null);
    setNotice(null);
    setNeedsConfirm(false);
    if (!validate()) return;
    setLoading(true);

    if (isSignup) {
      const { data, error } = await signUp(email.trim(), password);
      if (error) {
        setFormError(friendlyAuthError(error.message));
        setLoading(false);
        return;
      }
      setLoading(false);
      // Supabase hides duplicates: an existing email returns a user with no identities.
      if (data.user && data.user.identities && data.user.identities.length === 0) {
        setFormError('An account with this email already exists. Try logging in instead.');
        return;
      }
      if (data.session) {
        navigate('/dashboard');
      } else {
        // Email confirmation is on: no session until the link in the email is opened.
        setSignupDone(true);
      }
    } else {
      const { error } = await signIn(email.trim(), password);
      if (error) {
        setFormError(friendlyAuthError(error.message));
        setNeedsConfirm(/not confirmed|email_not_confirmed/i.test(error.message));
        setLoading(false);
        return;
      }
      setLoading(false);
      await navigateAfterAuth();
    }
  }

  async function onResend() {
    setNotice(null);
    const { error } = await resendConfirmation(email.trim());
    if (error) setFormError(friendlyAuthError(error.message));
    else {
      setFormError(null);
      setNotice('Confirmation email sent. Please check your inbox and spam folder.');
    }
  }

  if (signupDone) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-mist-100 px-5 py-20">
        <div className="relative w-full max-w-md rounded-2xl border border-mist-200 bg-white p-8 text-center shadow-card">
          <Logo />
          <h1 className="mt-5 font-display text-2xl font-bold text-navy-900">Check your email</h1>
          <p className="mt-2 text-sm text-navy-500">
            We sent a confirmation link to <strong>{email.trim()}</strong>. Open it, then log in.
            If you don't see it, check your spam folder.
          </p>
          {formError && <p className="mt-3 text-sm text-red-600">{formError}</p>}
          {notice && <p className="mt-3 text-sm text-teal-700">{notice}</p>}
          <button
            onClick={onResend}
            className="mt-5 text-sm font-semibold text-teal-600 hover:text-teal-700"
          >
            Resend confirmation email
          </button>
          <button
            onClick={() => navigate('/login')}
            className="mt-4 block w-full rounded-xl bg-teal-500 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-600"
          >
            Go to login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-mist-100 px-5 py-20">
      <div
        className="absolute left-1/2 top-0 h-[420px] w-[680px] -translate-x-1/2 rounded-full bg-teal-500/10 blur-3xl"
        aria-hidden
      />
      <div className="relative w-full max-w-md">
        <button
          onClick={() => navigate('/')}
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-navy-600 transition-colors hover:text-navy-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </button>

        <div className="rounded-2xl border border-mist-200 bg-white p-7 shadow-card sm:p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            <Logo />
            <h1 className="mt-5 font-display text-2xl font-bold text-navy-900">
              {isSignup ? 'Create your account' : 'Welcome back'}
            </h1>
            <p className="mt-1.5 text-sm text-navy-500">
              {isSignup
                ? 'Start building your career in electronics.'
                : 'Sign in to continue to your dashboard.'}
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            {isSignup && (
              <Field
                label="Full name"
                icon={<UserIcon className="h-4 w-4" />}
                error={errors.name}
              >
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  autoComplete="name"
                  className="w-full bg-transparent text-sm text-navy-900 placeholder-navy-300 outline-none"
                />
              </Field>
            )}

            <Field
              label="Email"
              icon={<Mail className="h-4 w-4" />}
              error={errors.email}
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full bg-transparent text-sm text-navy-900 placeholder-navy-300 outline-none"
              />
            </Field>

            <Field
              label="Password"
              icon={<Lock className="h-4 w-4" />}
              error={errors.password}
            >
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                className="w-full bg-transparent text-sm text-navy-900 placeholder-navy-300 outline-none"
              />
            </Field>

            {isSignup && (
              <Field
                label="Confirm password"
                icon={<Lock className="h-4 w-4" />}
                error={errors.confirm}
              >
                <input
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  className="w-full bg-transparent text-sm text-navy-900 placeholder-navy-300 outline-none"
                />
              </Field>
            )}

            {!isSignup && (
              <div className="-mt-1 text-right">
                <button
                  type="button"
                  onClick={() => navigate('/forgot-password')}
                  className="text-xs font-semibold text-teal-600 hover:text-teal-700"
                >
                  Forgot password?
                </button>
              </div>
            )}

            {formError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                {formError}
                {needsConfirm && (
                  <button
                    type="button"
                    onClick={onResend}
                    className="mt-1 block font-semibold text-red-800 underline"
                  >
                    Resend confirmation email
                  </button>
                )}
              </div>
            )}
            {notice && (
              <div className="rounded-lg border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-sm text-teal-800">
                {notice}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 px-5 py-3 text-sm font-semibold text-white shadow-glow transition-all hover:bg-teal-600 disabled:opacity-60"
            >
              {loading
                ? 'Please wait…'
                : isSignup
                  ? 'Create account'
                  : 'Sign in'}
              {!loading && (
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-navy-500">
            {isSignup ? (
              <>
                Already have an account?{' '}
                <button
                  onClick={() => navigate('/login')}
                  className="font-semibold text-teal-600 hover:text-teal-700"
                >
                  Log in
                </button>
              </>
            ) : (
              <>
                New to COREvia?{' '}
                <button
                  onClick={() => navigate('/get-started')}
                  className="font-semibold text-teal-600 hover:text-teal-700"
                >
                  Create an account
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  icon,
  error,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-500">
        {label}
      </span>
      <div
        className={`flex items-center gap-2.5 rounded-xl border bg-mist-50 px-3.5 py-3 transition-colors focus-within:border-teal-500 focus-within:bg-white ${
          error ? 'border-red-300' : 'border-mist-200'
        }`}
      >
        <span className="text-navy-400">{icon}</span>
        {children}
      </div>
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}
