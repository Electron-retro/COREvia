import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Loader2, LogOut, RefreshCw, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { navigate } from '@/lib/nav';
import { signOut } from '@/lib/supabase';
import Logo from '@/components/Logo';
import AdminSidebar, { type AdminSection } from '@/components/owner/AdminSidebar';
import OwnerOverviewSection from '@/components/owner/OwnerOverviewSection';
import CareerAnalyticsSection from '@/components/owner/CareerAnalyticsSection';
import FeatureAnalyticsSection from '@/components/owner/FeatureAnalyticsSection';
import StudentProgressTable from '@/components/owner/StudentProgressTable';
import OwnerFeedbackList from '@/components/owner/OwnerFeedbackList';
import {
  getOwnerDailyActivity,
  getOwnerFeedback,
  getOwnerOverview,
  getOwnerStudentProgress,
  type OwnerDailyActivity,
  type OwnerFeedback,
  type OwnerOverview,
  type OwnerStudentProgress,
} from '@/lib/admin-portfolio';

const REFRESH_INTERVAL_MS = 60_000;

const SECTION_TITLES: Record<AdminSection, { title: string; subtitle: string }> = {
  overview: { title: 'Overview', subtitle: 'Platform-wide numbers for registrations, visits, and activity.' },
  students: { title: 'Student Management', subtitle: 'Every registered student with their learning progress and account status.' },
  careers: { title: 'Career Analytics', subtitle: 'Which career paths students are choosing.' },
  features: { title: 'Feature Analytics', subtitle: 'How students use CoreCode, CoreLab, COREpreneur, and Opportunity Finder.' },
  feedback: { title: 'Feedback & Ratings', subtitle: 'Ratings and suggestions submitted by students.' },
};

export default function OwnerDashboardPage() {
  // Access is enforced by <RequireRole role="admin"> in App.tsx and by is_admin() in every RPC.
  const { user } = useAuth();
  const [section, setSection] = useState<AdminSection>('overview');
  const [overview, setOverview] = useState<OwnerOverview | null>(null);
  const [daily, setDaily] = useState<OwnerDailyActivity[]>([]);
  const [students, setStudents] = useState<OwnerStudentProgress[]>([]);
  const [feedback, setFeedback] = useState<OwnerFeedback[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadAll = useCallback(async () => {
    setRefreshing(true);
    try {
      const [o, d, s, f] = await Promise.all([
        getOwnerOverview(),
        getOwnerDailyActivity(30),
        getOwnerStudentProgress(),
        getOwnerFeedback(),
      ]);
      setOverview(o);
      setDaily(d);
      setStudents(s);
      setFeedback(f);
      setDataError(null);
      setLastUpdated(new Date());
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Could not load admin data.');
    } finally {
      setDataLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
    const timer = window.setInterval(loadAll, REFRESH_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [loadAll]);

  if (!user) return null;

  const header = SECTION_TITLES[section];

  return (
    <div className="min-h-screen bg-mist-100">
      <header className="border-b border-mist-200 bg-white">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="rounded-md bg-navy-700 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-white">Admin</span>
          </div>
          <button
            onClick={async () => {
              await signOut();
              navigate('/login');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-navy-600 transition-colors hover:bg-mist-100"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1280px] px-5 py-6 sm:px-8 sm:py-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <AdminSidebar active={section} onChange={setSection} />

          <div className="min-w-0 flex-1 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy-700 text-white shadow-lg">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="font-display text-2xl font-bold text-navy-900">{header.title}</h1>
                  <p className="mt-1 text-sm text-navy-500">{header.subtitle}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {lastUpdated && (
                  <span className="text-xs text-navy-400">
                    Updated {lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                )}
                <button
                  onClick={loadAll}
                  disabled={refreshing}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-mist-200 bg-white px-3 py-2 text-sm font-semibold text-navy-700 transition-colors hover:bg-mist-100 disabled:opacity-60"
                >
                  <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>
            </div>

            {dataError && (
              <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                <div>
                  <p className="text-sm font-bold text-red-800">Some admin data could not be loaded</p>
                  <p className="mt-1 text-sm text-red-700">{dataError}</p>
                </div>
              </div>
            )}

            {dataLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-7 w-7 animate-spin text-teal-500" />
              </div>
            ) : (
              overview && (
                <>
                  {section === 'overview' && <OwnerOverviewSection overview={overview} daily={daily} />}
                  {section === 'students' && <StudentProgressTable students={students} />}
                  {section === 'careers' && <CareerAnalyticsSection overview={overview} />}
                  {section === 'features' && <FeatureAnalyticsSection overview={overview} students={students} />}
                  {section === 'feedback' && <OwnerFeedbackList items={feedback} />}
                </>
              )
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
