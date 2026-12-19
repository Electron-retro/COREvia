import { terminalLine, type CodeLanguage, type RunOutcome, type TerminalLine } from '@/lib/corecode-languages';
import { simulateVerilog } from '@/lib/simulators/verilog';
import { simulateAssembly } from '@/lib/simulators/assembly';

type ServerRunResult = {
  success: boolean;
  output: string;
  error: string | null;
  exitCode: number | null;
  hints: string[];
};

const SIMULATED_DELAY_MS = 600;

const SIMULATORS: Record<Exclude<CodeLanguage, 'c' | 'embedded_c' | 'python'>, (code: string) => RunOutcome> = {
  verilog: simulateVerilog,
  assembly: simulateAssembly,
};

async function runOnServer(
  code: string,
  language: 'c' | 'embedded_c' | 'python',
  signal: AbortSignal
): Promise<RunOutcome> {
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/run-c`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${anonKey}`,
      apikey: anonKey,
    },
    body: JSON.stringify({ code, language }),
    signal,
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Server returned ${response.status}${detail ? `: ${detail}` : ''}`);
  }

  const result: ServerRunResult = await response.json();
  const lines: TerminalLine[] = [];
  if (result.output) {
    for (const text of result.output.split('\n')) {
      lines.push(terminalLine(text, 'info'));
    }
  }
  if (result.error) {
    for (const text of result.error.split('\n')) {
      lines.push(terminalLine(text, 'error'));
    }
  }
  if (Array.isArray(result.hints) && result.hints.length > 0) {
    lines.push(terminalLine('', 'muted'));
    for (const hint of result.hints) {
      lines.push(terminalLine(`Hint: ${hint}`, 'warning'));
    }
  }
  return { ok: result.success, exitCode: result.exitCode, lines };
}

export async function runCProgram(code: string, signal: AbortSignal): Promise<RunOutcome> {
  return runOnServer(code, 'c', signal);
}

export async function runEmbeddedCProgram(code: string, signal: AbortSignal): Promise<RunOutcome> {
  return runOnServer(code, 'embedded_c', signal);
}

/** Python runs on the server with real CPython via the same edge function. */
export async function runPythonProgram(code: string, signal: AbortSignal): Promise<RunOutcome> {
  return runOnServer(code, 'python', signal);
}

/** Verilog and Assembly run inside the browser as realistic simulations. */
export async function runSimulation(
  code: string,
  language: Exclude<CodeLanguage, 'c' | 'embedded_c'>,
  signal: AbortSignal
): Promise<RunOutcome> {
  await new Promise<void>((resolve) => {
    const timer = window.setTimeout(resolve, SIMULATED_DELAY_MS);
    signal.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timer);
        resolve();
      },
      { once: true }
    );
  });
  return SIMULATORS[language](code);
}
