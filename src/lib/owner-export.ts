import type { OwnerStudentProgress } from './admin-portfolio';

const COLUMNS: { header: string; value: (s: OwnerStudentProgress) => string | number }[] = [
  { header: 'Name', value: (s) => s.full_name ?? '' },
  { header: 'Email', value: (s) => s.email },
  { header: 'Registered', value: (s) => s.joined_at },
  { header: 'Last Login', value: (s) => s.last_active_at ?? '' },
  { header: 'Career Path', value: (s) => s.preferred_career ?? '' },
  { header: 'Account Status', value: (s) => s.account_status },
  { header: 'Career Stages', value: (s) => s.career_stages },
  { header: 'Lessons Completed', value: (s) => s.lessons_completed },
  { header: 'Quizzes Passed', value: (s) => s.quizzes_passed },
  { header: 'CoreCode Programs', value: (s) => s.corecode_programs },
  { header: 'CoreLab Projects', value: (s) => s.corelab_projects },
  { header: 'COREpreneur Activities', value: (s) => s.corepreneur_activities },
  { header: 'Opportunities Tracked', value: (s) => s.opportunities_tracked },
];

function escapeCsv(raw: string | number): string {
  const text = String(raw);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function downloadStudentStatsCsv(students: OwnerStudentProgress[]): void {
  const lines = [
    COLUMNS.map((c) => c.header).join(','),
    ...students.map((s) => COLUMNS.map((c) => escapeCsv(c.value(s))).join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `corevia-student-stats-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
