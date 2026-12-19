import { ArrowUpRight } from 'lucide-react';
import { careerPaths, navigate } from '@/lib/nav';

export default function CareerPaths() {
  return (
    <section
      id="careers"
      className="relative bg-white py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-600">
            Career Paths
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
            Choose a track that fits your ambition
          </h2>
          <p className="mt-4 text-base leading-relaxed text-navy-600">
            Each path comes with a structured roadmap and the projects you need to go
            from beginner to job-ready in high-demand electronics fields.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {careerPaths.map((path) => {
            const Icon = path.icon;
            return (
              <article
                key={path.id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-mist-200 bg-mist-100 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:border-teal-400/60 hover:shadow-cardHover"
              >
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={path.image}
                    alt={path.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/40 to-transparent" />
                  <div className="absolute left-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-navy-900/70 text-teal-300 backdrop-blur">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <span className="text-xs font-semibold uppercase tracking-wider text-teal-600">
                    {path.tagline}
                  </span>
                  <h3 className="mt-2 font-display text-xl font-bold text-navy-900">
                    {path.name}
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-navy-600">
                    {path.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {path.skills.map((s) => (
                      <span
                        key={s}
                        className="rounded-md border border-mist-300 bg-white px-2.5 py-1 text-[11px] font-medium text-navy-600"
                      >
                        {s}
                      </span>
                    ))}
                  </div>

                  <button
                    onClick={() => navigate(path.route)}
                    className="group/btn mt-6 inline-flex items-center justify-center gap-1.5 rounded-lg border border-navy-200 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 transition-colors hover:border-teal-500 hover:bg-teal-50"
                  >
                    Explore career
                    <ArrowUpRight className="h-4 w-4 text-teal-600 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
