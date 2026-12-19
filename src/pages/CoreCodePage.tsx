import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Play,
  Square,
  RotateCcw,
  Eraser,
  Trash2,
  Save,
  FileCode2,
  CheckCircle2,
  XCircle,
  Loader2,
  Code2,
  FilePlus2,
  FolderOpen,
  FlaskConical,
  Lightbulb,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { navigate } from '@/lib/nav';
import Logo from '@/components/Logo';
import CodeEditor from '@/components/corecode/CodeEditor';
import ChallengePanel from '@/components/corecode/ChallengePanel';
import TerminalOutput from '@/components/corecode/TerminalOutput';
import { samplePrograms, defaultProgram, type SampleProgram } from '@/lib/corecode-samples';
import { CORECODE_CHALLENGES } from '@/lib/corecode-challenges';
import {
  LANGUAGE_META,
  LANGUAGE_ORDER,
  terminalLine,
  toCodeLanguage,
  type CodeLanguage,
  type RunOutcome,
  type TerminalLine,
} from '@/lib/corecode-languages';
import { runCProgram, runEmbeddedCProgram, runPythonProgram, runSimulation } from '@/lib/corecode-runner';
import {
  loadCoreCodeProgress,
  saveCoreCodeProgram,
  deleteCoreCodeProgram,
  type CoreCodeProgressRow,
} from '@/lib/corecode-progress';

type RunState = 'idle' | 'running' | 'success' | 'error';
type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

const STARTER_PROGRAMS: SampleProgram[] = [...samplePrograms, ...CORECODE_CHALLENGES];

const RUNNING_MESSAGE: Record<CodeLanguage, string> = {
  c: 'Compiling and running on the server...',
  embedded_c: 'Compiling Embedded C on the server...',
  verilog: 'Compiling module and running testbench...',
  assembly: 'Assembling and executing instructions...',
  python: 'Running on the server with Python 3.13...',
};

const outputText = (lines: TerminalLine[]) => lines.map((line) => line.text).join('\n');

const languageBadgeClass = (language: CodeLanguage) =>
  language === 'c' ? 'bg-teal-100 text-teal-700' : 'bg-navy-100 text-navy-600';

export default function CoreCodePage() {
  const { user, loading } = useAuth();
  const [language, setLanguage] = useState<CodeLanguage>('c');
  const [code, setCode] = useState(defaultProgram.code);
  const [programName, setProgramName] = useState(defaultProgram.name);
  const [programLabel, setProgramLabel] = useState(defaultProgram.label);
  const [runState, setRunState] = useState<RunState>('idle');
  const [lines, setLines] = useState<TerminalLine[]>([]);
  const [exitCode, setExitCode] = useState<number | null>(null);
  const [runCount, setRunCount] = useState(0);
  const [savedPrograms, setSavedPrograms] = useState<CoreCodeProgressRow[]>([]);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [dirty, setDirty] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!loading && !user) navigate('/login');
  }, [loading, user]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      try {
        const data = await loadCoreCodeProgress(user.id);
        if (active) setSavedPrograms(data.saved);
      } catch {
        // Saving is optional
      }
    })();
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const clearOutput = useCallback(() => {
    setLines([]);
    setExitCode(null);
    setRunState('idle');
  }, []);

  const handleCodeChange = useCallback((value: string) => {
    setCode(value);
    setDirty(true);
  }, []);

  const applyStarter = useCallback(
    (item: SampleProgram) => {
      setCode(item.code);
      setLanguage(item.language);
      setProgramName(item.name);
      setProgramLabel(item.label);
      clearOutput();
      setDirty(false);
    },
    [clearOutput]
  );

  const loadSaved = useCallback((row: CoreCodeProgressRow) => {
    const restored: TerminalLine[] = row.last_output
      ? row.last_output.split('\n').map((text) => terminalLine(text, 'info'))
      : [];
    if (row.had_error) restored.push(terminalLine('Previous run had an error.', 'error'));
    setCode(row.code);
    setLanguage(toCodeLanguage(row.language));
    setProgramName(row.program_name);
    setProgramLabel(row.program_name);
    setRunCount(row.run_count);
    setLines(restored);
    setExitCode(null);
    setRunState('idle');
    setDirty(false);
  }, []);

  const handleNewProgram = useCallback(() => {
    setCode(LANGUAGE_META[language].blank);
    setProgramName('my_program');
    setProgramLabel('New Program');
    clearOutput();
    setRunCount(0);
    setDirty(false);
  }, [language, clearOutput]);

  const handleLanguageChange = useCallback(
    (next: CodeLanguage) => {
      if (next === language) return;
      if (!dirty) {
        setCode(LANGUAGE_META[next].blank);
        setProgramName('my_program');
        setProgramLabel('New Program');
      }
      setLanguage(next);
      clearOutput();
    },
    [language, dirty, clearOutput]
  );

  const handleRun = useCallback(async () => {
    if (!code.trim() || runState === 'running') return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setRunState('running');
    setLines([]);
    setExitCode(null);

    let outcome: RunOutcome;
    try {
      if (language === 'c') {
        outcome = await runCProgram(code, controller.signal);
      } else if (language === 'embedded_c') {
        outcome = await runEmbeddedCProgram(code, controller.signal);
      } else if (language === 'python') {
        outcome = await runPythonProgram(code, controller.signal);
      } else {
        outcome = await runSimulation(code, language, controller.signal);
      }
    } catch (err) {
      if (controller.signal.aborted) {
        setRunState('idle');
        return;
      }
      const detail = err instanceof Error ? err.message : 'Unknown error';
      outcome = {
        ok: false,
        exitCode: null,
        lines: [
          terminalLine('Could not connect to the code execution server.', 'error'),
          terminalLine('The run-c function may not be deployed or may have hit a server error.', 'muted'),
          terminalLine(`Technical detail: ${detail}`, 'muted'),
        ],
      };
    }

    if (controller.signal.aborted) {
      setRunState('idle');
      return;
    }

    setLines(outcome.lines);
    setExitCode(outcome.exitCode);
    setRunState(outcome.ok ? 'success' : 'error');

    const newCount = runCount + 1;
    setRunCount(newCount);

    if (user) {
      try {
        await saveCoreCodeProgram(
          user.id,
          programName,
          language,
          code,
          newCount,
          outputText(outcome.lines) || null,
          !outcome.ok
        );
        setDirty(false);
        const data = await loadCoreCodeProgress(user.id);
        setSavedPrograms(data.saved);
      } catch {
        // Saving is optional
      }
    }
  }, [code, language, runState, runCount, user, programName]);

  const handleStop = useCallback(() => {
    abortRef.current?.abort();
    setRunState('idle');
  }, []);

  const handleReset = useCallback(() => {
    const starter = STARTER_PROGRAMS.find((s) => s.name === programName);
    setCode(starter && starter.language === language ? starter.code : LANGUAGE_META[language].blank);
    clearOutput();
    setDirty(false);
  }, [programName, language, clearOutput]);

  const handleClearCode = useCallback(() => {
    setCode('');
    setDirty(true);
    clearOutput();
  }, [clearOutput]);

  const handleManualSave = useCallback(async () => {
    if (!user) return;
    setSaveStatus('saving');
    try {
      await saveCoreCodeProgram(
        user.id,
        programName,
        language,
        code,
        runCount,
        outputText(lines) || null,
        runState === 'error'
      );
      setDirty(false);
      setSaveStatus('saved');
      const data = await loadCoreCodeProgress(user.id);
      setSavedPrograms(data.saved);
      window.setTimeout(() => setSaveStatus('idle'), 2000);
    } catch {
      setSaveStatus('error');
      window.setTimeout(() => setSaveStatus('idle'), 3000);
    }
  }, [user, programName, language, code, runCount, lines, runState]);

  const handleDeleteSaved = useCallback(
    async (name: string) => {
      if (!user) return;
      try {
        await deleteCoreCodeProgram(user.id, name);
        setSavedPrograms((prev) => prev.filter((p) => p.program_name !== name));
      } catch {
        // Ignore
      }
    },
    [user]
  );

  const lineCount = useMemo(() => code.split('\n').length, [code]);
  const meta = LANGUAGE_META[language];
  const offersCoreLab = runState === 'success' && (language === 'c' || language === 'embedded_c');

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mist-100">
        <Loader2 className="h-7 w-7 animate-spin text-teal-500" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-mist-100">
      <header className="border-b border-mist-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="hidden text-sm text-navy-400 sm:inline">/ COREcode</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-navy-600 transition-colors hover:bg-mist-100"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </button>
            <button
              onClick={() => navigate('/learn')}
              className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-navy-600 transition-colors hover:bg-mist-100 sm:inline-flex"
            >
              <FileCode2 className="h-4 w-4" />
              Learn
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-6 sm:px-8 sm:py-8">
        <div className="mb-6">
          <div className="flex items-center gap-2.5">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-navy-800 text-white shadow-lg">
              <Code2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-navy-900 sm:text-2xl">
                COREcode Workspace
              </h1>
              <p className="text-sm text-navy-500">
                Write, run, and check C, Embedded C, Verilog, Assembly, and Python code built for ECE students.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="flex min-w-0 flex-col gap-5">
            <section className="overflow-hidden rounded-2xl border border-mist-200 bg-white shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-mist-200 bg-mist-50 px-4 py-3">
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleNewProgram}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-mist-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy-700 transition-colors hover:bg-mist-100"
                  >
                    <FilePlus2 className="h-3.5 w-3.5" />
                    New
                  </button>
                  <span className="font-display text-sm font-bold text-navy-900">{programLabel}</span>
                  {dirty && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                      unsaved
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor="corecode-language"
                    className="text-xs font-semibold uppercase tracking-wider text-navy-400"
                  >
                    Language
                  </label>
                  <div className="relative">
                    <select
                      id="corecode-language"
                      value={language}
                      onChange={(e) => handleLanguageChange(toCodeLanguage(e.target.value))}
                      className="cursor-pointer appearance-none rounded-lg border border-mist-200 bg-white py-1.5 pl-3 pr-8 text-sm font-semibold text-navy-800 outline-none transition-colors hover:bg-mist-100 focus:border-teal-500"
                    >
                      {LANGUAGE_ORDER.map((lang) => (
                        <option key={lang} value={lang}>
                          {LANGUAGE_META[lang].label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-500" />
                  </div>
                </div>
              </div>

              {meta.note && (
                <div className="border-b border-navy-100 bg-navy-50 px-4 py-2.5">
                  <p className="text-xs leading-relaxed text-navy-600">{meta.note}</p>
                </div>
              )}

              <CodeEditor
                value={code}
                onChange={handleCodeChange}
                language={language}
                placeholder="Write your program here..."
              />

              <div className="flex items-center justify-between border-t border-mist-200 bg-mist-50 px-4 py-2">
                <span className="text-xs text-navy-400">
                  {lineCount} lines · {code.length} chars
                </span>
                <span className="text-xs text-navy-400">Tab inserts 4 spaces</span>
              </div>
            </section>

            <div className="flex flex-wrap gap-2.5">
              {runState === 'running' ? (
                <button
                  onClick={handleStop}
                  className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg transition-all hover:bg-red-600"
                >
                  <Square className="h-4 w-4" />
                  Stop
                </button>
              ) : (
                <button
                  onClick={handleRun}
                  disabled={!code.trim()}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg transition-all hover:bg-teal-600 disabled:opacity-50 disabled:shadow-none"
                >
                  {language === 'embedded_c' ? <CheckCircle2 className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {meta.runLabel}
                </button>
              )}
              <button
                onClick={handleReset}
                className="inline-flex items-center gap-2 rounded-xl border border-mist-200 bg-white px-4 py-2.5 text-sm font-semibold text-navy-700 transition-colors hover:bg-mist-100"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </button>
              <button
                onClick={handleClearCode}
                className="inline-flex items-center gap-2 rounded-xl border border-mist-200 bg-white px-4 py-2.5 text-sm font-semibold text-navy-700 transition-colors hover:bg-mist-100"
              >
                <Trash2 className="h-4 w-4" />
                Clear Code
              </button>
              <button
                onClick={clearOutput}
                className="inline-flex items-center gap-2 rounded-xl border border-mist-200 bg-white px-4 py-2.5 text-sm font-semibold text-navy-700 transition-colors hover:bg-mist-100"
              >
                <Eraser className="h-4 w-4" />
                Clear Output
              </button>
              {user && (
                <button
                  onClick={handleManualSave}
                  disabled={saveStatus === 'saving'}
                  className="inline-flex items-center gap-2 rounded-xl border border-mist-200 bg-white px-4 py-2.5 text-sm font-semibold text-navy-700 transition-colors hover:bg-mist-100 disabled:opacity-50 sm:ml-auto"
                >
                  {saveStatus === 'saving' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : saveStatus === 'saved' ? (
                    <CheckCircle2 className="h-4 w-4 text-teal-600" />
                  ) : saveStatus === 'error' ? (
                    <XCircle className="h-4 w-4 text-red-500" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  {saveStatus === 'saving' ? 'Saving...' : saveStatus === 'saved' ? 'Saved!' : 'Save'}
                </button>
              )}
            </div>

            <TerminalOutput
              lines={lines}
              status={runState}
              exitCode={exitCode}
              idleMessage={`Press "${meta.runLabel}" to see the output here.`}
              runningMessage={RUNNING_MESSAGE[language]}
            />

            {offersCoreLab && (
              <button
                onClick={() => {
                  sessionStorage.setItem('corelab_transfer_code', code);
                  sessionStorage.setItem('corelab_transfer_name', programName);
                  navigate('/corelab');
                }}
                className="flex w-full items-center justify-between rounded-xl border border-teal-300 bg-teal-50 px-5 py-3 text-left transition-all hover:border-teal-500 hover:bg-teal-100"
              >
                <div className="flex items-center gap-2.5">
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-navy-600 to-teal-700 text-white">
                    <FlaskConical className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-teal-900">Test Hardware in CoreLab</p>
                    <p className="text-xs text-teal-600">Send this program to the circuit workspace</p>
                  </div>
                </div>
                <ArrowLeft className="h-4 w-4 rotate-180 text-teal-600" />
              </button>
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-5">
            <ChallengePanel
              challenges={CORECODE_CHALLENGES}
              activeName={programName}
              onSelect={applyStarter}
            />

            <section className="rounded-2xl border border-mist-200 bg-white shadow-card">
              <div className="flex items-center gap-2 border-b border-mist-200 px-4 py-3">
                <FolderOpen className="h-4 w-4 text-teal-600" />
                <h2 className="font-display text-sm font-bold text-navy-900">Sample Programs</h2>
              </div>
              <div className="p-3">
                {samplePrograms.map((sample) => (
                  <button
                    key={sample.name}
                    onClick={() => applyStarter(sample)}
                    className={`mb-1.5 block w-full rounded-xl border px-3 py-2.5 text-left transition-all last:mb-0 ${
                      programName === sample.name
                        ? 'border-teal-500 bg-teal-50'
                        : 'border-mist-200 hover:border-teal-400 hover:bg-mist-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-navy-900">{sample.label}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${languageBadgeClass(sample.language)}`}
                      >
                        {LANGUAGE_META[sample.language].shortLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-navy-500">{sample.description}</p>
                  </button>
                ))}
              </div>
            </section>

            {user && (
              <section className="rounded-2xl border border-mist-200 bg-white shadow-card">
                <div className="flex items-center gap-2 border-b border-mist-200 px-4 py-3">
                  <Save className="h-4 w-4 text-teal-600" />
                  <h2 className="font-display text-sm font-bold text-navy-900">My Saved Programs</h2>
                </div>
                <div className="p-3">
                  {savedPrograms.length === 0 ? (
                    <p className="px-2 py-4 text-center text-xs text-navy-400">
                      Your saved programs will appear here. Programs auto-save after each run.
                    </p>
                  ) : (
                    savedPrograms.map((row) => {
                      const rowLanguage = toCodeLanguage(row.language);
                      return (
                        <div
                          key={row.program_name}
                          className="mb-1.5 flex items-center gap-2 rounded-xl border border-mist-200 px-3 py-2.5 transition-colors last:mb-0 hover:bg-mist-50"
                        >
                          <button onClick={() => loadSaved(row)} className="flex-1 text-left">
                            <span className="block text-sm font-semibold text-navy-900">{row.program_name}</span>
                            <span className="flex flex-wrap items-center gap-2 text-xs text-navy-400">
                              <span>{LANGUAGE_META[rowLanguage].shortLabel}</span>
                              <span>&middot;</span>
                              <span>{row.run_count} runs</span>
                              {row.had_error && (
                                <>
                                  <span>&middot;</span>
                                  <span className="text-red-500">last run errored</span>
                                </>
                              )}
                            </span>
                          </button>
                          <button
                            onClick={() => handleDeleteSaved(row.program_name)}
                            className="shrink-0 rounded-lg p-1.5 text-navy-300 transition-colors hover:bg-red-50 hover:text-red-500"
                            aria-label="Delete saved program"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>
            )}

            <div className="rounded-2xl border border-teal-200 bg-teal-50 p-4">
              <div className="flex gap-2.5">
                <Lightbulb className="h-4 w-4 shrink-0 text-teal-600" />
                <div>
                  <p className="text-sm font-semibold text-teal-800">How COREcode works</p>
                  <p className="mt-1 text-xs leading-relaxed text-teal-700">
                    C and Embedded C programs are compiled and executed on the server with real GCC,
                    so their output is real. Verilog and Assembly run inside your browser as realistic
                    simulations. Your code and run history are saved to your account automatically.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
