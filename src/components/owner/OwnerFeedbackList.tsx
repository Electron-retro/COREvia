import { MessageSquare, Star } from 'lucide-react';
import type { OwnerFeedback } from '@/lib/admin-portfolio';

const CATEGORY_LABELS: Record<string, string> = {
  career_guidance: 'Career Guidance',
  corecode: 'CoreCode',
  corelab: 'CoreLab',
  corepreneur: 'COREpreneur',
  opportunity_finder: 'Opportunity Finder',
  general: 'General',
};

export default function OwnerFeedbackList({ items }: { items: OwnerFeedback[] }) {
  const distribution = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: items.filter((i) => i.rating === stars).length,
  }));
  const maxCount = Math.max(1, ...distribution.map((d) => d.count));

  return (
    <section className="rounded-2xl border border-mist-200 bg-white shadow-card">
      <div className="border-b border-mist-200 px-5 py-4">
        <h2 className="font-display text-lg font-bold text-navy-900">Student Feedback and Ratings</h2>
        <p className="mt-1 text-xs text-navy-400">The 200 most recent submissions.</p>
      </div>

      {items.length > 0 && (
        <div className="grid gap-6 border-b border-mist-200 px-5 py-5 sm:grid-cols-2">
          <ul className="space-y-2">
            {distribution.map((d) => (
              <li key={d.stars} className="flex items-center gap-3 text-xs">
                <span className="w-12 font-semibold text-navy-600">{d.stars} star{d.stars === 1 ? '' : 's'}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-mist-100">
                  <div className="h-full rounded-full bg-amber-400 transition-all duration-700" style={{ width: `${(d.count / maxCount) * 100}%` }} />
                </div>
                <span className="w-6 text-right font-semibold text-navy-900">{d.count}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">Suggestions and reviews</p>
            <p className="mt-1 text-sm text-navy-500">{items.length} written submissions shown below.</p>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <MessageSquare className="mx-auto mb-3 h-10 w-10 text-navy-200" />
          <p className="text-sm font-medium text-navy-400">No feedback has been submitted yet.</p>
        </div>
      ) : (
        <ul className="divide-y divide-mist-100">
          {items.map((item) => (
            <li key={item.id} className="px-5 py-4">
              <div className="mb-2 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-0.5" aria-label={`${item.rating} out of 5 stars`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className={`h-3.5 w-3.5 ${n <= item.rating ? 'fill-amber-400 text-amber-500' : 'text-navy-200'}`} />
                  ))}
                </div>
                <span className="inline-flex rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700">
                  {CATEGORY_LABELS[item.category] ?? item.category}
                </span>
                <span className="text-xs text-navy-400">
                  {new Date(item.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-navy-700">{item.message}</p>
              <p className="mt-2 text-xs text-navy-400">{item.email ?? 'Unknown sender'}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
