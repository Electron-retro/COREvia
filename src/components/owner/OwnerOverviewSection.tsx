import type { ReactNode } from 'react';
import { Activity, Eye, Star, UserCheck, UserPlus, Users, Wifi } from 'lucide-react';
import type { OwnerDailyActivity, OwnerOverview } from '@/lib/admin-portfolio';
import ActivityChart from './ActivityChart';

export default function OwnerOverviewSection({ overview, daily }: { overview: OwnerOverview; daily: OwnerDailyActivity[] }) {
  const avg = overview.feedback.average_rating;
  return (
    <section className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Users className="h-5 w-5" />} label="Registered Students" value={overview.total_accounts} tone="teal" />
        <StatCard icon={<UserCheck className="h-5 w-5" />} label="Active in 7 Days" value={overview.active_7d} sub={`${overview.active_30d} in the last 30 days`} tone="navy" />
        <StatCard icon={<Wifi className="h-5 w-5" />} label="Logged In Now" value={overview.online_now} sub="Sessions in the last 15 minutes" tone="teal" />
        <StatCard icon={<UserPlus className="h-5 w-5" />} label="New Registrations" value={overview.new_7d} sub="Last 7 days" tone="navy" />
        <StatCard icon={<Eye className="h-5 w-5" />} label="Total Platform Visits" value={overview.total_visits} sub={`${overview.visits_7d} in the last 7 days`} tone="teal" />
        <StatCard icon={<Activity className="h-5 w-5" />} label="Completed Profiles" value={overview.completed_profiles} tone="navy" />
        <StatCard icon={<Star className="h-5 w-5 fill-amber-400 text-amber-500" />} label="Average Platform Rating" value={avg !== null ? `${avg} / 5` : 'No ratings yet'} sub={`${overview.feedback.total} feedback submissions`} tone="teal" />
      </div>

      <div className="rounded-2xl border border-mist-200 bg-white p-6 shadow-card">
        <h2 className="mb-4 font-display text-lg font-bold text-navy-900">Visits and Registrations</h2>
        <ActivityChart data={daily} />
      </div>
    </section>
  );
}

function StatCard({ icon, label, value, sub, tone }: { icon: ReactNode; label: string; value: number | string; sub?: string; tone: 'teal' | 'navy' }) {
  const iconBg = tone === 'teal' ? 'bg-teal-50 text-teal-600' : 'bg-navy-50 text-navy-600';
  return (
    <div className="rounded-2xl border border-mist-200 bg-white p-6 shadow-card transition-transform duration-200 hover:-translate-y-0.5">
      <div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl ${iconBg}`}>{icon}</div>
      <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">{label}</p>
      <p className="mt-1 font-display text-3xl font-bold text-navy-900">{value}</p>
      {sub && <p className="mt-1 text-xs text-navy-400">{sub}</p>}
    </div>
  );
}
