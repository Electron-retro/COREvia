import type { ReactNode } from 'react';
import { BookOpen, Code2, FlaskConical, Rocket, Target, Trophy } from 'lucide-react';
import type { OwnerOverview, OwnerStudentProgress } from '@/lib/admin-portfolio';

export default function FeatureAnalyticsSection({ overview, students }: { overview: OwnerOverview; students: OwnerStudentProgress[] }) {
  const n = students.length;
  const sum = (pick: (s: OwnerStudentProgress) => number) => students.reduce((acc, s) => acc + pick(s), 0);
  const avg = (pick: (s: OwnerStudentProgress) => number) => (n === 0 ? '0' : (sum(pick) / n).toFixed(1));
  const learnersWithQuiz = students.filter((s) => s.quizzes_passed > 0).length;

  return (
    <section className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <UsagePanel
          icon={<Code2 className="h-5 w-5" />}
          title="CoreCode"
          students={overview.corecode.students}
          rows={[
            ['Programs saved', overview.corecode.programs],
            ['Code runs', overview.corecode.runs],
            ['Runs with errors', overview.corecode.runs_with_errors],
          ]}
        />
        <UsagePanel
          icon={<FlaskConical className="h-5 w-5" />}
          title="CoreLab"
          students={overview.corelab.students}
          rows={[['Projects saved', overview.corelab.projects]]}
        />
        <UsagePanel
          icon={<Rocket className="h-5 w-5" />}
          title="COREpreneur"
          students={overview.corepreneur.students}
          rows={[['Activities completed', overview.corepreneur.activities]]}
        />
        <UsagePanel
          icon={<Target className="h-5 w-5" />}
          title="Opportunity Finder"
          students={overview.opportunity_finder.students}
          rows={[
            ['Saved', overview.opportunity_finder.saved],
            ['Applied', overview.opportunity_finder.applied],
            ['Completed', overview.opportunity_finder.completed],
          ]}
        />
      </div>

      <div className="rounded-2xl border border-mist-200 bg-white p-6 shadow-card">
        <h2 className="mb-4 font-display text-lg font-bold text-navy-900">Learning Progress</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <ProgressTile icon={<BookOpen className="h-4 w-4" />} label="Lessons completed" value={sum((s) => s.lessons_completed)} sub={`${avg((s) => s.lessons_completed)} per student`} />
          <ProgressTile icon={<Trophy className="h-4 w-4" />} label="Quizzes passed" value={sum((s) => s.quizzes_passed)} sub={`${learnersWithQuiz} students passed at least one`} />
          <ProgressTile icon={<Target className="h-4 w-4" />} label="Career stages started" value={sum((s) => s.career_stages)} sub={`${avg((s) => s.career_stages)} per student`} />
          <ProgressTile icon={<Rocket className="h-4 w-4" />} label="Students in any feature" value={students.filter((s) => s.corecode_programs + s.corelab_projects + s.corepreneur_activities + s.opportunities_tracked > 0).length} sub={`of ${n} registered`} />
        </div>
      </div>
    </section>
  );
}

function ProgressTile({ icon, label, value, sub }: { icon: ReactNode; label: string; value: number; sub: string }) {
  return (
    <div className="rounded-xl border border-mist-200 bg-mist-50 p-4">
      <div className="mb-2 flex items-center gap-2 text-teal-700">
        {icon}
        <span className="text-xs font-semibold text-navy-500">{label}</span>
      </div>
      <p className="font-display text-2xl font-bold text-navy-900">{value}</p>
      <p className="mt-1 text-xs text-navy-400">{sub}</p>
    </div>
  );
}

function UsagePanel({ icon, title, students, rows }: { icon: ReactNode; title: string; students: number; rows: [string, number][] }) {
  return (
    <div className="rounded-2xl border border-mist-200 bg-white p-5 shadow-card">
      <div className="mb-3 flex items-center gap-2 text-teal-700">
        {icon}
        <span className="font-display text-sm font-bold text-navy-900">{title}</span>
      </div>
      <p className="text-xs text-navy-500">
        <span className="font-display text-xl font-bold text-navy-900">{students}</span> students used this
      </p>
      <ul className="mt-3 space-y-1.5 border-t border-mist-100 pt-3">
        {rows.map(([label, value]) => (
          <li key={label} className="flex items-center justify-between text-xs">
            <span className="text-navy-500">{label}</span>
            <span className="font-semibold text-navy-900">{value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
