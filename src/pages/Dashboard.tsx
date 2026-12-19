import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  LogOut,
  Check,
  Loader2,
  UserCircle,
  Target,
  Pencil,
  Save,
  X,
  ArrowLeft,
  Map as MapIcon,
  BookOpen,
  Trophy,
  CheckCircle2,
  ArrowRight,
  Code2,
  FlaskConical,
  GraduationCap,
  Rocket,
  TrendingUp,
  MessageSquare,
  Info,
} from 'lucide-react';
import { supabase, signOut } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { navigate } from '@/lib/nav';
import { careerPaths } from '@/lib/nav';
import { loadProgress, type ProgressData } from '@/lib/progress';
import { roadmaps, learningTracks } from '@/lib/curriculum';
import Logo from '@/components/Logo';
import FeedbackDialog from '@/components/FeedbackDialog';

type Profile = {
  full_name: string | null;
  education_level: string | null;
  branch: string | null;
  current_year: string | null;
  current_semester: string | null;
  existing_skills: string | null;
  experience_level: string | null;
  interests: string | null;
  preferred_career: string | null;
};

const EMPTY_PROFILE: Profile = {
  full_name: '',
  education_level: '',
  branch: '',
  current_year: '',
  current_semester: '',
  existing_skills: '',
  experience_level: '',
  interests: '',
  preferred_career: '',
};

const educationLevels = [
  'High School',
  'Diploma',
  'Undergraduate',
  'Postgraduate',
  'Other',
];

const experienceLevels = ['Beginner', 'Intermediate', 'Advanced'];

export default function Dashboard() {
  const { user, loading } = useAuth();
  const [profile, setProfile] = useState<Profile>(EMPTY_PROFILE);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveOk, setSaveOk] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [progress, setProgress] = useState<ProgressData>({ lessons: [], quizzes: [], roadmap: [] });
  const [progressLoading, setProgressLoading] = useState(true);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate('/login');
  }, [loading, user]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('full_name, education_level, branch, current_year, current_semester, existing_skills, experience_level, interests, preferred_career')
        .eq('id', user.id)
        .maybeSingle();

      if (!active) return;
      if (error) {
        setLoadError('Could not load your profile. Please try again.');
        return;
      }
      if (data) {
        setProfile({ ...EMPTY_PROFILE, ...data });
      }
    })();
    return () => {
      active = false;
    };
  }, [user]);

  // Load learning progress (lessons, quizzes, roadmap stages)
  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      const p = await loadProgress(user.id);
      if (!active) return;
      setProgress(p);
      setProgressLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [user]);

  const chosenCareer = useMemo(
    () => careerPaths.find((c) => c.key === profile.preferred_career) ?? null,
    [profile.preferred_career]
  );

  const progressStats = useMemo(() => {
    const careerKey = profile.preferred_career ?? '';
    const lessonsDone = progress.lessons.filter((l) => l.career_key === careerKey).length;
    const quizAttempts = progress.quizzes.filter((q) => q.career_key === careerKey);
    const avgScore =
      quizAttempts.length > 0
        ? Math.round(
            (quizAttempts.reduce((s, q) => s + q.score, 0) /
              quizAttempts.reduce((s, q) => s + q.total, 0)) *
              100
          )
        : null;
    const bestPasses = new Set(
      quizAttempts.filter((q) => q.passed).map((q) => q.lesson_id)
    ).size;
    const stagesDone = progress.roadmap.filter((r) => r.career_key === careerKey).length;
    const totalStages = roadmaps[careerKey]?.stages.length ?? 0;
    const totalLessons =
      learningTracks[careerKey]?.stages
        .filter((s) => s.status === 'available')
        .reduce((sum, s) => sum + s.lessons.length, 0) ?? 0;
    return { lessonsDone, totalLessons, avgScore, bestPasses, stagesDone, totalStages };
  }, [progress, profile.preferred_career]);

  async function saveProfile(next: Profile) {
    if (!user) return;
    setSaving(true);
    setSaveError(null);
    setSaveOk(false);

    const body = { id: user.id, email: user.email, ...next };

    const { error } = await supabase.from('profiles').upsert(body, { onConflict: 'id' });

    setSaving(false);
    if (error) {
      setSaveError('Could not save your profile. Please try again.');
      return;
    }
    setProfile(next);
    setSaveOk(true);
    setEditing(false);
    window.setTimeout(() => setSaveOk(false), 2500);
  }

  async function chooseCareer(key: string) {
    if (!user) return;
    setSaving(true);
    setSaveError(null);
    const next = { ...profile, preferred_career: key };
    await saveProfile(next);
  }

  async function onLogout() {
    await signOut();
    navigate('/');
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mist-100">
        <Loader2 className="h-7 w-7 animate-spin text-teal-500" />
      </div>
    );
  }

  if (!user) return null;

  const profileComplete = Boolean(
    profile.full_name && profile.education_level && profile.branch
  );

  return (
    <div className="min-h-screen bg-mist-100">
      {/* Top bar */}
      <header className="border-b border-mist-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="hidden text-sm text-navy-400 sm:inline">/ Dashboard</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-navy-600 transition-colors hover:bg-mist-100"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Home</span>
            </button>
            <button
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-mist-200 px-3 py-2 text-sm font-semibold text-navy-700 transition-colors hover:bg-mist-100"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
        {/* Greeting */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900 sm:text-3xl">
              Hello, {profile.full_name || user.email}
            </h1>
            <p className="mt-1.5 text-sm text-navy-500">
              Manage your profile and choose the career you want to pursue.
            </p>
          </div>
          {!profileComplete && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800">
              Complete your profile to get the most out of COREvia.
            </div>
          )}
        </div>

        {loadError && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {loadError}
          </div>
        )}

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {/* Profile card */}
          <section className="lg:col-span-2 rounded-2xl border border-mist-200 bg-white shadow-card">
            <div className="flex items-center justify-between border-b border-mist-200 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <UserCircle className="h-5 w-5 text-teal-600" />
                <h2 className="font-display text-lg font-bold text-navy-900">
                  Student Profile
                </h2>
              </div>
              {!editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-mist-200 px-3 py-1.5 text-xs font-semibold text-navy-700 transition-colors hover:bg-mist-100"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
              )}
            </div>

            {editing ? (
              <ProfileForm
                initial={profile}
                saving={saving}
                onCancel={() => setEditing(false)}
                onSave={saveProfile}
                saveError={saveError}
              />
            ) : (
              <ProfileView profile={profile} />
            )}

            {saveOk && !editing && (
              <div className="mx-6 mb-6 inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3.5 py-2 text-sm text-teal-700">
                <Check className="h-4 w-4" />
                Profile saved.
              </div>
            )}
          </section>

          {/* Career goal card */}
          <section className="rounded-2xl border border-mist-200 bg-white shadow-card">
            <div className="flex items-center gap-2.5 border-b border-mist-200 px-6 py-4">
              <Target className="h-5 w-5 text-teal-600" />
              <h2 className="font-display text-lg font-bold text-navy-900">
                Career Goal
              </h2>
            </div>

            <div className="p-6">
              {chosenCareer ? (
                <div className="rounded-xl border border-teal-200 bg-teal-50 p-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                    {chosenCareer.tagline}
                  </span>
                  <h3 className="mt-1 font-display text-lg font-bold text-navy-900">
                    {chosenCareer.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-navy-600">
                    {chosenCareer.description}
                  </p>
                  <button
                    onClick={() => navigate(chosenCareer.route)}
                    className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-teal-600 hover:text-teal-700"
                  >
                    View career details →
                  </button>
                </div>
              ) : (
                <p className="text-sm text-navy-500">
                  You haven't chosen a career yet. Pick one below — you can change it
                  anytime without losing your profile.
                </p>
              )}

              <div className="mt-5 space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
                  Choose a path
                </p>
                {careerPaths.map((c) => {
                  const active = c.key === profile.preferred_career;
                  return (
                    <button
                      key={c.key}
                      onClick={() => chooseCareer(c.key)}
                      disabled={saving}
                      className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-all disabled:opacity-60 ${
                        active
                          ? 'border-teal-500 bg-teal-50'
                          : 'border-mist-200 bg-white hover:border-teal-400 hover:bg-mist-50'
                      }`}
                    >
                      <span>
                        <span className="block text-sm font-semibold text-navy-900">
                          {c.name}
                        </span>
                        <span className="block text-xs text-navy-500">{c.tagline}</span>
                      </span>
                      {active ? (
                        <Check className="h-5 w-5 shrink-0 text-teal-600" />
                      ) : (
                        saving ? (
                          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-navy-300" />
                        ) : null
                      )}
                    </button>
                  );
                })}
              </div>

              {saveError && (
                <p className="mt-3 text-xs text-red-600">{saveError}</p>
              )}
            </div>
          </section>
        </div>

        {/* Progress summary */}
        {!progressLoading && chosenCareer && (
          <section className="mt-6 rounded-2xl border border-mist-200 bg-white shadow-card">
            <div className="flex items-center gap-2.5 border-b border-mist-200 px-6 py-4">
              <Trophy className="h-5 w-5 text-teal-600" />
              <h2 className="font-display text-lg font-bold text-navy-900">
                Your Progress — {chosenCareer.name}
              </h2>
            </div>
            <div className="grid gap-5 p-6 sm:grid-cols-2 lg:grid-cols-4">
              <ProgressStat
                icon={<BookOpen className="h-5 w-5 text-teal-600" />}
                label="Lessons completed"
                value={`${progressStats.lessonsDone} / ${progressStats.totalLessons}`}
              />
              <ProgressStat
                icon={<CheckCircle2 className="h-5 w-5 text-teal-600" />}
                label="Quizzes passed"
                value={String(progressStats.bestPasses)}
              />
              <ProgressStat
                icon={<Trophy className="h-5 w-5 text-teal-600" />}
                label="Average quiz score"
                value={progressStats.avgScore !== null ? `${progressStats.avgScore}%` : '—'}
              />
              <ProgressStat
                icon={<MapIcon className="h-5 w-5 text-teal-600" />}
                label="Roadmap stages done"
                value={`${progressStats.stagesDone} / ${progressStats.totalStages}`}
              />
            </div>
            <div className="flex flex-col gap-3 border-t border-mist-200 px-6 py-4 sm:flex-row">
              <button
                onClick={() => navigate('/roadmap')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-mist-200 px-4 py-2.5 text-sm font-semibold text-navy-700 transition-colors hover:bg-mist-100"
              >
                <MapIcon className="h-4 w-4" />
                View Roadmap
              </button>
              <button
                onClick={() => navigate('/learn')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-600"
              >
                <BookOpen className="h-4 w-4" />
                Continue Learning
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => navigate('/corecode')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-mist-200 px-4 py-2.5 text-sm font-semibold text-navy-700 transition-colors hover:bg-mist-100"
              >
                <Code2 className="h-4 w-4" />
                COREcode
              </button>
              <button
                onClick={() => navigate('/corelab')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-mist-200 px-4 py-2.5 text-sm font-semibold text-navy-700 transition-colors hover:bg-mist-100"
              >
                <FlaskConical className="h-4 w-4" />
                CoreLab
              </button>
              <button
                onClick={() => navigate('/opportunities')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-mist-200 px-4 py-2.5 text-sm font-semibold text-navy-700 transition-colors hover:bg-mist-100"
              >
                <GraduationCap className="h-4 w-4" />
                ECE Opportunities
              </button>
              <button
                onClick={() => navigate('/corepreneur')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-mist-200 px-4 py-2.5 text-sm font-semibold text-navy-700 transition-colors hover:bg-mist-100"
              >
                <Rocket className="h-4 w-4" />
                COREpreneur
              </button>
              <button
                onClick={() => navigate('/my-progress')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-600"
              >
                <TrendingUp className="h-4 w-4" />
                My Progress
              </button>
              <button
                onClick={() => navigate('/about')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-mist-200 px-4 py-2.5 text-sm font-semibold text-navy-700 transition-colors hover:bg-mist-100"
              >
                <Info className="h-4 w-4" />
                About Us
              </button>
            </div>
          </section>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={() => setFeedbackOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-navy-200 bg-white px-4 py-2.5 text-sm font-semibold text-navy-700 transition-colors hover:bg-mist-100"
          >
            <MessageSquare className="h-4 w-4" />
            Share Feedback
          </button>
        </div>
      </main>
      {feedbackOpen && <FeedbackDialog onClose={() => setFeedbackOpen(false)} />}
    </div>
  );
}

function ProgressStat({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-mist-200 bg-mist-50 p-4">
      <div className="mb-2 flex items-center gap-2">
        {icon}
        <span className="text-xs font-semibold uppercase tracking-wider text-navy-400">
          {label}
        </span>
      </div>
      <p className="font-display text-xl font-bold text-navy-900">{value}</p>
    </div>
  );
}

function ProfileView({ profile }: { profile: Profile }) {
  const rows: { label: string; value: string | null }[] = [
    { label: 'Name', value: profile.full_name },
    { label: 'Education level', value: profile.education_level },
    { label: 'Branch', value: profile.branch },
    { label: 'Current year', value: profile.current_year },
    { label: 'Current semester', value: profile.current_semester },
    { label: 'Existing skills', value: profile.existing_skills },
    { label: 'Experience level', value: profile.experience_level },
    { label: 'Interests', value: profile.interests },
  ];

  return (
    <div className="grid gap-x-6 gap-y-4 px-6 py-6 sm:grid-cols-2">
      {rows.map((r) => (
        <div key={r.label}>
          <dt className="text-xs font-semibold uppercase tracking-wider text-navy-400">
            {r.label}
          </dt>
          <dd className="mt-1 text-sm text-navy-900">
            {r.value && r.value.trim() ? r.value : (
              <span className="text-navy-300">Not set</span>
            )}
          </dd>
        </div>
      ))}
    </div>
  );
}

function ProfileForm({
  initial,
  saving,
  saveError,
  onCancel,
  onSave,
}: {
  initial: Profile;
  saving: boolean;
  saveError: string | null;
  onCancel: () => void;
  onSave: (p: Profile) => void;
}) {
  const [form, setForm] = useState<Profile>(initial);

  function set<K extends keyof Profile>(key: K, value: Profile[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(form);
      }}
      className="px-6 py-6"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Name" value={form.full_name ?? ''} onChange={(v) => set('full_name', v)} placeholder="Jane Doe" />
        <Select label="Education level" value={form.education_level ?? ''} onChange={(v) => set('education_level', v)} options={educationLevels} />
        <Input label="Branch" value={form.branch ?? ''} onChange={(v) => set('branch', v)} placeholder="ECE, EEE, CSE…" />
        <Input label="Current year" value={form.current_year ?? ''} onChange={(v) => set('current_year', v)} placeholder="2nd year, Final year…" />
        <Input label="Current semester" value={form.current_semester ?? ''} onChange={(v) => set('current_semester', v)} placeholder="Semester 4…" />
        <Select label="Experience level" value={form.experience_level ?? ''} onChange={(v) => set('experience_level', v)} options={experienceLevels} />
        <Input label="Existing skills" value={form.existing_skills ?? ''} onChange={(v) => set('existing_skills', v)} placeholder="C, Python, Arduino…" className="sm:col-span-2" />
        <Input label="Interests" value={form.interests ?? ''} onChange={(v) => set('interests', v)} placeholder="IoT, chip design, robotics…" className="sm:col-span-2" />
      </div>

      {saveError && (
        <p className="mt-4 text-sm text-red-600">{saveError}</p>
      )}

      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-mist-200 px-4 py-2.5 text-sm font-semibold text-navy-700 transition-colors hover:bg-mist-100"
        >
          <X className="h-4 w-4" />
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-600 disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save profile
        </button>
      </div>
    </form>
  );
}

function Input({
  label,
  value,
  onChange,
  placeholder,
  className = '',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-500">
        {label}
      </span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-2.5 text-sm text-navy-900 placeholder-navy-300 outline-none transition-colors focus:border-teal-500 focus:bg-white"
      />
    </label>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-500">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-2.5 text-sm text-navy-900 outline-none transition-colors focus:border-teal-500 focus:bg-white"
      >
        <option value="">Select…</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}
