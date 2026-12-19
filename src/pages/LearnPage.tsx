import { useEffect, useMemo, useState } from 'react';
import {
  Loader2,
  Check,
  Circle,
  BookOpen,
  HelpCircle,
  ArrowRight,
  ArrowLeft,
  Lock,
  X,
  Clock,
  Trophy,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { navigate, careerPaths } from '@/lib/nav';
import {
  learningTracks,
  type Lesson,
  type LearningStage,
  type QuizQuestion,
} from '@/lib/curriculum';
import {
  loadProgress,
  markLessonComplete,
  recordQuizAttempt,
  type ProgressData,
} from '@/lib/progress';
import PageHeader from '@/components/PageHeader';
import { LessonVideoPlayer } from '@/components/learn/LessonVideoPlayer';
import { LessonPlayerErrorBoundary } from '@/components/learn/LessonPlayerErrorBoundary';

export default function LearnPage() {
  const { user, loading } = useAuth();
  const [activeCareer, setActiveCareer] = useState<string>('embedded_software_engineer');
  const [activeStageId, setActiveStageId] = useState<string>('emb-stage-1');
  const [progress, setProgress] = useState<ProgressData>({ lessons: [], quizzes: [], roadmap: [] });
  const [openLessonId, setOpenLessonId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load profile preferred career + progress
  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      const [{ data: profile }, p] = await Promise.all([
        supabase
          .from('profiles')
          .select('preferred_career')
          .eq('id', user.id)
          .maybeSingle(),
        loadProgress(user.id),
      ]);
      if (!active) return;
      const career = (profile?.preferred_career as string) ?? null;
      if (career) {
        setActiveCareer(career);
        const track = learningTracks[career];
        // default to first available stage for that career
        const firstAvail = track?.stages.find((s) => s.status === 'available');
        if (firstAvail) setActiveStageId(firstAvail.id);
      }
      setProgress(p);
    })();
    return () => {
      active = false;
    };
  }, [user]);

  const track = learningTracks[activeCareer];
  const activeStage = track?.stages.find((s) => s.id === activeStageId) ?? track?.stages[0];
  const career = careerPaths.find((c) => c.key === activeCareer);

  const completedLessonIds = useMemo(
    () => new Set(progress.lessons.map((l) => l.lesson_id)),
    [progress]
  );

  const bestQuizByLesson = useMemo(() => {
    const map = new Map<string, { score: number; total: number; passed: boolean }>();
    for (const q of progress.quizzes) {
      const existing = map.get(q.lesson_id);
      if (!existing || q.score > existing.score) {
        map.set(q.lesson_id, { score: q.score, total: q.total, passed: q.passed });
      }
    }
    return map;
  }, [progress]);

  async function onCompleteLesson(lesson: Lesson) {
    if (!user || !activeStage) return;
    setError(null);
    setSaving(true);
    try {
      await markLessonComplete(user.id, activeCareer, activeStage.id, lesson.id);
      setProgress((p) => ({
        ...p,
        lessons: [
          ...p.lessons.filter((l) => l.lesson_id !== lesson.id),
          { lesson_id: lesson.id, stage_id: activeStage.id, career_key: activeCareer },
        ],
      }));
    } catch {
      setError('Could not save lesson progress. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function onSubmitQuiz(
    lesson: Lesson,
    answers: Record<string, number>
  ) {
    if (!user || !activeStage) return;
    setError(null);
    setSaving(true);
    let correct = 0;
    for (const q of lesson.quiz) {
      if (answers[q.id] === q.answerIndex) correct += 1;
    }
    const total = lesson.quiz.length;
    try {
      await recordQuizAttempt(
        user.id,
        activeCareer,
        activeStage.id,
        lesson.id,
        lesson.id + '-quiz',
        correct,
        total
      );
      setProgress((p) => ({
        ...p,
        quizzes: [
          ...p.quizzes,
          {
            quiz_id: lesson.id + '-quiz',
            lesson_id: lesson.id,
            stage_id: activeStage.id,
            career_key: activeCareer,
            score: correct,
            total,
            passed: correct === total,
          },
        ],
      }));
    } catch {
      setError('Could not save quiz result. Please try again.');
    } finally {
      setSaving(false);
    }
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
        <PageHeader title="Skill Development" />
        <div className="mx-auto max-w-md px-5 py-20 text-center">
          <p className="text-navy-600">Please sign in to start learning.</p>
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
        title="Skill Development"
        actions={
          <button
            onClick={() => navigate('/roadmap')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-mist-200 px-3.5 py-2 text-sm font-semibold text-navy-700 transition-colors hover:bg-mist-100"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Roadmap</span>
          </button>
        }
      />

      <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-10">
        {/* Career + stage selection */}
        <div className="rounded-2xl border border-mist-200 bg-white p-5 shadow-card sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-600">
                Learning track
              </p>
              <h1 className="mt-1 font-display text-xl font-bold text-navy-900 sm:text-2xl">
                {career?.name ?? 'Select a career'}
              </h1>
            </div>
            <div className="flex flex-wrap gap-2">
              {careerPaths.map((c) => {
                const t = learningTracks[c.key];
                const avail = t?.stages.some((s) => s.status === 'available');
                return (
                  <button
                    key={c.key}
                    onClick={() => {
                      setActiveCareer(c.key);
                      const firstAvail = t?.stages.find((s) => s.status === 'available');
                      setActiveStageId(firstAvail?.id ?? t?.stages[0]?.id ?? '');
                      setOpenLessonId(null);
                    }}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                      c.key === activeCareer
                        ? 'border-teal-500 bg-teal-50 text-teal-700'
                        : 'border-mist-200 bg-white text-navy-600 hover:border-teal-400 hover:bg-mist-50'
                    }`}
                  >
                    {c.name}
                    {!avail && (
                      <span className="ml-1 text-[10px] font-normal text-navy-400">(soon)</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stage tabs */}
          {track && (
            <div className="mt-5 flex flex-wrap gap-2 border-t border-mist-200 pt-4">
              {track.stages.map((s) => {
                const isActive = s.id === activeStageId;
                return (
                  <button
                    key={s.id}
                    onClick={() => {
                      setActiveStageId(s.id);
                      setOpenLessonId(null);
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-navy-900 text-white'
                        : s.status === 'available'
                          ? 'bg-mist-100 text-navy-700 hover:bg-mist-200'
                          : 'bg-mist-50 text-navy-400'
                    }`}
                  >
                    {s.title}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Stage content */}
        {activeStage && (
          <div className="mt-6">
            {activeStage.status === 'coming-soon' ? (
              <ComingSoon stage={activeStage} />
            ) : (
              <div className="space-y-3">
                {activeStage.lessons.map((lesson, idx) => {
                  const done = completedLessonIds.has(lesson.id);
                  const best = bestQuizByLesson.get(lesson.id);
                  const isOpen = openLessonId === lesson.id;
                  return (
                    <LessonCard
                      key={lesson.id}
                      index={idx}
                      lesson={lesson}
                      done={done}
                      bestScore={best}
                      isOpen={isOpen}
                      saving={saving}
                      onToggle={() => setOpenLessonId(isOpen ? null : lesson.id)}
                      onComplete={() => onCompleteLesson(lesson)}
                      onSubmitQuiz={(answers) => onSubmitQuiz(lesson, answers)}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}

        <p className="mt-6 flex items-center gap-1.5 text-xs text-navy-400">
          <Lock className="h-3.5 w-3.5" />
          Lesson completions and quiz scores are saved to your account.
        </p>
      </main>
    </div>
  );
}

function ComingSoon({ stage }: { stage: LearningStage }) {
  return (
    <div className="rounded-2xl border border-dashed border-mist-300 bg-white p-10 text-center">
      <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-mist-100 text-navy-400">
        <Clock className="h-7 w-7" />
      </div>
      <h2 className="mt-4 font-display text-lg font-bold text-navy-900">{stage.title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-navy-500">
        This stage is <span className="font-semibold text-navy-700">Coming Soon</span>.
        Lessons, notes, videos, and quizzes for this stage are being prepared. Check
        back shortly — we only show content that actually exists.
      </p>
    </div>
  );
}

function LessonCard({
  index,
  lesson,
  done,
  bestScore,
  isOpen,
  saving,
  onToggle,
  onComplete,
  onSubmitQuiz,
}: {
  index: number;
  lesson: Lesson;
  done: boolean;
  bestScore?: { score: number; total: number; passed: boolean };
  isOpen: boolean;
  saving: boolean;
  onToggle: () => void;
  onComplete: () => void;
  onSubmitQuiz: (answers: Record<string, number>) => void;
}) {
  return (
    <div
      className={`overflow-hidden rounded-2xl border bg-white shadow-card transition-colors ${
        done ? 'border-teal-300' : 'border-mist-200'
      }`}
    >
      <button
        onClick={onToggle}
        className="flex w-full items-center gap-3 p-4 text-left sm:gap-4 sm:p-5"
      >
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
            done
              ? 'bg-teal-500 text-white'
              : 'border-2 border-mist-300 text-navy-400'
          }`}
        >
          {done ? <Check className="h-5 w-5" /> : <span className="text-xs font-bold">{index + 1}</span>}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-base font-bold text-navy-900">
            {lesson.title}
          </h3>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-navy-500">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" /> {lesson.duration}
            </span>
            {bestScore && (
              <span className="inline-flex items-center gap-1 text-teal-700">
                <Trophy className="h-3 w-3" /> Best: {bestScore.score}/{bestScore.total}
              </span>
            )}
            {!lesson.hasVideo && (
              <span className="inline-flex items-center gap-1 text-teal-600">AI Video • Ready</span>
            )}
          </div>
        </div>
      </button>

      {isOpen && (
        <div className="border-t border-mist-200 px-4 pb-5 pt-4 sm:px-5">
          {/* AI video player — isolated so it can never take down notes or the quiz */}
          <LessonPlayerErrorBoundary>
            {lesson && <LessonVideoPlayer lesson={lesson} />}
          </LessonPlayerErrorBoundary>

          {/* Notes */}
          <Section title="Lesson Notes" icon={<BookOpen className="h-4 w-4" />}>
            <ul className="space-y-2">
              {lesson.notes.map((n, i) => (
                <li key={i} className="flex items-start gap-2 text-sm leading-relaxed text-navy-700">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
                  {n}
                </li>
              ))}
            </ul>
          </Section>

          {/* Quiz */}
          {lesson.quiz.length > 0 && (
            <QuizBlock
              questions={lesson.quiz}
              bestScore={bestScore}
              saving={saving}
              onSubmit={onSubmitQuiz}
            />
          )}

          {/* Complete button */}
          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
            <button
              onClick={onComplete}
              disabled={saving || done}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60 ${
                done
                  ? 'border border-teal-300 bg-teal-50 text-teal-700'
                  : 'bg-teal-500 text-white hover:bg-teal-600'
              }`}
            >
              {done ? (
                <>
                  <Check className="h-4 w-4" /> Completed
                </>
              ) : (
                <>
                  <Circle className="h-4 w-4" /> Mark as complete
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-4 rounded-xl border border-mist-200 bg-mist-50 p-4">
      <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-navy-500">
        <span className="text-teal-600">{icon}</span>
        {title}
      </div>
      {children}
    </div>
  );
}

function QuizBlock({
  questions,
  bestScore,
  saving,
  onSubmit,
}: {
  questions: QuizQuestion[];
  bestScore?: { score: number; total: number; passed: boolean };
  saving: boolean;
  onSubmit: (answers: Record<string, number>) => void;
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const allAnswered = questions.every((q) => answers[q.id] !== undefined);
  const correctCount = questions.filter(
    (q) => answers[q.id] === q.answerIndex
  ).length;

  function handleSubmit() {
    setSubmitted(true);
    onSubmit(answers);
  }

  function handleReset() {
    setAnswers({});
    setSubmitted(false);
  }

  return (
    <Section title="Quick Quiz" icon={<HelpCircle className="h-4 w-4" />}>
      <div className="space-y-4">
        {questions.map((q, qi) => (
          <div key={q.id}>
            <p className="text-sm font-semibold text-navy-800">
              {qi + 1}. {q.prompt}
            </p>
            <div className="mt-2 space-y-1.5">
              {q.options.map((opt, oi) => {
                const selected = answers[q.id] === oi;
                const isCorrect = oi === q.answerIndex;
                const showResult = submitted && selected;
                return (
                  <button
                    key={oi}
                    onClick={() => {
                      if (!submitted) setAnswers((a) => ({ ...a, [q.id]: oi }));
                    }}
                    disabled={submitted}
                    className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                      showResult
                        ? isCorrect
                          ? 'border-teal-500 bg-teal-50 text-teal-800'
                          : 'border-red-300 bg-red-50 text-red-700'
                        : selected
                          ? 'border-teal-500 bg-teal-50 text-navy-900'
                          : 'border-mist-200 bg-white text-navy-700 hover:border-teal-400'
                    }`}
                  >
                    {opt}
                    {submitted && isCorrect && <Check className="h-4 w-4 text-teal-600" />}
                    {showResult && !isCorrect && <X className="h-4 w-4 text-red-500" />}
                  </button>
                );
              })}
            </div>
            {submitted && (
              <p className="mt-1.5 text-xs text-navy-500">
                {q.explanation}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        {bestScore && (
          <span className="inline-flex items-center gap-1.5 text-xs text-teal-700">
            <Trophy className="h-3.5 w-3.5" />
            Best score: {bestScore.score}/{bestScore.total}
          </span>
        )}
        <div className="flex gap-2.5">
          {submitted && (
            <button
              onClick={handleReset}
              className="rounded-lg border border-mist-200 px-4 py-2 text-sm font-semibold text-navy-700 hover:bg-mist-100"
            >
              Retake quiz
            </button>
          )}
          {!submitted && (
            <button
              onClick={handleSubmit}
              disabled={!allAnswered || saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Submit answers
            </button>
          )}
        </div>
      </div>

      {submitted && (
        <p className="mt-3 text-sm font-semibold text-navy-800">
          You scored {correctCount} / {questions.length}.
          {correctCount === questions.length
            ? ' Perfect!'
            : ' Review the explanations above and try again.'}
        </p>
      )}
    </Section>
  );
}
