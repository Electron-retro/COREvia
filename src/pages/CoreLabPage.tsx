import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Code2, FlaskConical, Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { navigate } from '@/lib/nav';
import Logo from '@/components/Logo';
import type { TrackId, SandboxProject } from '@/lib/corelab-sandbox/types';
import { TRACK_BY_ID } from '@/lib/corelab-sandbox';
import { ProjectBrowser } from '@/components/corelab/ProjectBrowser';
import { ProjectDetailModal } from '@/components/corelab/ProjectDetailModal';
import { SandboxWorkspace } from '@/components/corelab/SandboxWorkspace';
import { saveCoreLabProject } from '@/lib/corelab-progress';

type View = 'browse' | 'workspace';

export default function CoreLabPage() {
  const { user, loading } = useAuth();
  const [view, setView] = useState<View>('browse');
  const [activeTrack, setActiveTrack] = useState<TrackId>('embedded');
  const [detailProject, setDetailProject] = useState<SandboxProject | null>(null);
  const [activeProject, setActiveProject] = useState<SandboxProject | null>(null);

  useEffect(() => {
    if (!loading && !user) navigate('/login');
  }, [loading, user]);

  const handleOpenProject = useCallback((project: SandboxProject) => {
    setDetailProject(project);
  }, []);

  const handleStartProject = useCallback(() => {
    if (!detailProject) return;
    setActiveProject(detailProject);
    setDetailProject(null);
    setView('workspace');
  }, [detailProject]);

  const handleBackToBrowse = useCallback(() => {
    setView('browse');
    setActiveProject(null);
  }, []);

  const handleCircuitValidated = useCallback(
    async (project: SandboxProject) => {
      if (!user) return;
      try {
        await saveCoreLabProject(
          user.id,
          project.title,
          project.seedComponents.map((c) => c.type),
          '',
          `Validated: ${project.id}`,
          'Circuit verified successfully',
        );
      } catch {
        /* optional save */
      }
    },
    [user],
  );

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mist-100">
        <Loader2 className="h-7 w-7 animate-spin text-teal-500" />
      </div>
    );
  }

  if (!user) return null;

  // ─── WORKSPACE VIEW ───────────────────────────────────────
  if (view === 'workspace' && activeProject) {
    return (
      <div className="flex min-h-screen flex-col bg-mist-100">
        <header className="border-b border-mist-200 bg-white">
          <div className="mx-auto flex max-w-[1400px] items-center justify-between px-5 py-4 sm:px-8">
            <div className="flex items-center gap-3">
              <Logo />
              <span className="hidden text-sm text-navy-400 sm:inline">/ CoreLab</span>
              <span className="hidden rounded-full bg-teal-100 px-2.5 py-1 text-xs font-bold text-teal-700 sm:inline">
                {activeProject.title}
              </span>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={() => navigate('/corecode')}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-navy-600 hover:bg-mist-100"
              >
                <Code2 className="h-4 w-4" />
                <span className="hidden sm:inline">COREcode</span>
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-navy-600 hover:bg-mist-100"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-3 py-4 sm:px-8 sm:py-6">
          <SandboxWorkspace
            project={activeProject}
            track={activeProject.track}
            onBack={handleBackToBrowse}
            onValidated={handleCircuitValidated}
          />
        </main>
      </div>
    );
  }

  // ─── BROWSE VIEW (default) ────────────────────────────────
  return (
    <div className="flex min-h-screen flex-col bg-mist-100">
      <header className="border-b border-mist-200 bg-white">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="hidden text-sm text-navy-400 sm:inline">/ CoreLab</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => navigate('/corecode')}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-navy-600 hover:bg-mist-100"
            >
              <Code2 className="h-4 w-4" />
              <span className="hidden sm:inline">COREcode</span>
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-navy-600 hover:bg-mist-100"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1400px] flex-1 px-5 py-6 sm:px-8 sm:py-8">
        {/* Hero */}
        <div className="mb-6 flex items-start gap-3">
          <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-navy-600 to-teal-700 text-white shadow-lg">
            <FlaskConical className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900">
              CoreLab — 3D Virtual Simulation Hub
            </h1>
            <p className="mt-1 text-sm text-navy-500">
              Pick an engineering track, explore industry-standard projects, and build circuits in
              the interactive sandbox with real-time error detection.
            </p>
          </div>
        </div>

        {/* Track + project browser */}
        <ProjectBrowser
          activeTrack={activeTrack}
          onTrackChange={setActiveTrack}
          onOpenProject={handleOpenProject}
        />

        {/* Track info card */}
        <div className="mt-6 rounded-xl border border-mist-200 bg-white p-4">
          <h3 className="mb-1 font-display text-sm font-bold text-navy-900">
            {TRACK_BY_ID[activeTrack].title}
          </h3>
          <p className="text-sm text-navy-500">{TRACK_BY_ID[activeTrack].description}</p>
        </div>
      </main>

      {/* Detail modal overlay */}
      {detailProject && (
        <ProjectDetailModal
          project={detailProject}
          onClose={() => setDetailProject(null)}
          onStart={handleStartProject}
        />
      )}
    </div>
  );
}
