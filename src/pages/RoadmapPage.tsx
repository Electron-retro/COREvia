import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Loader2,
  ChevronDown,
  Circle,
  BookOpen,
  Wrench,
  Rocket,
  GraduationCap,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { navigate, careerPaths } from '@/lib/nav';
import { roadmaps, resourceIcons, type Stage } from '@/lib/curriculum';
import {
  loadProgress,
  markRoadmapStageComplete,
  unmarkRoadmapStage,
  type RoadmapProgressRow,
} from '@/lib/progress';
import PageHeader from '@/components/PageHeader';

const levelStyles: Record<string, string> = {
  Beginner: 'bg-teal-50 text-teal-700 border-teal-200',
  Intermediate: 'bg-navy-50 text-navy-700 border-navy-100',
  Advanced: 'bg-amber-50 text-amber-700 border-amber-200',
};

const levelIcon: Record<string, typeof GraduationCap> = {
  Beginner: GraduationCap,
  Intermediate: Wrench,
  Advanced: Rocket,
};

export default function RoadmapPage() {
  const { user, loading } = useAuth();
  const [profileCareer, setProfileCareer] = useState<string | null>(null);
  const [activeKey, setActiveKey] = useState<string>('embedded_software_engineer');
  const [progressRows, setProgressRows] = useState<RoadmapProgressRow[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openStage, setOpenStage] = useState<string | null>(null);

  // Load profile preferred career + roadmap progress
  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      const [{ data: profile }, progress] = await Promise.all([
        supabase
          .from('profiles')
          .select('preferred_career')
          .eq('id', user.id)
          .maybeSingle(),
        loadProgress(user.id),
      ]);
      if (!active) return;
      const career = (profile?.preferred_career as string) ?? null;
      setProfileCareer(career);
      if (career) setActiveKey(career);
      setProgressRows(progress.roadmap);
      // open the first not-yet-completed stage by default
      const rm = roadmaps[career ?? 'embedded_software_engineer'];
      if (rm) {
        const firstIncomplete = rm.stages.find(
          (s) => !progress.roadmap.some((p) => p.stage_id === s.id)
        );
        setOpenStage(firstIncomplete?.id ?? rm.stages[0]?.id ?? null);
      }
    })();
    return () => {
      active = false;
    };
  }, [user]);

  const roadmap = roadmaps[activeKey];
  const career = careerPaths.find((c) => c.key === activeKey)!;

  const completedIds = useMemo(
    () => new Set(progressRows.map((r) => r.stage_id)),
    [progressRows]
  );

  const completedCount = useMemo(
    () => roadmap.stages.filter((s) => completedIds.has(s.id)).length,
    [roadmap, completedIds]
  );

  async function toggleStage(stage: Stage) {
    if (!user) return;
    setError(null);
    setBusy(stage.id);
    try {
      if (completedIds.has(stage.id)) {
        await unmarkRoadmapStage(user.id, stage.id);
        setProgressRows((rows) => rows.filter((r) => r.stage_id !== stage.id));
      } else {
        await markRoadmapStageComplete(user.id, activeKey, stage.id);
        setProgressRows((rows) => [
          ...rows,
          { stage_id: stage.id, career_key: activeKey },
        ]);
      }
    } catch {
      setError('Could not update progress. Please try again.');
    } finally {
      setBusy(null);
    }
  }

  function switchCareer(key: string) {
    setActiveKey(key);
    setError(null);
    const rm = roadmaps[key];
    const firstIncomplete = rm.stages.find(
      (s) => !completedIds.has(s.id)
    );
    setOpenStage(firstIncomplete?.id ?? rm.stages[0]?.id ?? null);
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mist-100">
        <Loader2 className="h-7 w-7 animate-spin text-teal-500" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-mist-100">
        <PageHeader title="Career Roadmap" />
        <div className="mx-auto max-w-md px-5 py-20 text-center">
          <p className="text-navy-600">Please sign in to view your personalized roadmap.</p>
          <button
            onClick={() => navigate('/login')}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal-500 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-600"
          >
            Go to Login <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-mist-100">
      <PageHeader
        title="Career Roadmap"
        actions={
          <button
            onClick={() => navigate('/learn')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-500 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-600"
          >
            Learn
            <ArrowRight className="h-4 w-4" />
          </button>
        }
      />

      <main className="mx-auto max-w-4xl px-5 py-8 sm:px-8 sm:py-10">
        {/* Career switcher */}
        <div className="rounded-2xl border border-mist-200 bg-white p-5 shadow-card sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-600">
                {profileCareer ? 'Your selected career' : 'Choose a career to view'}
              </p>
              <h1 className="mt-1 font-display text-xl font-bold text-navy-900 sm:text-2xl">
                {career.name}
              </h1>
            </div>
            <div className="flex flex-wrap gap-2">
              {careerPaths.map((c) => (
                <button
                  key={c.key}
                  onClick={() => switchCareer(c.key)}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                    c.key === activeKey
                      ? 'border-teal-500 bg-teal-50 text-teal-700'
                      : 'border-mist-200 bg-white text-navy-600 hover:border-teal-400 hover:bg-mist-50'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-5">
            <div className="mb-1.5 flex items-center justify-between text-xs text-navy-500">
              <span>Stages completed</span>
              <span className="font-semibold text-navy-700">
                {completedCount} / {roadmap.stages.length}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-mist-200">
              <div
                className="h-full rounded-full bg-teal-500 transition-all duration-500"
                style={{
                  width: `${(completedCount / roadmap.stages.length) * 100}%`,
                }}
              />
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Stages */}
        <div className="mt-6 space-y-3">
          {roadmap.stages.map((stage, idx) => {
            const isOpen = openStage === stage.id;
            const done = completedIds.has(stage.id);
            const LevelIcon = levelIcon[stage.level] ?? GraduationCap;
            return (
              <div
                key={stage.id}
                className={`overflow-hidden rounded-2xl border bg-white shadow-card transition-colors ${
                  done ? 'border-teal-300' : 'border-mist-200'
                }`}
              >
                <div className="flex items-center gap-3 p-4 sm:gap-4 sm:p-5">
                  {/* Stage number / status */}
                  <button
                    onClick={() => toggleStage(stage)}
                    disabled={busy === stage.id}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
                      done
                        ? 'bg-teal-500 text-white'
                        : 'border-2 border-mist-300 text-transparent hover:border-teal-500'
                    }`}
                    aria-label={done ? 'Mark incomplete' : 'Mark complete'}
                  >
                    {busy === stage.id ? (
                      <Loader2 className="h-4 w-4 animate-spin text-navy-400" />
                    ) : done ? (
                      <Check className="h-5 w-5" />
                    ) : (
                      <Circle className="h-3 w-3 text-mist-300" />
                    )}
                  </button>

                  {/* Collapsible header */}
                  <button
                    onClick={() =>
                      setOpenStage(isOpen ? null : stage.id)
                    }
                    className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-navy-400">
                          Stage {idx + 1}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${levelStyles[stage.level]}`}
                        >
                          <LevelIcon className="mr-1 inline h-3 w-3" />
                          {stage.level}
                        </span>
                      </div>
                      <h2 className="mt-0.5 truncate font-display text-base font-bold text-navy-900 sm:text-lg">
                        {stage.title}
                      </h2>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-navy-400 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>

                {/* Expanded content */}
                {isOpen && (
                  <div className="border-t border-mist-200 px-4 pb-5 pt-4 sm:px-5">
                    <p className="text-sm text-navy-600">{stage.goal}</p>

                    <div className="mt-4 grid gap-4 sm:grid-cols-3">
                      <Block title="Skills to build" icon={<BookOpen className="h-4 w-4" />}>
                        <ul className="space-y-1.5">
                          {stage.skills.map((s) => (
                            <li key={s} className="flex items-start gap-1.5 text-sm text-navy-700">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
                              {s}
                            </li>
                          ))}
                        </ul>
                      </Block>

                      <Block title="Practical projects" icon={<Wrench className="h-4 w-4" />}>
                        <ul className="space-y-2">
                          {stage.projects.map((p) => (
                            <li key={p.name}>
                              <p className="text-sm font-semibold text-navy-800">{p.name}</p>
                              <p className="text-xs text-navy-500">{p.detail}</p>
                            </li>
                          ))}
                        </ul>
                      </Block>

                      <Block title="Learning resources" icon={<GraduationCap className="h-4 w-4" />}>
                        <ul className="space-y-1.5">
                          {stage.resources.map((r) => {
                            const RIcon = resourceIcons[r.kind] ?? BookOpen;
                            return (
                              <li key={r.name} className="flex items-start gap-1.5 text-sm text-navy-700">
                                <RIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                                <span>
                                  {r.name}
                                  <span className="ml-1 text-xs text-navy-400">({r.kind})</span>
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </Block>
                    </div>

                    {/* Learn link only for the embedded stage-1 matching lesson stage */}
                    {activeKey === 'embedded_software_engineer' && stage.id === 'emb-1' && (
                      <button
                        onClick={() => navigate('/learn')}
                        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 hover:text-teal-700"
                      >
                        Start learning this stage
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <p className="mt-6 flex items-center gap-1.5 text-xs text-navy-400">
          <Lock className="h-3.5 w-3.5" />
          Your progress is saved to your account and kept when you switch careers.
        </p>
      </main>
    </div>
  );
}

function Block({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-mist-200 bg-mist-50 p-4">
      <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-navy-500">
        <span className="text-teal-600">{icon}</span>
        {title}
      </div>
      {children}
    </div>
  );
}
