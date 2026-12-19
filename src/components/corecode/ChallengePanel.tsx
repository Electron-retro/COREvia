import { Target } from 'lucide-react';
import { LANGUAGE_META, LANGUAGE_ORDER } from '@/lib/corecode-languages';
import type { SampleProgram } from '@/lib/corecode-samples';

type Props = {
  challenges: SampleProgram[];
  activeName: string;
  onSelect: (challenge: SampleProgram) => void;
};

export default function ChallengePanel({ challenges, activeName, onSelect }: Props) {
  return (
    <section className="rounded-2xl border border-mist-200 bg-white shadow-card">
      <div className="flex items-center gap-2 border-b border-mist-200 px-4 py-3">
        <Target className="h-4 w-4 text-teal-600" />
        <h2 className="font-display text-sm font-bold text-navy-900">ECE Challenges</h2>
      </div>
      <div className="space-y-3 p-3">
        {LANGUAGE_ORDER.map((lang) => {
          const items = challenges.filter((c) => c.language === lang);
          if (items.length === 0) return null;
          return (
            <div key={lang}>
              <p className="px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-navy-400">
                {LANGUAGE_META[lang].label}
              </p>
              {items.map((challenge) => (
                <button
                  key={challenge.name}
                  onClick={() => onSelect(challenge)}
                  className={`mb-1.5 block w-full rounded-xl border px-3 py-2.5 text-left transition-all last:mb-0 ${
                    activeName === challenge.name
                      ? 'border-teal-500 bg-teal-50'
                      : 'border-mist-200 hover:border-teal-400 hover:bg-mist-50'
                  }`}
                >
                  <span className="block text-sm font-semibold text-navy-900">{challenge.label}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-navy-500">{challenge.description}</span>
                </button>
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
