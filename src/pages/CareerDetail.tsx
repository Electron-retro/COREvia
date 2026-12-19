import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Loader2, Target } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { navigate, careerPaths } from '@/lib/nav';
import Logo from '@/components/Logo';

type Props = {
  careerId: 'embedded' | 'vlsi' | 'pcb';
};

export default function CareerDetail({ careerId }: Props) {
  const { user, loading } = useAuth();
  const path = careerPaths.find((c) => c.id === careerId)!;
  const [chosen, setChosen] = useState(false);
  const [setting, setSetting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      const { data } = await supabase
        .from('profiles')
        .select('preferred_career')
        .eq('id', user.id)
        .maybeSingle();
      if (active) setChosen(data?.preferred_career === path.key);
    })();
    return () => {
      active = false;
    };
  }, [user, path.key]);

  async function setGoal() {
    if (!user) {
      navigate('/get-started');
      return;
    }
    setSetting(true);
    setError(null);
    const { error } = await supabase
      .from('profiles')
      .upsert({ id: user.id, email: user.email, preferred_career: path.key }, { onConflict: 'id' });
    setSetting(false);
    if (error) {
      setError('Could not save your career choice. Please try again.');
      return;
    }
    setChosen(true);
  }

  const Icon = path.icon;

  return (
    <div className="min-h-screen bg-mist-100">
      <header className="border-b border-mist-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 sm:px-8">
          <Logo />
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-navy-600 transition-colors hover:bg-mist-100"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Home</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-16">
        <button
          onClick={() => navigate('/#careers')}
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-navy-600 transition-colors hover:text-navy-900"
        >
          <ArrowLeft className="h-4 w-4" />
          All career paths
        </button>

        <div className="overflow-hidden rounded-2xl border border-mist-200 bg-white shadow-card">
          <div className="relative h-52 sm:h-64">
            <img
              src={path.image}
              alt={path.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/50 to-transparent" />
            <div className="absolute bottom-0 left-0 p-6 sm:p-8">
              <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-white/20 bg-navy-900/60 text-teal-300 backdrop-blur">
                <Icon className="h-6 w-6" />
              </div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-teal-300">
                {path.tagline}
              </span>
              <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                {path.name}
              </h1>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <p className="text-base leading-relaxed text-navy-700">
              {path.description}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {path.skills.map((s) => (
                <span
                  key={s}
                  className="rounded-md border border-mist-200 bg-mist-50 px-2.5 py-1 text-xs font-medium text-navy-600"
                >
                  {s}
                </span>
              ))}
            </div>

            <div className="mt-7 flex flex-col gap-3 border-t border-mist-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-sm text-navy-600">
                <Target className="h-4 w-4 text-teal-600" />
                {chosen
                  ? 'This is your current career goal.'
                  : loading
                    ? 'Checking your profile…'
                    : 'Set this as your career goal to personalize your dashboard.'}
              </div>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                {chosen ? (
                  <button
                    onClick={() => navigate('/dashboard')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
                  >
                    Go to dashboard
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    onClick={setGoal}
                    disabled={setting}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-600 disabled:opacity-60"
                  >
                    {setting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Check className="h-4 w-4" />
                    )}
                    {user ? 'Set as my career goal' : 'Sign up to choose this'}
                  </button>
                )}
              </div>
            </div>

            {error && (
              <p className="mt-3 text-sm text-red-600">{error}</p>
            )}

            <p className="mt-6 text-xs text-navy-400">
              Detailed roadmaps, lessons, and practice are coming soon.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
