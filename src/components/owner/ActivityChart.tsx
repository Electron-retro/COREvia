import type { OwnerDailyActivity } from '@/lib/admin-portfolio';

const WIDTH = 720;
const HEIGHT = 240;
const PAD = { top: 16, bottom: 28, left: 36, right: 8 };

function shortDate(day: string): string {
  return new Date(`${day}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default function ActivityChart({ data }: { data: OwnerDailyActivity[] }) {
  const innerW = WIDTH - PAD.left - PAD.right;
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const max = Math.max(1, ...data.flatMap((d) => [d.visits, d.signups]));
  const slot = data.length > 0 ? innerW / data.length : 0;
  const barW = Math.max(2, slot * 0.36);
  const labelEvery = Math.max(1, Math.ceil(data.length / 6));
  const totalVisits = data.reduce((sum, d) => sum + d.visits, 0);
  const totalSignups = data.reduce((sum, d) => sum + d.signups, 0);
  const gridLines = [0, 0.5, 1].map((f) => ({ y: PAD.top + innerH - f * innerH, value: Math.round(max * f) }));

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 text-xs font-semibold text-navy-500">
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-teal-500" />Visits ({totalVisits})</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-navy-700" />New registrations ({totalSignups})</span>
        </div>
        <span className="text-xs text-navy-400">Last {data.length} days</span>
      </div>

      {data.length === 0 ? (
        <p className="py-16 text-center text-sm text-navy-400">No activity recorded yet.</p>
      ) : (
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full" role="img" aria-label="Daily visits and new registrations">
          {gridLines.map((g) => (
            <g key={g.y}>
              <line x1={PAD.left} x2={WIDTH - PAD.right} y1={g.y} y2={g.y} stroke="#e2e8f0" strokeDasharray="4 4" />
              <text x={PAD.left - 8} y={g.y + 4} textAnchor="end" className="fill-navy-400" fontSize="11">{g.value}</text>
            </g>
          ))}
          {data.map((d, i) => {
            const x = PAD.left + i * slot + slot * 0.12;
            const visitH = (d.visits / max) * innerH;
            const signupH = (d.signups / max) * innerH;
            const baseY = PAD.top + innerH;
            return (
              <g key={d.day} className="group">
                <rect x={x} y={baseY - visitH} width={barW} height={Math.max(visitH, 0)} rx="2" className="fill-teal-500 transition-opacity duration-200 group-hover:opacity-80">
                  <title>{`${shortDate(d.day)}: ${d.visits} visits`}</title>
                </rect>
                <rect x={x + barW + 2} y={baseY - signupH} width={barW} height={Math.max(signupH, 0)} rx="2" className="fill-navy-700 transition-opacity duration-200 group-hover:opacity-80">
                  <title>{`${shortDate(d.day)}: ${d.signups} new registrations`}</title>
                </rect>
                {i % labelEvery === 0 && (
                  <text x={x} y={HEIGHT - 8} fontSize="11" className="fill-navy-400">{shortDate(d.day)}</text>
                )}
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}
