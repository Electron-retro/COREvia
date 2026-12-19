import { Activity, BarChart3, Compass, LayoutDashboard, MessageSquare, Users } from 'lucide-react';

export type AdminSection = 'overview' | 'students' | 'careers' | 'features' | 'feedback';

const SECTIONS: { id: AdminSection; label: string; icon: typeof Users }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'careers', label: 'Career Analytics', icon: Compass },
  { id: 'features', label: 'Feature Analytics', icon: BarChart3 },
  { id: 'feedback', label: 'Feedback & Ratings', icon: MessageSquare },
];

export default function AdminSidebar({ active, onChange }: { active: AdminSection; onChange: (s: AdminSection) => void }) {
  return (
    <aside className="lg:w-60 lg:shrink-0">
      <nav aria-label="Admin sections" className="sticky top-4 flex gap-1 overflow-x-auto rounded-2xl border border-mist-200 bg-white p-2 shadow-card lg:flex-col lg:overflow-visible">
        {SECTIONS.map((s) => {
          const selected = s.id === active;
          return (
            <button
              key={s.id}
              onClick={() => onChange(s.id)}
              aria-current={selected ? 'page' : undefined}
              className={`inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-all duration-200 ${
                selected ? 'bg-navy-700 text-white shadow-md' : 'text-navy-600 hover:bg-mist-100 hover:text-navy-900'
              }`}
            >
              <s.icon className="h-4 w-4" />
              {s.label}
            </button>
          );
        })}
        <div className="mt-2 hidden items-center gap-2 rounded-xl bg-teal-50 px-3.5 py-2.5 text-xs font-medium text-teal-700 lg:flex">
          <Activity className="h-3.5 w-3.5" />
          Auto-refreshes every minute
        </div>
      </nav>
    </aside>
  );
}
