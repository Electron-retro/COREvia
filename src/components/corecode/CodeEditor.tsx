import { useMemo, useRef, type KeyboardEvent, type UIEvent } from 'react';
import type { CodeLanguage } from '@/lib/corecode-languages';
import { highlightCode, type HighlightKind } from '@/lib/corecode-highlight';

type Props = {
  value: string;
  onChange: (value: string) => void;
  language: CodeLanguage;
  placeholder?: string;
};

const KIND_CLASS: Record<HighlightKind, string> = {
  plain: 'text-slate-100',
  comment: 'italic text-slate-500',
  string: 'text-emerald-300',
  number: 'text-amber-300',
  keyword: 'font-semibold text-sky-300',
  type: 'text-cyan-200',
  builtin: 'text-teal-300',
  preprocessor: 'text-rose-300',
  register: 'text-orange-300',
};

const TEXT_METRICS = 'px-4 py-4 font-mono text-[13px] leading-6 whitespace-pre';

export default function CodeEditor({ value, onChange, language, placeholder }: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const overlayRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  const segments = useMemo(() => highlightCode(value, language), [value, language]);
  const lineCount = value.split('\n').length;

  const syncScroll = (e: UIEvent<HTMLTextAreaElement>) => {
    const { scrollTop, scrollLeft } = e.currentTarget;
    if (overlayRef.current) {
      overlayRef.current.scrollTop = scrollTop;
      overlayRef.current.scrollLeft = scrollLeft;
    }
    if (gutterRef.current) gutterRef.current.scrollTop = scrollTop;
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Tab') return;
    e.preventDefault();
    const el = e.currentTarget;
    const { selectionStart: start, selectionEnd: end } = el;
    onChange(value.slice(0, start) + '    ' + value.slice(end));
    requestAnimationFrame(() => {
      el.selectionStart = el.selectionEnd = start + 4;
    });
  };

  return (
    <div className="flex h-[340px] overflow-hidden bg-[#0d1b2a] sm:h-[420px]">
      <div
        ref={gutterRef}
        aria-hidden="true"
        className={`w-12 shrink-0 select-none overflow-hidden border-r border-white/5 bg-[#0a1522] px-2 text-right text-slate-500 ${TEXT_METRICS}`}
      >
        {Array.from({ length: lineCount }, (_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </div>

      <div className="relative min-w-0 flex-1">
        <pre
          ref={overlayRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 m-0 overflow-hidden ${TEXT_METRICS}`}
        >
          {segments.map((segment, i) => (
            <span key={i} className={KIND_CLASS[segment.kind]}>
              {segment.text}
            </span>
          ))}
          {' '}
        </pre>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={syncScroll}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          wrap="off"
          placeholder={placeholder}
          aria-label="Code editor"
          style={{ tabSize: 4 }}
          className={`absolute inset-0 h-full w-full resize-none overflow-auto bg-transparent text-transparent caret-sky-300 outline-none placeholder:text-slate-500 ${TEXT_METRICS}`}
        />
      </div>
    </div>
  );
}
