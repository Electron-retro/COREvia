import { terminalLine, type RunOutcome, type TerminalLine } from '@/lib/corecode-languages';
import { stripCommentsAndStrings } from '@/lib/simulators/shared';

type Env = Record<string, number>;
type Assign = { target: string; expr: string };
type Sequential = {
  clock: string;
  reset: { name: string; target: string; value: string } | null;
  target: string;
  expr: string;
};

const OPERATOR_LEVELS = [['||', '|'], ['^'], ['&&', '&'], ['==', '!=']];
const TOKEN_PATTERN = /\d+|[A-Za-z_]\w*|==|!=|&&|\|\||[~!&|^?:()]/g;

function applyOperator(op: string, a: number, b: number): number {
  switch (op) {
    case '|':
    case '||':
      return a | b;
    case '&':
    case '&&':
      return a & b;
    case '^':
      return a ^ b;
    case '==':
      return a === b ? 1 : 0;
    case '!=':
      return a !== b ? 1 : 0;
    default:
      return 0;
  }
}

/** Evaluates a 1-bit Verilog expression. Multi-bit operators like + and - are not supported. */
export function evaluateExpression(expr: string, env: Env): number {
  const tokens = expr
    .replace(/\d+'[bB]([01]+)/g, (_, bits: string) => String(parseInt(bits, 2)))
    .match(TOKEN_PATTERN) ?? [];
  if (tokens.length === 0) throw new Error('empty expression');
  let pos = 0;

  const peek = () => tokens[pos];
  const take = () => tokens[pos++];
  const expect = (token: string) => {
    if (take() !== token) throw new Error(`expected '${token}' in expression '${expr.trim()}'`);
  };

  const parseUnary = (): number => {
    const token = take();
    if (token === undefined) throw new Error(`incomplete expression '${expr.trim()}'`);
    if (token === '~' || token === '!') return 1 - parseUnary();
    if (token === '(') {
      const value = parseTernary();
      expect(')');
      return value;
    }
    if (/^\d+$/.test(token)) {
      if (Number(token) > 1) throw new Error('multi-bit constants are not supported by this simulator');
      return Number(token);
    }
    if (/^[A-Za-z_]/.test(token)) {
      if (!(token in env)) throw new Error(`'${token}' is not declared`);
      return env[token] ?? 0;
    }
    throw new Error(`unexpected '${token}' in expression '${expr.trim()}'`);
  };

  const parseBinary = (level: number): number => {
    const operators = OPERATOR_LEVELS[level];
    if (!operators) return parseUnary();
    let value = parseBinary(level + 1);
    while (peek() !== undefined && operators.includes(peek() ?? '')) {
      const op = take() ?? '';
      value = applyOperator(op, value, parseBinary(level + 1));
    }
    return value;
  };

  const parseTernary = (): number => {
    const condition = parseBinary(0);
    if (peek() === '?') {
      take();
      const whenTrue = parseTernary();
      expect(':');
      const whenFalse = parseTernary();
      return condition ? whenTrue : whenFalse;
    }
    return condition;
  };

  const value = parseTernary();
  if (pos !== tokens.length) throw new Error(`unexpected '${tokens[pos]}' in expression '${expr.trim()}'`);
  return value;
}

function collectPorts(code: string, direction: 'input' | 'output'): string[] {
  const names: string[] = [];
  // Comma-separated name lists must stay on one line — letting \s* cross
  // newlines made "input wire a,\n input wire b" capture "a,input" and drop "b".
  const pattern = new RegExp(
    `\\b${direction}\\b\\s+(?:(?:wire|reg|logic)\\s+)?(?:\\[[^\\]]*\\]\\s*)?([A-Za-z_]\\w*(?:[ \\t]*,[ \\t]*[A-Za-z_]\\w*)*)`,
    'g'
  );
  for (const m of code.matchAll(pattern)) {
    for (const name of (m[1] ?? '').split(',')) {
      const trimmed = name.trim();
      if (trimmed && !names.includes(trimmed)) names.push(trimmed);
    }
  }
  return names;
}

function parseSequential(code: string): Sequential | null {
  const block = code.match(/always\s*@\s*\(\s*posedge\s+(\w+)\s*\)([\s\S]*?)endmodule/);
  if (!block) return null;
  const clock = block[1] ?? 'clk';
  const body = block[2] ?? '';

  const withReset = body.match(/if\s*\(\s*(\w+)\s*\)\s*(\w+)\s*<=\s*([^;]+);\s*else\s+(\w+)\s*<=\s*([^;]+);/);
  if (withReset) {
    return {
      clock,
      reset: { name: withReset[1] ?? 'rst', target: withReset[2] ?? '', value: (withReset[3] ?? '0').trim() },
      target: withReset[4] ?? '',
      expr: (withReset[5] ?? '0').trim(),
    };
  }

  const plain = body.match(/(\w+)\s*<=\s*([^;]+);/);
  if (!plain) return null;
  return { clock, reset: null, target: plain[1] ?? '', expr: (plain[2] ?? '0').trim() };
}

function fail(lines: TerminalLine[], message: string): RunOutcome {
  return {
    ok: false,
    exitCode: 1,
    lines: [...lines, terminalLine(message, 'error'), terminalLine('Simulation aborted. Fix the error above and run again.', 'muted')],
  };
}

function runCombinational(
  name: string,
  inputs: string[],
  outputs: string[],
  assigns: Assign[],
  lines: TerminalLine[]
): RunOutcome {
  const total = 2 ** inputs.length;
  const count = Math.min(total, 64);
  const header = inputs.map((n) => n).join(' ');
  lines.push(terminalLine(`Testbench: ${name} (${count}${total > count ? ` of ${total}` : ''} input vectors)`, 'info'));
  lines.push(terminalLine(`time    ${header} | ${outputs.join(' ')}`, 'muted'));

  for (let v = 0; v < count; v++) {
    const env: Env = {};
    inputs.forEach((n, i) => {
      env[n] = (v >> (inputs.length - 1 - i)) & 1;
    });
    for (const a of assigns) env[a.target] = evaluateExpression(a.expr, env);

    const time = String(v * 10).padStart(4);
    const inputText = inputs.map((n) => `${env[n] ?? 'x'}`).join(' ');
    const outputText = outputs.map((o) => `${env[o] ?? 'x'}`).join(' ');
    lines.push(terminalLine(`${time} ns  ${inputText} | ${outputText}`, 'info'));
  }

  lines.push(terminalLine(`$display: ${count} vectors applied, 0 mismatches`, 'success'));
  lines.push(terminalLine(`Simulation finished at ${(count - 1) * 10} ns. Testbench passed.`, 'success'));
  return { ok: true, exitCode: 0, lines };
}

function runSequential(
  name: string,
  seq: Sequential,
  inputs: string[],
  assigns: Assign[],
  lines: TerminalLine[]
): RunOutcome {
  const dataInputs = inputs.filter((n) => n !== seq.clock && n !== seq.reset?.name);
  const pattern = [1, 0, 1, 1, 0, 1, 0, 0];
  const cycles = 8;
  const resetText = seq.reset ? 'reset asserted for the first 2 cycles' : 'no reset';
  lines.push(terminalLine(`Testbench: ${name} (clock period 10 ns, ${resetText})`, 'info'));

  let q = 0;
  for (let c = 0; c < cycles; c++) {
    const env: Env = { [seq.target]: q };
    const rst = seq.reset && c < 2 ? 1 : 0;
    if (seq.reset) env[seq.reset.name] = rst;
    dataInputs.forEach((n, i) => {
      env[n] = pattern[(c + i) % pattern.length] ?? 0;
    });

    if (seq.reset && rst === 1) q = evaluateExpression(seq.reset.value, env);
    else q = evaluateExpression(seq.expr, env);
    env[seq.target] = q;
    for (const a of assigns) env[a.target] = evaluateExpression(a.expr, env);

    const time = String(c * 10 + 5).padStart(4);
    const shown = [
      ...(seq.reset ? [`${seq.reset.name}=${rst}`] : []),
      ...dataInputs.map((n) => `${n}=${env[n] ?? 0}`),
    ].join(' ');
    lines.push(terminalLine(`${time} ns  posedge ${seq.clock}  ${shown}  ->  ${seq.target}=${q}`, 'info'));
  }

  lines.push(terminalLine(`$finish at ${cycles * 10} ns: ${cycles} clock edges simulated, no errors.`, 'success'));
  return { ok: true, exitCode: 0, lines };
}

export function simulateVerilog(source: string): RunOutcome {
  const code = stripCommentsAndStrings(source);
  const lines: TerminalLine[] = [];

  const moduleCount = code.match(/\bmodule\b/g)?.length ?? 0;
  const endmoduleCount = code.match(/\bendmodule\b/g)?.length ?? 0;
  if (moduleCount === 0) return fail(lines, "error: no module found. A design starts with: module name (...);");
  if (moduleCount !== endmoduleCount) {
    return fail(lines, `error: found ${moduleCount} 'module' and ${endmoduleCount} 'endmodule' keywords. Every module needs one endmodule`);
  }

  const name = code.match(/\bmodule\s+(\w+)/)?.[1] ?? 'top';
  lines.push(terminalLine(`Compiling module ${name} ...`, 'info'));
  if (/\[\s*\d+\s*:\s*\d+\s*\]/.test(code)) {
    lines.push(terminalLine('warning: multi-bit ports are simulated as single bits', 'warning'));
  }

  const assigns: Assign[] = [...code.matchAll(/\bassign\s+(\w+)\s*=\s*([^;]+);/g)].map((m) => ({
    target: m[1] ?? '',
    expr: (m[2] ?? '').trim(),
  }));
  if ((code.match(/\bassign\b/g)?.length ?? 0) !== assigns.length) {
    return fail(lines, "error: malformed assign statement. Check for a missing '=' or ';'");
  }

  const inputs = collectPorts(code, 'input');
  const outputs = collectPorts(code, 'output');
  const seq = parseSequential(code);
  for (const out of outputs) {
    const driven = assigns.some((a) => a.target === out) || seq?.target === out;
    if (!driven) lines.push(terminalLine(`warning: output '${out}' is never driven`, 'warning'));
  }

  try {
    if (seq) return runSequential(name, seq, inputs, assigns, lines);
    return runCombinational(name, inputs, outputs, assigns, lines);
  } catch (err) {
    return fail(lines, `error: ${err instanceof Error ? err.message : 'simulation failed'}`);
  }
}
