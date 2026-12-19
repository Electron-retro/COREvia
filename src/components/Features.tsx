import { features } from '@/lib/nav';

export default function Features() {
  return (
    <section id="features" className="bg-mist-100 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-600">
            Platform Features
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
            Everything you need to grow
          </h2>
          <p className="mt-4 text-base leading-relaxed text-navy-600">
            From choosing a direction to putting real projects in your portfolio.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.id}
                className="group flex flex-col rounded-2xl border border-mist-200 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-teal-300 hover:shadow-cardHover"
              >
                <div
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${f.accent} text-white`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-navy-900">
                  {f.name}
                </h3>
                <span className="mt-1 text-xs font-semibold text-teal-700">
                  {f.tagline}
                </span>
                <p className="mt-3 text-sm leading-relaxed text-navy-600">
                  {f.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
