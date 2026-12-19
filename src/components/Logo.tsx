import { Hexagon } from 'lucide-react';

type Props = {
  className?: string;
  showWordmark?: boolean;
  onDark?: boolean;
};

export default function Logo({ className = '', showWordmark = true, onDark = false }: Props) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="relative">
        <Hexagon
          className="h-8 w-8 text-teal-500"
          strokeWidth={2}
          fill="currentColor"
          fillOpacity={0.14}
        />
        <span className="absolute inset-0 flex items-center justify-center text-[13px] font-bold text-teal-500 font-display">
          C
        </span>
      </div>
      {showWordmark && (
        <span
          className={`font-display text-xl font-bold tracking-tight ${
            onDark ? 'text-white' : 'text-navy-900'
          }`}
        >
          CORE<span className="text-teal-500">via</span>
        </span>
      )}
    </div>
  );
}
