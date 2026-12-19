import { AuthProvider, useAuth } from '@/lib/auth';
import { useHashRoute, type Route } from '@/lib/router';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import CareerPaths from '@/components/CareerPaths';
import Features from '@/components/Features';
import Footer from '@/components/Footer';
import AuthForm from '@/pages/AuthForm';
import { ForgotPasswordPage, ResetPasswordPage } from '@/pages/PasswordPages';
import Dashboard from '@/pages/Dashboard';
import CareerDetail from '@/pages/CareerDetail';
import RoadmapPage from '@/pages/RoadmapPage';
import LearnPage from '@/pages/LearnPage';
import CoreCodePage from '@/pages/CoreCodePage';
import CoreLabPage from '@/pages/CoreLabPage';
import OpportunityFinderPage from '@/pages/OpportunityFinderPage';
import COREpreneurPage from '@/pages/COREpreneurPage';
import MyProgressPage from '@/pages/MyProgressPage';
import AboutPage from '@/pages/AboutPage';
import { navigate } from '@/lib/nav';
import { Loader2 } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, type ReactElement } from 'react';
import { recordSiteVisit } from '@/lib/site-visits';

// Admin UI is split into its own chunk so students never download it.
const OwnerDashboardPage = lazy(() => import('@/pages/OwnerDashboardPage'));

function FullPageSpinner() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-mist-100">
      <Loader2 className="h-7 w-7 animate-spin text-teal-500" />
    </div>
  );
}

// Sends each role to its own dashboard. Real data protection stays in the
// database (is_admin() inside every admin RPC); this only controls navigation.
function RequireRole({ role, children }: { role: 'student' | 'admin'; children: ReactElement }) {
  const { user, loading, isAdmin, roleLoading } = useAuth();
  const wrongRole = role === 'admin' ? !isAdmin : isAdmin;

  useEffect(() => {
    if (loading || roleLoading) return;
    if (!user) navigate('/login');
    else if (wrongRole) navigate(isAdmin ? '/owner' : '/dashboard');
  }, [loading, roleLoading, user, wrongRole, isAdmin]);

  if (loading || roleLoading || !user || wrongRole) return <FullPageSpinner />;
  return children;
}

function AppShell() {
  const [route] = useHashRoute();
  const { user, loading } = useAuth();
  const lastVisitKey = useRef<string | null>(null);

  useEffect(() => {
    if (loading) return;
    const key = `${route}:${user?.id ?? 'anon'}`;
    if (lastVisitKey.current === key) return;
    lastVisitKey.current = key;
    recordSiteVisit(route);
  }, [loading, route, user?.id]);

  // Protect auth-required routes
  useEffect(() => {
    if (!loading && !user && (route === 'dashboard' || route === 'roadmap' || route === 'learn' || route === 'corecode' || route === 'corelab' || route === 'opportunities' || route === 'corepreneur' || route === 'my-progress' || route === 'owner')) {
      navigate('/login');
    }
  }, [loading, route, user]);

  if (loading && route !== 'home') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mist-100">
        <Loader2 className="h-7 w-7 animate-spin text-teal-500" />
      </div>
    );
  }

  if (route === 'home') {
    return (
      <div className="min-h-screen bg-white font-sans text-navy-900">
        <Navbar />
        <main>
          <Hero />
          <CareerPaths />
          <Features />
        </main>
        <Footer />
      </div>
    );
  }

  if (route === 'login') return <AuthForm mode="login" />;
  if (route === 'forgot-password') return <ForgotPasswordPage />;
  if (route === 'reset-password') return <ResetPasswordPage />;
  if (route === 'get-started') return <AuthForm mode="signup" />;
  if (route === 'roadmap') return <RequireRole role="student"><RoadmapPage /></RequireRole>;
  if (route === 'learn') return <RequireRole role="student"><LearnPage /></RequireRole>;
  if (route === 'dashboard') return <RequireRole role="student"><Dashboard /></RequireRole>;
  if (route === 'corecode') return <RequireRole role="student"><CoreCodePage /></RequireRole>;
  if (route === 'corelab') return <RequireRole role="student"><CoreLabPage /></RequireRole>;
  if (route === 'opportunities') return <RequireRole role="student"><OpportunityFinderPage /></RequireRole>;
  if (route === 'corepreneur') return <RequireRole role="student"><COREpreneurPage /></RequireRole>;
  if (route === 'my-progress') return <RequireRole role="student"><MyProgressPage /></RequireRole>;
  if (route === 'owner')
    return (
      <RequireRole role="admin">
        <Suspense fallback={<FullPageSpinner />}>
          <OwnerDashboardPage />
        </Suspense>
      </RequireRole>
    );
  if (route === 'about') return <AboutPage />;
  if (route === 'careers-embedded') return <CareerDetail careerId="embedded" />;
  if (route === 'careers-vlsi') return <CareerDetail careerId="vlsi" />;
  if (route === 'careers-pcb') return <CareerDetail careerId="pcb" />;

  return (
    <div className="min-h-screen bg-white font-sans text-navy-900">
      <Navbar />
      <main>
        <Hero />
        <CareerPaths />
        <Features />
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}

export default App;
