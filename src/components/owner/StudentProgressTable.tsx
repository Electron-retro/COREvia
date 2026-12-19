import { useMemo, useState } from 'react';
import { Download, Search, Users } from 'lucide-react';
import type { OwnerStudentProgress } from '@/lib/admin-portfolio';
import { careerPaths } from '@/lib/nav';
import { downloadStudentStatsCsv } from '@/lib/owner-export';

const CAREER_NAMES: Record<string, string> = Object.fromEntries(careerPaths.map((cp) => [cp.key, cp.name]));

const STATUS_LABELS: Record<OwnerStudentProgress['account_status'], string> = {
  active: 'Active',
  unverified: 'Unverified',
  suspended: 'Suspended',
};

const STATUS_STYLES: Record<OwnerStudentProgress['account_status'], string> = {
  active: 'bg-teal-50 text-teal-700',
  unverified: 'bg-amber-50 text-amber-700',
  suspended: 'bg-red-50 text-red-700',
};

function formatDate(value: string | null): string {
  if (!value) return 'Never';
  return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function StudentProgressTable({ students }: { students: OwnerStudentProgress[] }) {
  const [query, setQuery] = useState('');
  const [careerFilter, setCareerFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      if (careerFilter !== 'all' && (s.preferred_career ?? 'none') !== careerFilter) return false;
      if (statusFilter !== 'all' && s.account_status !== statusFilter) return false;
      if (!q) return true;
      return (
        (s.full_name ?? '').toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        (CAREER_NAMES[s.preferred_career ?? ''] ?? '').toLowerCase().includes(q)
      );
    });
  }, [students, query, careerFilter, statusFilter]);

  const selectClass = 'rounded-lg border border-mist-200 bg-mist-50 px-3 py-2 text-sm text-navy-900 outline-none focus:border-teal-500';

  return (
    <section className="rounded-2xl border border-mist-200 bg-white shadow-card">
      <div className="space-y-3 border-b border-mist-200 px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-navy-900">Student Management</h2>
          <button
            onClick={() => downloadStudentStatsCsv(filtered)}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy-700 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, email, career..."
              className="w-full rounded-lg border border-mist-200 bg-mist-50 py-2 pl-9 pr-3 text-sm text-navy-900 outline-none focus:border-teal-500"
            />
          </div>
          <select aria-label="Filter by career" value={careerFilter} onChange={(e) => setCareerFilter(e.target.value)} className={selectClass}>
            <option value="all">All careers</option>
            {careerPaths.map((cp) => (
              <option key={cp.key} value={cp.key}>{cp.name}</option>
            ))}
            <option value="none">Not selected</option>
          </select>
          <select aria-label="Filter by status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={selectClass}>
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="unverified">Unverified</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <Users className="mx-auto mb-3 h-10 w-10 text-navy-200" />
          <p className="text-sm font-medium text-navy-400">
            {students.length === 0 ? 'No registered students yet.' : 'No students match your search or filters.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-sm">
            <thead>
              <tr className="border-b border-mist-200 bg-mist-50">
                {['Student', 'Career Path', 'Registered', 'Last Login', 'Status', 'Career Stages', 'Lessons', 'Quizzes Passed', 'CoreCode', 'CoreLab', 'COREpreneur', 'Opportunities'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-navy-400">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.user_id} className="border-b border-mist-100 transition-colors hover:bg-mist-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-navy-700">{s.full_name || <span className="text-navy-300">Name not set</span>}</p>
                    <p className="text-xs text-navy-400">{s.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    {s.preferred_career ? (
                      <span className="inline-flex rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-teal-700">
                        {CAREER_NAMES[s.preferred_career] ?? s.preferred_career}
                      </span>
                    ) : (
                      <span className="text-xs text-navy-400">Not selected</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-navy-500">{formatDate(s.joined_at)}</td>
                  <td className="px-4 py-3 text-xs text-navy-500">{formatDate(s.last_active_at)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${STATUS_STYLES[s.account_status]}`}>
                      {STATUS_LABELS[s.account_status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-navy-900">{s.career_stages}</td>
                  <td className="px-4 py-3 font-semibold text-navy-900">{s.lessons_completed}</td>
                  <td className="px-4 py-3 font-semibold text-navy-900">{s.quizzes_passed}</td>
                  <td className="px-4 py-3 font-semibold text-navy-900">{s.corecode_programs}</td>
                  <td className="px-4 py-3 font-semibold text-navy-900">{s.corelab_projects}</td>
                  <td className="px-4 py-3 font-semibold text-navy-900">{s.corepreneur_activities}</td>
                  <td className="px-4 py-3 font-semibold text-navy-900">{s.opportunities_tracked}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="border-t border-mist-200 px-5 py-3 text-xs text-navy-400">
        Showing {filtered.length} of {students.length} students
      </div>
    </section>
  );
}
