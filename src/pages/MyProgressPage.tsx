import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Loader2,
  TrendingUp,
  Map as MapIcon,
  Code2,
  FlaskConical,
  Rocket,
  GraduationCap,
  Share2,
  Download,
  CheckCircle2,
  Cpu,
  Layers,
  Radio,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { navigate } from '@/lib/nav';
import Logo from '@/components/Logo';
import { supabase } from '@/lib/supabase';
import { loadSectionProgress, type SectionProgress } from '@/lib/section-progress';
import { generateProgressPDF } from '@/lib/pdf-report';

type Profile = {
  full_name: string | null;
  email: string | null;
  education_level: string | null;
  branch: string | null;
  current_year: string | null;
  existing_skills: string | null;
  preferred_career: string | null;
};

const CAREER_LABELS: Record<string, string> = {
  embedded_software_engineer: 'Embedded Software Engineer',
  vlsi_design_engineer: 'VLSI Design Engineer',
  pcb_design_engineer: 'PCB Design Engineer',
};

const CAREER_ICONS: Record<string, typeof Cpu> = {
  embedded_software_engineer: Cpu,
  vlsi_design_engineer: Layers,
  pcb_design_engineer: Radio,
};

export default function MyProgressPage() {
  const { user, loading } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [progress, setProgress] = useState<SectionProgress | null>(null);
  const [dataLoading, setDataLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (loading || !user) return;
    (async () => {
      const { data: prof } = await supabase
        .from('profiles')
        .select('full_name, email, education_level, branch, current_year, existing_skills, preferred_career')
        .eq('id', user.id)
        .maybeSingle();
      setProfile(prof as Profile | null);

      const prog = await loadSectionProgress(user.id, (prof as Profile | null)?.preferred_career ?? null);
      setProgress(prog);
      setDataLoading(false);
    })();
  }, [loading, user]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mist-100">
        <Loader2 className="h-7 w-7 animate-spin text-teal-500" />
      </div>
    );
  }
  if (!user) return null;

  return (
    <div className="min-h-screen bg-mist-100">
      <header className="border-b border-mist-200 bg-white">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="hidden text-sm text-navy-400 sm:inline">/ My Progress</span>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-navy-600 hover:bg-mist-100"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1200px] px-5 py-6 sm:px-8 sm:py-8">
        {/* Header + actions */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-navy-700 text-white shadow-lg">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">My Progress</h1>
              <p className="mt-1 text-sm text-navy-500">
                Track your learning across every section of COREvia. Progress is saved automatically and restored after login.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => navigate('/portfolio')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-mist-200 bg-white px-4 py-2.5 text-sm font-semibold text-navy-700 transition-colors hover:bg-mist-100"
            >
              <Share2 className="h-4 w-4" />
              Share My Progress
            </button>
            <button
              onClick={async () => {
                if (!profile || !progress) return;
                setGenerating(true);
                try {
                  await generateProgressPDF(profile, progress);
                } finally {
                  setGenerating(false);
                }
              }}
              disabled={dataLoading || generating || !progress}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg transition-colors hover:bg-teal-600 disabled:opacity-50"
            >
              {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              Download Report
            </button>
          </div>
        </div>

        {dataLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-7 w-7 animate-spin text-teal-500" />
          </div>
        ) : progress ? (
          <>
            {/* Overall progress bar */}
            <section className="mb-6 rounded-2xl border border-mist-200 bg-white p-6 shadow-card">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-navy-900">Overall Progress</h2>
                <span className="font-display text-2xl font-bold text-teal-600">{progress.overall}%</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-mist-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-teal-500 to-navy-600 transition-all duration-500"
                  style={{ width: `${progress.overall}%` }}
                />
              </div>
            </section>

            {/* Section progress cards */}
            <div className="grid gap-4 lg:grid-cols-2">
              <SectionCard
                icon={<MapIcon className="h-5 w-5" />}
                title="Career Guidance"
                percentage={progress.career.percentage}
                items={[
                  { label: 'Selected Career Path', value: progress.career.selectedCareer ? CAREER_LABELS[progress.career.selectedCareer] ?? progress.career.selectedCareer : 'Not selected' },
                  { label: 'Roadmap Stages Completed', value: `${progress.career.completedStages} / ${progress.career.totalStages}` },
                  { label: 'Skills Completed', value: `${progress.career.completedSkills} / ${progress.career.totalSkills}` },
                ]}
              />
              <SectionCard
                icon={<Code2 className="h-5 w-5" />}
                title="CoreCode"
                percentage={progress.corecode.percentage}
                items={[
                  { label: 'Programs Written', value: String(progress.corecode.programsWritten) },
                  { label: 'Programs Successfully Executed', value: String(progress.corecode.programsExecuted) },
                  { label: 'Coding Challenges Completed', value: String(progress.corecode.challengesCompleted) },
                ]}
              />
              <SectionCard
                icon={<FlaskConical className="h-5 w-5" />}
                title="CoreLab"
                percentage={progress.corelab.percentage}
                items={[
                  { label: 'Lab Projects Completed', value: `${progress.corelab.projectsCompleted} / ${progress.corelab.totalProjects}` },
                  { label: 'Circuits Connected', value: String(progress.corelab.circuitsConnected) },
                  { label: 'Projects Tested Successfully', value: String(progress.corelab.projectsTested) },
                ]}
              />
              <SectionCard
                icon={<Rocket className="h-5 w-5" />}
                title="Corepreneur"
                percentage={progress.corepreneur.percentage}
                items={[
                  { label: 'Modules Completed', value: `${progress.corepreneur.modulesCompleted} / ${progress.corepreneur.totalModules}` },
                  { label: 'Startup Activities Completed', value: String(progress.corepreneur.activitiesCompleted) },
                ]}
              />
              <SectionCard
                icon={<GraduationCap className="h-5 w-5" />}
                title="AI Opportunity Finder"
                percentage={progress.opportunities.percentage}
                items={[
                  { label: 'Opportunities Saved', value: String(progress.opportunities.saved) },
                  { label: 'Applications Marked', value: String(progress.opportunities.applied) },
                  { label: 'Applications Completed', value: String(progress.opportunities.completed) },
                ]}
              />

              {/* Career path visual */}
              {progress.career.selectedCareer && (
                <div className="rounded-2xl border border-mist-200 bg-white p-6 shadow-card">
                  <div className="mb-4 flex items-center gap-2.5">
                    {(() => {
                      const Icon = CAREER_ICONS[progress.career.selectedCareer] ?? Cpu;
                      return <Icon className="h-5 w-5 text-teal-600" />;
                    })()}
                    <h3 className="font-display text-lg font-bold text-navy-900">Your Career Path</h3>
                  </div>
                  <p className="text-sm font-semibold text-navy-700">
                    {CAREER_LABELS[progress.career.selectedCareer] ?? progress.career.selectedCareer}
                  </p>
                  <div className="mt-4 space-y-2">
                    {progress.career.totalStages > 0 && (
                      <div className="flex items-center gap-2 text-sm text-navy-600">
                        <CheckCircle2 className="h-4 w-4 text-teal-500" />
                        {progress.career.completedStages} of {progress.career.totalStages} roadmap stages complete
                      </div>
                    )}
                    {progress.career.totalSkills > 0 && (
                      <div className="flex items-center gap-2 text-sm text-navy-600">
                        <CheckCircle2 className="h-4 w-4 text-teal-500" />
                        {progress.career.completedSkills} of {progress.career.totalSkills} skills completed
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-mist-200 bg-white p-10 text-center shadow-card">
            <p className="text-sm font-medium text-navy-400">Could not load progress data. Please try again.</p>
          </div>
        )}
      </main>
    </div>
  );
}

function SectionCard({
  icon,
  title,
  percentage,
  items,
}: {
  icon: React.ReactNode;
  title: string;
  percentage: number;
  items: { label: string; value: string }[];
}) {
  return (
    <div className="rounded-2xl border border-mist-200 bg-white p-6 shadow-card">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="text-teal-600">{icon}</span>
          <h3 className="font-display text-lg font-bold text-navy-900">{title}</h3>
        </div>
        <span className="font-display text-xl font-bold text-teal-600">{percentage}%</span>
      </div>
      <div className="mb-4 h-2.5 overflow-hidden rounded-full bg-mist-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-teal-500 to-navy-600 transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.label} className="flex items-center justify-between text-sm">
            <span className="text-navy-500">{item.label}</span>
            <span className="font-semibold text-navy-700">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
