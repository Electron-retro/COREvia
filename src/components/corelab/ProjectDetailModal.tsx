import {
  X,
  Target,
  ListChecks,
  Package,
  CircuitBoard,
  Play,
} from 'lucide-react';
import type { SandboxProject } from '@/lib/corelab-sandbox/types';
import { SchematicSVG } from './SchematicSVG';

export function ProjectDetailModal({
  project,
  onClose,
  onStart,
}: {
  project: SandboxProject;
  onClose: () => void;
  onStart: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-navy-900/60 p-4 backdrop-blur-sm sm:p-8">
      <div className="relative my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-mist-200 px-6 py-5">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-700">
                {project.badge}
              </span>
              <span className="text-xs font-semibold text-navy-400">{project.level}</span>
            </div>
            <h2 className="font-display text-xl font-bold text-navy-900">{project.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-navy-400 hover:bg-mist-100 hover:text-navy-700"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[60vh] space-y-6 overflow-y-auto px-6 py-5">
          {/* Objective */}
          <section>
            <div className="mb-2 flex items-center gap-2">
              <Target className="h-4 w-4 text-teal-600" />
              <h3 className="text-sm font-bold uppercase tracking-wide text-navy-500">
                Project Objective
              </h3>
            </div>
            <p className="text-sm leading-relaxed text-navy-700">{project.objective}</p>
            {project.skills?.length > 0 && (
              <>
                <h4 className="mb-2 mt-4 text-xs font-bold uppercase tracking-wide text-navy-400">
                  Skills You Will Build
                </h4>
                <div className="flex flex-wrap gap-2">
                  {project.skills.map((skill, i) => (
                    <span
                      key={i}
                      className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </>
            )}
          </section>

          {/* Steps */}
          <section>
            <div className="mb-2 flex items-center gap-2">
              <ListChecks className="h-4 w-4 text-teal-600" />
              <h3 className="text-sm font-bold uppercase tracking-wide text-navy-500">
                Step-by-Step Procedure
              </h3>
            </div>
            <ol className="space-y-2">
              {project.steps.map((step, i) => (
                <li key={i} className="flex gap-3 text-sm text-navy-700">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-100 text-xs font-bold text-teal-700">
                    {i + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* BOM */}
          <section>
            <div className="mb-2 flex items-center gap-2">
              <Package className="h-4 w-4 text-teal-600" />
              <h3 className="text-sm font-bold uppercase tracking-wide text-navy-500">
                Required Components
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {project.bom.map((item, i) => (
                <span
                  key={i}
                  className="rounded-lg border border-mist-200 bg-mist-50 px-3 py-1.5 text-xs font-medium text-navy-600"
                >
                  {item}
                </span>
              ))}
            </div>
          </section>

          {/* Schematic */}
          <section>
            <div className="mb-2 flex items-center gap-2">
              <CircuitBoard className="h-4 w-4 text-teal-600" />
              <h3 className="text-sm font-bold uppercase tracking-wide text-navy-500">
                Circuit Blueprint
              </h3>
            </div>
            <div className="rounded-xl border border-mist-200 bg-mist-50 p-4">
              <SchematicSVG schematic={project.schematic} />
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="border-t border-mist-200 px-6 py-4">
          <button
            onClick={onStart}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-navy-800 to-teal-700 px-6 py-3 text-base font-bold text-white shadow-lg transition-all hover:shadow-xl hover:from-navy-900 hover:to-teal-800"
          >
            <Play className="h-5 w-5" />
            Start Project
          </button>
        </div>
      </div>
    </div>
  );
}
