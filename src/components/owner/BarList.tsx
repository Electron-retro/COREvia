export default function BarList({ items, emptyText }: { items: { label: string; value: number }[]; emptyText?: string }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  if (items.length === 0) return <p className="text-sm text-navy-400">{emptyText ?? 'No data yet.'}</p>;
  return (
    <ul className="space-y-4">
      {items.map((item) => {
        const pct = Math.round((item.value / max) * 100);
        return (
          <li key={item.label}>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className="font-medium text-navy-700">{item.label}</span>
              <span className="font-display font-bold text-navy-900">{item.value}</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-mist-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-500 to-teal-400 transition-all duration-700 ease-out"
                style={{ width: `${pct}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
