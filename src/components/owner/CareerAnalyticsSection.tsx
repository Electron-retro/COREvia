import { Cpu, Layers, Radio, Trophy } from 'lucide-react';
import type { OwnerOverview } from '@/lib/admin-portfolio';
import BarList from './BarList';

export default function CareerAnalyticsSection({ overview }: { overview: OwnerOverview }) {
  const counts = overview.career_counts;
  const careers = [
    { label: 'Embedded Software Engineering', icon: Cpu, value: counts.embedded_software_engineer },
    { label: 'VLSI Design', icon: Layers, value: counts.vlsi_design_engineer },
    { label: 'PCB Design', icon: Radio, value: counts.pcb_design_engineer },
  ];
  const top = [...careers].sort((a, b) => b.value - a.value)[0];
  const hasSelections = top.value > 0;

  return (
    <section className="grid gap-6 lg:grid-cols-3">
      <div className="rounded-2xl border border-mist-200 bg-white p-6 shadow-card lg:col-span-2">
        <h2 className="mb-5 font-display text-lg font-bold text-navy-900">Students by Career Interest</h2>
        <BarList
          items={careers.map((c) => ({ label: c.label, value: c.value }))}
          emptyText="No students have selected a career yet."
        />
        <p className="mt-6 border-t border-mist-100 pt-4 text-xs text-navy-400">
          {counts.none} student{counts.none === 1 ? '' : 's'} have not selected a career path yet.
        </p>
      </div>

      <div className="flex flex-col justify-between rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 to-white p-6 shadow-card">
        <div>
          <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500 text-white">
            <Trophy className="h-5 w-5" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Most Popular Career Path</p>
          <p className="mt-2 font-display text-xl font-bold text-navy-900">
            {hasSelections ? top.label : 'No clear leader yet'}
          </p>
        </div>
        {hasSelections && (
          <p className="mt-4 text-sm text-navy-500">
            <span className="font-display text-2xl font-bold text-navy-900">{top.value}</span> students chose this path.
          </p>
        )}
      </div>
    </section>
  );
}
