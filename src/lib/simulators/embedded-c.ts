import { terminalLine, type RunOutcome, type TerminalLine } from '@/lib/corecode-languages';
import { stripCommentsAndStrings } from '@/lib/simulators/shared';

type Diagnostic = { line: number; severity: 'error' | 'warning'; message: string };

const FILE = 'firmware.c';
const KNOWN_CALLS = new Set([
  'setup', 'loop', 'main', 'pinMode', 'digitalWrite', 'digitalRead', 'analogWrite', 'analogRead',
  'delay', 'delayMicroseconds', 'millis', 'printf', 'usleep', 'gpio_write', 'delay_ms',
  'sizeof', 'if', 'while', 'for', 'switch', 'return',
]);
const CONTROL_START = /^(if|else|while|for|switch|do)\b/;
const TYPE_NAMES = 'void|int|char|long|float|double|bool|uint8_t|uint16_t|uint32_t|unsigned|short';

function lineOf(text: string, index: number): number {
  return text.slice(0, index).split('\n').length;
}

function findMissingSemicolons(cleanLines: string[]): Diagnostic[] {
  const found: Diagnostic[] = [];
  cleanLines.forEach((raw, idx) => {
    const text = raw.trim();
    if (!text || text.startsWith('#') || CONTROL_START.test(text)) return;
    const last = text[text.length - 1] ?? '';
    if (';{},('.includes(last)) return;
    if (last === ')') {
      const following = cleanLines.slice(idx + 1).find((l) => l.trim().length > 0)?.trim() ?? '';
      if (following.startsWith('{')) return;
      if (new RegExp(`^(static\\s+)?(${TYPE_NAMES})\\s+\\*?\\s*\\w+\\s*\\(`).test(text)) return;
    }
    found.push({ line: idx + 1, severity: 'error', message: "expected ';' at end of statement" });
  });
  return found;
}

function findUndeclaredCalls(clean: string): Diagnostic[] {
  const defined = new Set<string>();
  for (const m of clean.matchAll(new RegExp(`\\b(?:${TYPE_NAMES})\\s+\\*?\\s*([A-Za-z_]\\w*)\\s*\\(`, 'g'))) {
    if (m[1]) defined.add(m[1]);
  }

  const found: Diagnostic[] = [];
  for (const m of clean.matchAll(/([A-Za-z_]\w*)\s*\(/g)) {
    const name = m[1];
    const index = m.index ?? 0;
    if (!name || KNOWN_CALLS.has(name) || defined.has(name)) continue;
    const before = clean[index - 1];
    if (before === '.' || before === '>') continue;
    found.push({
      line: lineOf(clean, index),
      severity: 'error',
      message: `'${name}' is not declared. Check the spelling or define the function first`,
    });
  }
  return found;
}

function findPinProblems(clean: string): Diagnostic[] {
  const outputPins = new Set<number>();
  for (const m of clean.matchAll(/pinMode\s*\(\s*(\d+)\s*,\s*OUTPUT\s*\)/g)) {
    if (m[1]) outputPins.add(Number(m[1]));
  }

  const found: Diagnostic[] = [];
  for (const m of clean.matchAll(/\b(pinMode|digitalWrite|digitalRead)\s*\(\s*(\d+)/g)) {
    const pin = Number(m[2] ?? '0');
    const line = lineOf(clean, m.index ?? 0);
    if (pin > 13) {
      found.push({ line, severity: 'error', message: `pin ${pin} does not exist on this board. Digital pins run from 0 to 13` });
    } else if (m[1] === 'digitalWrite' && !outputPins.has(pin)) {
      found.push({ line, severity: 'warning', message: `pin ${pin} is written with digitalWrite but was never set to OUTPUT with pinMode()` });
    }
  }
  return found;
}

function findRegisterProblems(clean: string): Diagnostic[] {
  const found: Diagnostic[] = [];
  for (const m of clean.matchAll(/\bP([0-3])\s*=\s*(0x[0-9A-Fa-f]+|\d+)\s*;/g)) {
    const literal = m[2] ?? '0';
    if (Number(literal) > 0xff) {
      found.push({
        line: lineOf(clean, m.index ?? 0),
        severity: 'error',
        message: `value ${literal} does not fit in the 8-bit port register P${m[1] ?? ''}`,
      });
    }
  }
  return found;
}

function findStructureProblems(clean: string, totalLines: number): Diagnostic[] {
  const hasSetup = /\bvoid\s+setup\s*\(/.test(clean);
  const hasLoop = /\bvoid\s+loop\s*\(/.test(clean);
  const hasMain = /\bmain\s*\(/.test(clean);
  const arduinoStyle =
    /\b(pinMode|digitalWrite|digitalRead|analogWrite)\s*\(/.test(clean) || hasSetup || hasLoop;
  const found: Diagnostic[] = [];

  if (arduinoStyle && !hasSetup) {
    found.push({ line: totalLines, severity: 'error', message: 'setup() is missing. Arduino sketches need both setup() and loop()' });
  }
  if (arduinoStyle && !hasLoop) {
    found.push({ line: totalLines, severity: 'error', message: 'loop() is missing. Arduino sketches need both setup() and loop()' });
  }
  if (!arduinoStyle && !hasMain) {
    found.push({ line: totalLines, severity: 'error', message: 'no main() or setup()/loop() entry point was found' });
  }
  return found;
}

function findBraceProblems(clean: string): Diagnostic[] {
  const found: Diagnostic[] = [];
  let braces = 0;
  let parens = 0;
  let line = 1;
  for (const ch of clean) {
    if (ch === '\n') line++;
    else if (ch === '{') braces++;
    else if (ch === '}') {
      braces--;
      if (braces < 0) {
        found.push({ line, severity: 'error', message: "unexpected '}' with no matching '{'" });
        braces = 0;
      }
    } else if (ch === '(') parens++;
    else if (ch === ')') {
      parens--;
      if (parens < 0) {
        found.push({ line, severity: 'error', message: "unexpected ')' with no matching '('" });
        parens = 0;
      }
    }
  }
  const lastLine = clean.split('\n').length;
  if (braces > 0) found.push({ line: lastLine, severity: 'error', message: "expected '}' at end of input" });
  if (parens > 0) found.push({ line: lastLine, severity: 'error', message: "expected ')' before end of input" });
  return found;
}

export function simulateEmbeddedC(source: string): RunOutcome {
  const clean = stripCommentsAndStrings(source);
  const cleanLines = clean.split('\n');

  const diagnostics = [
    ...findBraceProblems(clean),
    ...findMissingSemicolons(cleanLines),
    ...findUndeclaredCalls(clean),
    ...findPinProblems(clean),
    ...findRegisterProblems(clean),
    ...findStructureProblems(clean, cleanLines.length),
  ].sort((a, b) => a.line - b.line);

  const errorCount = diagnostics.filter((d) => d.severity === 'error').length;
  const warningCount = diagnostics.length - errorCount;

  const lines: TerminalLine[] = [terminalLine(`Compiling ${FILE} for ATmega328P (simulated toolchain)...`, 'info')];
  for (const d of diagnostics) {
    lines.push(terminalLine(`${FILE}:${d.line}: ${d.severity}: ${d.message}`, d.severity));
  }

  if (errorCount > 0) {
    lines.push(terminalLine('compilation terminated.', 'error'));
    lines.push(
      terminalLine(
        `Verification failed: ${errorCount} error(s), ${warningCount} warning(s). No hex file was generated.`,
        'error'
      )
    );
    return { ok: false, exitCode: 1, lines };
  }

  const pinsUsed = new Set<number>();
  for (const m of clean.matchAll(/\bpinMode\s*\(\s*(\d+)/g)) {
    if (m[1]) pinsUsed.add(Number(m[1]));
  }
  const flashBytes = 120 + Math.round(clean.replace(/\s+/g, '').length * 1.6);
  const sramBytes = 9 + pinsUsed.size * 2;
  const hexBytes = flashBytes * 2 + 46;

  lines.push(terminalLine(`Pins configured: ${pinsUsed.size > 0 ? [...pinsUsed].join(', ') : 'none'}`, 'info'));
  lines.push(terminalLine('Linking firmware.elf ...', 'info'));
  lines.push(terminalLine(`Program size: ${flashBytes} bytes flash, ${sramBytes} bytes SRAM`, 'info'));
  lines.push(terminalLine(`Hex File Generated Successfully: firmware.hex (${hexBytes} bytes)`, 'success'));
  return { ok: true, exitCode: 0, lines };
}
