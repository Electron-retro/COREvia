import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import Logo from './Logo';
import { navigate } from '@/lib/nav';

type Props = {
  title: string;
  onBack?: string;
  backLabel?: string;
  actions?: ReactNode;
};

export default function PageHeader({ title, onBack = '/', backLabel = 'Home', actions }: Props) {
  return (
    <header className="sticky top-0 z-40 border-b border-mist-200 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={() => navigate(onBack)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-navy-600 transition-colors hover:bg-mist-100"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">{backLabel}</span>
          </button>
          <div className="hidden h-5 w-px bg-mist-200 sm:block" />
          <Logo className="hidden sm:flex" />
        </div>
        <h1 className="truncate font-display text-base font-bold text-navy-900 sm:text-lg">
          {title}
        </h1>
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      </div>
    </header>
  );
}
