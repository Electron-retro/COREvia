import { useEffect, useRef } from 'react';
import { CheckCircle2, Loader2, Terminal, XCircle } from 'lucide-react';
import type { TerminalLine, TerminalTone } from '@/lib/corecode-languages';

type Props = {
  lines: TerminalLine[];
  status: 'idle' | 'running' | 'success' | 'error';
  exitCode: number | null;
  idleMessage: string;
  runningMessage: string;
};

const TONE_CLASS: Record<TerminalTone, string> = {
  info: 'text-slate-200',
  success: 'font-semibold text-emerald-300',
  warning: 'text-amber-300',
  error: 'text-rose-300',
  muted: 'text-slate-500',
};

export default function TerminalOutput({ lines, status, exitCode, idleMessage, runningMessage }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [lines]);

  return (
    <section className="overflow-hidden rounded-2xl border border-mist-200 bg-white shadow-card">
      <div className="flex items-center justify-between border-b border-mist-200 bg-mist-50 px-4 py-3">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-navy-600" />
          <span className="font-display text-sm font-bold text-navy-900">Terminal</span>
        </div>
        <div className="flex items-center gap-2">
          {status === 'success' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700">
              <CheckCircle2 className="h-3 w-3" />
              Success
            </span>
          )}
          {status === 'error' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
              <XCircle className="h-3 w-3" />
              Error
            </span>
          )}
          {exitCode !== null && <span className="text-xs text-navy-400">exit code: {exitCode}</span>}
        </div>
      </div>

      <div
        ref={scrollRef}
        className="min-h-[160px] max-h-[320px] overflow-auto bg-[#0d1b2a] px-4 py-4 font-mono text-[13px] leading-6"
      >
        {status === 'idle' && lines.length === 0 && <p className="text-slate-500">{idleMessage}</p>}
        {status === 'running' && (
          <div className="flex items-center gap-2 text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin" />
            {runningMessage}
          </div>
        )}
        {lines.map((line, i) => (
          <div key={i} className={`whitespace-pre-wrap break-words ${TONE_CLASS[line.tone]}`}>
            {line.text || '\u00a0'}
          </div>
        ))}
      </div>
    </section>
  );
}
