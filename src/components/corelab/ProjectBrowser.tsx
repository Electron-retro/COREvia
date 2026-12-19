import { useRef } from 'react';
import {
  Cpu,
  CircuitBoard,
  Microchip,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from 'lucide-react';
import type { TrackId, SandboxProject } from '@/lib/corelab-sandbox/types';
import { TRACKS, projectsByTrack } from '@/lib/corelab-sandbox';
import { ComponentBlock } from './ComponentBlock';
import { compDefByType } from '@/lib/corelab-sandbox/component-catalog';

const TRACK_ICONS: Record<TrackId, typeof Cpu> = {
  embedded: Cpu,
  vlsi: Microchip,
  pcb: CircuitBoard,
};

const LEVEL_COLORS: Record<string, string> = {
  Beginner: 'bg-teal-100 text-teal-700',
  Intermediate: 'bg-amber-100 text-amber-700',
  Advanced: 'bg-red-100 text-red-700',
};

export function ProjectBrowser({
  activeTrack,
  onTrackChange,
  onOpenProject,
}: {
  activeTrack: TrackId;
  onTrackChange: (track: TrackId) => void;
  onOpenProject: (project: SandboxProject) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const projects = projectsByTrack(activeTrack);

  const scrollBy = (delta: number) => {
    scrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <div className="w-full">
      {/* Tabs */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {TRACKS.map((track) => {
            const Icon = TRACK_ICONS[track.id];
            const active = track.id === activeTrack;
            return (
              <button
                key={track.id}
                onClick={() => onTrackChange(track.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                  active
                    ? 'bg-navy-900 text-white shadow-lg'
                    : 'bg-white text-navy-600 hover:bg-mist-100 border border-mist-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                {track.title}
              </button>
            );
          })}
        </div>
        <p className="text-sm text-navy-400">
          {TRACKS.find((t) => t.id === activeTrack)?.description}
        </p>
      </div>

      {/* Carousel controls */}
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-lg font-bold text-navy-900">
          {TRACKS.find((t) => t.id === activeTrack)?.title} Projects
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => scrollBy(-300)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-mist-200 bg-white text-navy-600 hover:bg-mist-100 transition-colors"
            aria-label="Scroll left"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => scrollBy(300)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-mist-200 bg-white text-navy-600 hover:bg-mist-100 transition-colors"
            aria-label="Scroll right"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Horizontal scrolling carousel */}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto scroll-smooth pb-4"
        style={{ scrollbarWidth: 'thin' }}
      >
        {projects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            onOpen={() => onOpenProject(project)}
          />
        ))}
      </div>
    </div>
  );
}

function ProjectCard({
  project,
  onOpen,
}: {
  project: SandboxProject;
  onOpen: () => void;
}) {
  const seedDef = project.seedComponents[0] ? compDefByType(project.seedComponents[0].type) : null;

  return (
    <div className="group flex w-[280px] shrink-0 flex-col rounded-2xl border border-mist-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-lg hover:border-teal-300">
      {/* Badge */}
      <div className="mb-3 flex items-center justify-between">
        <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-bold text-teal-700">
          {project.badge}
        </span>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${LEVEL_COLORS[project.level]}`}>
          {project.level}
        </span>
      </div>

      {/* 3D preview block */}
      <div className="mb-4 flex h-24 items-center justify-center rounded-xl bg-gradient-to-br from-mist-50 to-mist-100">
        {seedDef && <ComponentBlock def={seedDef} size="small" />}
      </div>

      {/* Title */}
      <h4 className="mb-2 font-display text-base font-bold leading-snug text-navy-900">
        {project.title}
      </h4>

      {/* BOM count */}
      <p className="mb-4 text-xs text-navy-400">
        {project.bom.length} components required
      </p>

      {/* Button */}
      <button
        onClick={onOpen}
        className="mt-auto inline-flex items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-navy-800 hover:gap-3"
      >
        Open Workspace
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
