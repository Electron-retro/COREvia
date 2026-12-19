import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Volume2,
  Captions,
  Sparkles,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import type { Lesson } from '@/lib/curriculum';
import { SlideIllustration } from './SlideIllustration';
import type { IllustrationKind } from './SlideIllustration';

type BadgeKind = 'c' | 'verilog' | 'pcb' | 'concept';

type Slide = {
  visualTitle: string;
  badge: { text: string; kind: BadgeKind };
  pointLabel: string;
  sentences: string[];
  illustration: IllustrationKind;
  isOutro?: boolean;
};

// One cue = one spoken sentence on one slide. Slides never advance on a timer;
// the voice finishing is what moves the lesson forward.
type Cue = {
  slideIdx: number;
  sentIdx: number;
  text: string;
  startMs: number;
  durationMs: number;
};

const VERilog_SIGNALS = /\b(always|posedge|negedge|module|endmodule|wire|reg|assign|initial|begin|end)\b|<=/;
const C_SIGNALS = /\b(printf|scanf|pinMode|digitalWrite|uint8_t|uint16_t|uint32_t|int8_t|volatile|void|static|while|for|return|struct|typedef)\b|<<|>>|&=|\|=|\^=/;
const PCB_SIGNALS = /\b(decoupling|bypass|capacitor|resistor|inductor|impedance|reactance|netlist|footprint|KiCad|ERC|Gerber|solder|copper|via|trace|pad|ground|VDD|GND|V = I|KVL|KCL|Ohm)\b/i;

function detectKind(text: string): BadgeKind {
  if (VERilog_SIGNALS.test(text)) return 'verilog';
  if (C_SIGNALS.test(text)) return 'c';
  if (PCB_SIGNALS.test(text)) return 'pcb';
  return 'concept';
}

const BADGE_STYLES: Record<BadgeKind, string> = {
  c: 'border-amber-500 bg-amber-100 text-amber-800',
  verilog: 'border-sky-500 bg-sky-100 text-sky-800',
  pcb: 'border-emerald-500 bg-emerald-100 text-emerald-800',
  concept: 'border-teal-500 bg-teal-100 text-teal-800',
};

const BADGE_LABEL: Record<BadgeKind, string> = {
  c: 'C / Embedded C',
  verilog: 'Verilog / HDL',
  pcb: 'PCB Design',
  concept: 'Key Concept',
};

// Strip every Markdown symbol so the board and the voice read cleanly.
function stripMarkdown(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, (m) => m.replace(/```/g, ''))
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^[-*+]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitSentences(text: string): string[] {
  return (
    text.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g)?.map((s) => s.trim()).filter(Boolean) ?? [text]
  );
}

// Group a note's sentences into board-sized points (max 2 sentences per slide).
function chunkPoints(sentences: string[], max: number): string[][] {
  const groups: string[][] = [];
  for (let i = 0; i < sentences.length; i += max) {
    groups.push(sentences.slice(i, i + max));
  }
  return groups;
}

function deriveTitle(text: string): string {
  const lower = text.toLowerCase();
  if (lower.startsWith('key terms')) return 'Key Terms';
  if (lower.startsWith('example')) return 'Worked Example';
  if (lower.startsWith('essential skill')) return 'Practical Skill';
  if (lower.startsWith('summary')) return 'Wrap-Up';
  if (lower.startsWith('block diagram')) return 'Block Diagram';
  if (lower.startsWith('project goal')) return 'Project Goal';
  const stepMatch = lower.match(/^step (\d+)/);
  if (stepMatch) return `Step ${stepMatch[1]}`;

  const head = text.split(/\s+[—–-]\s|:\s/)[0];
  const words = head.split(/\s+/).slice(0, 6).join(' ');
  return words.replace(/[.,;]$/, '');
}

function deriveBadge(text: string): { text: string; kind: BadgeKind } {
  const m = text.match(/`([^`]+)`/);
  if (m) return { text: clampBadge(m[1]), kind: detectKind(m[1]) };

  const lower = text.toLowerCase();
  if (lower.startsWith('key terms')) {
    const after = text.slice(text.indexOf(':') + 1).trim();
    const firstTerm = after.split(/[,(]/)[0].trim();
    return { text: clampBadge(firstTerm, 24), kind: 'concept' };
  }

  const keywords = text.match(/\b(flip-flop|counter|state machine|FSM|multiplexer|decoder|register|capacitor|inductor|resistor|pointer|array|volatile|interrupt|timer|ADC|DAC|clock|synthesis|testbench|netlist|footprint|voltage divider|Ohm|Kirchhoff|DeMorgan|K-map|Boolean|gate|metastability|setup time|hold time)\b/i);
  if (keywords) return { text: clampBadge(keywords[0], 24), kind: detectKind(keywords[0]) };

  return { text: clampBadge(deriveTitle(text), 24), kind: 'concept' };
}

function clampBadge(text: string, max = 28): string {
  const clean = text.replace(/`/g, '').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(' ') > 12 ? cut.lastIndexOf(' ') : max) + '…';
}

// A short mentor-style lead-in per note type; the body stays the note's exact words.
function leadInFor(text: string): string {
  const lower = text.toLowerCase();
  if (lower.startsWith('key terms')) return 'Here are the terms you will hear over and over in industry.';
  if (lower.startsWith('example')) return 'Let me walk you through a concrete example.';
  if (lower.startsWith('essential skill')) return 'Now, the skill you actually need on the bench.';
  if (lower.startsWith('summary')) return 'To wrap up.';
  if (lower.startsWith('block diagram')) return 'Picture this layout.';
  if (lower.startsWith('project goal')) return 'The project goal.';
  if (/^step \d/.test(lower)) return '';
  return 'Here is the idea.';
}

function buildSlides(lesson: Lesson): Slide[] {
  const slides: Slide[] = [];
  // Defensive parsing: never crash on missing or malformed lesson data.
  const notes = (lesson?.notes ?? []).filter((n): n is string => typeof n === 'string' && n.trim().length > 0);
  const quiz = (lesson?.quiz ?? []).filter((q) => !!q && typeof q.explanation === 'string');
  const lessonName = (lesson?.title ?? 'This lesson').replace(/^Lesson \d+:\s*/, '');

  // Opening slide names the lesson topic only — no generic "what you will learn".
  slides.push({
    visualTitle: lessonName,
    badge: { text: lessonName.slice(0, 32), kind: 'concept' },
    pointLabel: 'Lesson Topic',
    sentences: [`This lesson is ${lessonName}.`],
    illustration: 'concept',
  });

  // Every note becomes one or more slides; every sentence is spoken in full.
  notes.forEach((n) => {
    const clean = stripMarkdown(n);
    const sentences = splitSentences(clean);
    const lead = leadInFor(n);
    const groups = chunkPoints(sentences, 2);
    const title = deriveTitle(n);
    const kind = detectKind(n) as IllustrationKind;
    const badge = deriveBadge(n);

    groups.forEach((group, gi) => {
      const spoken = gi === 0 && lead ? [lead, ...group] : group;
      slides.push({
        visualTitle: title,
        badge,
        pointLabel: groups.length > 1 ? `Point ${gi + 1} of ${groups.length}` : 'Key Point',
        sentences: spoken,
        illustration: kind,
      });
    });
  });

  // Quiz takeaways are explained in full, sentence by sentence.
  quiz.forEach((q) => {
    const clean = stripMarkdown(q.explanation);
    const sentences = splitSentences(`Quick check, and here is the takeaway. ${clean}`);
    const groups = chunkPoints(sentences, 2);

    groups.forEach((group, gi) => {
      slides.push({
        visualTitle: 'Key Takeaway',
        badge: deriveBadge(q.explanation),
        pointLabel: groups.length > 1 ? `Point ${gi + 1} of ${groups.length}` : 'Key Takeaway',
        sentences: group,
        illustration: detectKind(q.explanation) as IllustrationKind,
      });
    });
  });

  // Outro is its own final slide, spoken once, only after everything above finishes.
  slides.push({
    visualTitle: 'Learn, Build, and Grow with COREvia',
    badge: { text: 'COREvia', kind: 'concept' },
    pointLabel: 'COREvia',
    sentences: ['Learn, build, and grow with COREvia.'],
    illustration: 'outro',
    isOutro: true,
  });

  return slides;
}

const MS_PER_WORD = 430; // tuned for rate 0.94
const SENTENCE_PAUSE_MS = 180;

function estimateSentenceMs(sentence: string): number {
  const words = sentence.split(/\s+/).filter(Boolean).length;
  return Math.max(1600, words * MS_PER_WORD) + SENTENCE_PAUSE_MS;
}

function buildCues(slides: Slide[]): Cue[] {
  const cues: Cue[] = [];
  let t = 0;
  slides.forEach((s, slideIdx) => {
    (s.sentences ?? []).forEach((sentence, sentIdx) => {
      const durationMs = estimateSentenceMs(sentence);
      cues.push({ slideIdx, sentIdx, text: sentence, startMs: t, durationMs });
      t += durationMs;
    });
  });
  return cues;
}

function formatTime(ms: number): string {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

const WHITEBOARD_GRID = {
  backgroundColor: '#f8fafc',
  backgroundImage:
    'linear-gradient(rgba(13, 148, 136, 0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(13, 148, 136, 0.07) 1px, transparent 1px)',
  backgroundSize: '28px 28px',
};

export function LessonVideoPlayer({ lesson }: { lesson: Lesson }) {
  const slides = useMemo(() => buildSlides(lesson), [lesson]);
  const cues = useMemo(() => buildCues(slides), [slides]);
  const totalMs = cues.length ? cues[cues.length - 1].startMs + cues[cues.length - 1].durationMs : 0;

  const [cueIdx, setCueIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<1 | 1.5>(1);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [voiceReady, setVoiceReady] = useState(false);
  // Display-only local progress inside the current sentence so the bar moves smoothly.
  const [localMs, setLocalMs] = useState(0);

  const cueIdxRef = useRef(cueIdx);
  const speedRef = useRef(speed);
  const playingRef = useRef(playing);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const tokenRef = useRef(0);
  const cueStartWallRef = useRef(0);
  cueIdxRef.current = cueIdx;
  speedRef.current = speed;
  playingRef.current = playing;

  const cue = cues[Math.min(cueIdx, cues.length - 1)] ?? cues[0];
  const slide = slides[cue?.slideIdx ?? 0];

  // Always hard-cancel speech cleanly — before a new sentence, pause, skip, or unmount.
  function stopSpeech() {
    tokenRef.current += 1;
    window.speechSynthesis?.cancel();
  }

  // Pick the clearest natural voice available in this browser.
  useEffect(() => {
    if (!('speechSynthesis' in window)) {
      setSpeechSupported(false);
      return;
    }
    const pick = () => {
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) return;
      const en = voices.filter((v) => v.lang?.toLowerCase().startsWith('en'));
      const pool = en.length ? en : voices;
      const byPreference = (list: SpeechSynthesisVoice[], needle: string) =>
        list.find((v) => v.name.includes(needle));
      voiceRef.current =
        byPreference(pool, 'Natural') ??
        byPreference(pool, 'Google UK English Female') ??
        byPreference(pool, 'Google US English') ??
        byPreference(pool, 'Google') ??
        byPreference(pool, 'Microsoft Aria') ??
        byPreference(pool, 'Microsoft Jenny') ??
        byPreference(pool, 'Microsoft') ??
        pool[0] ??
        null;
      setVoiceReady(true);
    };
    pick();
    window.speechSynthesis.addEventListener('voiceschanged', pick);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', pick);
  }, []);

  useEffect(() => {
    stopSpeech();
    setCueIdx(0);
    setLocalMs(0);
    setPlaying(false);
    setSpeechSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);
  }, [lesson.id]);

  // Event-driven engine: speak exactly one sentence; onend moves to the next cue.
  // The slide only changes when all of its sentences have finished speaking.
  useEffect(() => {
    if (!playing || !cue) return;
    stopSpeech();
    const myToken = tokenRef.current;
    const utter = new SpeechSynthesisUtterance(cue.text ?? '');
    utter.rate = 0.94 * (speedRef.current === 1.5 ? 1.45 : 1);
    utter.pitch = 1.02;
    if (voiceRef.current) utter.voice = voiceRef.current;
    cueStartWallRef.current = Date.now();

    utter.onend = () => {
      if (tokenRef.current !== myToken || !playingRef.current) return;
      if (cueIdxRef.current + 1 >= cues.length) {
        setLocalMs(cue.durationMs);
        setPlaying(false);
        return;
      }
      setLocalMs(cue.durationMs);
      setCueIdx((i) => i + 1);
    };
    utter.onerror = () => {
      if (tokenRef.current !== myToken || !playingRef.current) return;
      // Never get stuck: on a speech error, keep the lesson moving after a beat.
      window.setTimeout(() => {
        if (tokenRef.current === myToken && playingRef.current) {
          if (cueIdxRef.current + 1 < cues.length) setCueIdx((i) => i + 1);
          else setPlaying(false);
        }
      }, 600);
    };
    window.speechSynthesis.speak(utter);

    return () => stopSpeech();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, cueIdx, speed, voiceReady]);

  // Silent fallback when speech is unavailable: same event flow, timed instead.
  useEffect(() => {
    if (playing && speechSupported) return;
    if (!playing || !cue) return;
    const timer = window.setTimeout(() => {
      if (playingRef.current) {
        if (cueIdxRef.current + 1 < cues.length) setCueIdx((i) => i + 1);
        else setPlaying(false);
      }
    }, cue.durationMs);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, cueIdx, speechSupported]);

  // Display-only smoothing of the progress bar within the current sentence.
  useEffect(() => {
    if (!playing || !cue) return;
    const timer = window.setInterval(() => {
      setLocalMs(Math.min(cue.durationMs, Date.now() - cueStartWallRef.current));
    }, 100);
    return () => window.clearInterval(timer);
  }, [playing, cueIdx, cue]);

  useEffect(() => () => stopSpeech(), []);

  const togglePlay = () => {
    if (playing) {
      stopSpeech();
      setPlaying(false);
    } else {
      if (cueIdx >= cues.length - 1 && localMs >= cue.durationMs) {
        setCueIdx(0);
        setLocalMs(0);
      }
      setPlaying(true);
    }
  };

  // ±10s skip: cleanly cancel speech, jump to the matching sentence cue.
  function skip(deltaSec: number) {
    stopSpeech();
    const target = Math.max(
      0,
      Math.min(totalMs - 1, cue.startMs + localMs + deltaSec * 1000)
    );
    let next = cues.findIndex((c) => target >= c.startMs && target < c.startMs + c.durationMs);
    if (next < 0) next = deltaSec > 0 ? cues.length - 1 : 0;
    setLocalMs(target - cues[next].startMs);
    setCueIdx(next);
  }

  const elapsedMs = cue ? cue.startMs + Math.min(localMs, cue.durationMs) : 0;
  const overallProgress = totalMs > 0 ? Math.min(1, elapsedMs / totalMs) : 0;
  const caption = cue?.text ?? '';

  return (
    <div className="mb-4 overflow-hidden rounded-xl border border-mist-200 bg-white shadow-sm">
      {/* Plain whiteboard slide area */}
      <div className="relative flex aspect-video flex-col items-center justify-center gap-3 px-6 text-center sm:px-10" style={WHITEBOARD_GRID}>
        <div className="absolute left-4 top-3 inline-flex items-center gap-1.5 rounded-full bg-teal-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
          <Sparkles className="h-3 w-3" /> AI Teacher · Slide {(cue?.slideIdx ?? 0) + 1}/{slides.length}
        </div>
        <div className="absolute right-4 top-3 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-teal-700">
          {slide?.pointLabel}
        </div>

        {slide?.isOutro ? (
          <div key={`outro-${cueIdx}`} className="animate-fade-up flex flex-col items-center gap-4">
            <SlideIllustration kind="outro" />
            <p className="bg-gradient-to-r from-teal-600 via-teal-500 to-emerald-600 bg-clip-text text-2xl font-extrabold leading-tight tracking-tight text-transparent sm:text-4xl">
              Learn, Build, and Grow
            </p>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-teal-600 sm:text-base">
              with COREvia
            </p>
          </div>
        ) : (
          slide && (
            <div key={`slide-${cueIdx}`} className="animate-fade-up flex w-full max-w-2xl flex-col items-center gap-3">
              <p className="text-xl font-bold leading-tight tracking-tight text-navy-900 sm:text-2xl">
                {slide.visualTitle}
              </p>

              <SlideIllustration kind={slide.illustration} />

              {/* The slide's exact key points, straight from the lesson notes */}
              <ul className="w-full space-y-1.5 rounded-lg border border-mist-200 bg-white/85 px-4 py-2.5 text-left">
                {(slide.sentences ?? []).map((s, i) => (
                  <li
                    key={i}
                    className={`flex items-start gap-2 text-[11px] leading-snug sm:text-xs ${
                      cue.sentIdx === i && playing ? 'font-semibold text-teal-800' : 'text-navy-700'
                    }`}
                  >
                    <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${cue.sentIdx === i && playing ? 'bg-teal-600' : 'bg-teal-400'}`} />
                    {s}
                  </li>
                ))}
              </ul>

              <div className="flex flex-col items-center gap-1.5">
                <span
                  className={`inline-flex items-center rounded-lg border px-3 py-1 font-mono text-sm font-semibold shadow-sm sm:text-base ${BADGE_STYLES[slide.badge.kind]}`}
                >
                  {slide.badge.text}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-navy-400">
                  {BADGE_LABEL[slide.badge.kind]}
                </span>
              </div>
            </div>
          )
        )}

        {/* Captions: the exact sentence being spoken right now */}
        {captionsOn && playing && caption && (
          <div className="absolute inset-x-6 bottom-3 text-center sm:inset-x-10">
            <span className="inline-block max-w-full rounded bg-navy-900/85 px-2 py-1 text-[11px] leading-snug text-white/95 line-clamp-2">
              {caption}
            </span>
          </div>
        )}
        {!speechSupported && (
          <p className="absolute inset-x-6 bottom-3 text-center text-[11px] text-amber-600">
            Narration is not supported in this browser — slides play silently.
          </p>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2 border-t border-mist-200 bg-white px-3 py-2.5 sm:gap-3 sm:px-4">
        <button
          onClick={togglePlay}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-600 text-white shadow-md transition-colors hover:bg-teal-500"
          aria-label={playing ? 'Pause' : 'Play'}
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
        </button>

        <button
          onClick={() => skip(-10)}
          className="flex shrink-0 items-center gap-0.5 rounded-md border border-mist-300 px-1.5 py-1 text-[11px] font-bold text-navy-700 transition-colors hover:bg-mist-100"
          title="Back 10 seconds"
          aria-label="Back 10 seconds"
        >
          <RotateCcw className="h-3.5 w-3.5" /> 10
        </button>
        <button
          onClick={() => skip(10)}
          className="flex shrink-0 items-center gap-0.5 rounded-md border border-mist-300 px-1.5 py-1 text-[11px] font-bold text-navy-700 transition-colors hover:bg-mist-100"
          title="Forward 10 seconds"
          aria-label="Forward 10 seconds"
        >
          <RotateCw className="h-3.5 w-3.5" /> 10
        </button>

        <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-mist-200">
          <div
            className="h-full rounded-full bg-gradient-to-r from-teal-500 to-teal-600 transition-[width] duration-150 ease-linear"
            style={{ width: `${overallProgress * 100}%` }}
          />
        </div>

        <span className="shrink-0 font-mono text-[10px] font-semibold tabular-nums text-navy-500 sm:text-[11px]">
          {formatTime(elapsedMs)} / {formatTime(totalMs)}
        </span>

        <button
          onClick={() => setSpeed((s) => (s === 1 ? 1.5 : 1))}
          className="shrink-0 rounded-md border border-mist-300 px-2 py-1 text-[11px] font-bold text-navy-700 transition-colors hover:bg-mist-100"
          title="Playback speed"
        >
          {speed}x
        </button>
        <button
          onClick={() => setCaptionsOn((c) => !c)}
          className={`shrink-0 rounded-md border px-2 py-1 transition-colors ${captionsOn ? 'border-teal-500 bg-teal-100 text-teal-700' : 'border-mist-300 text-navy-500 hover:bg-mist-100'}`}
          title="Toggle captions"
        >
          <Captions className="h-3.5 w-3.5" />
        </button>
        <Volume2 className="h-4 w-4 shrink-0 text-navy-400" />
      </div>
    </div>
  );
}
