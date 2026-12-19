import { terminalLine, type RunOutcome, type TerminalLine } from '@/lib/corecode-languages';

type Dialect = '8086' | '8051';
type Statement = { line: number; text: string };

const DIALECT_REGISTERS: Record<Dialect, string[]> = {
  '8086': ['AX', 'BX', 'CX', 'DX'],
  '8051': ['A', 'B', 'R0', 'R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7'],
};
const MNEMONICS = ['MOV', 'ADD', 'SUB', 'INC', 'DEC', 'AND', 'OR', 'XOR', 'NOP', 'HLT', 'RET', 'END'];
const STOP_MNEMONICS = ['HLT', 'RET', 'END'];
const ONE_OPERAND = ['INC', 'DEC'];

function parseStatements(source: string): Statement[] {
  return source
    .split('\n')
    .map((raw, i) => ({
      line: i + 1,
      text: raw.replace(/;.*$/, '').replace(/^[A-Za-z_]\w*:\s*/, '').trim(),
    }))
    .filter((s) => s.text.length > 0);
}

function detectDialect(statements: Statement[]): Dialect | 'mixed' {
  const operandTokens = statements
    .flatMap((s) => s.text.split(/[\s,]+/).slice(1))
    .map((t) => t.replace('#', '').toUpperCase());
  const uses8086 = operandTokens.some((t) => DIALECT_REGISTERS['8086'].includes(t));
  const uses8051 =
    statements.some((s) => s.text.includes('#')) ||
    operandTokens.some((t) => t === 'A' || /^R[0-7]$/.test(t));
  if (uses8086 && uses8051) return 'mixed';
  return uses8051 ? '8051' : '8086';
}

function parseImmediate(token: string): number | null {
  const t = token.replace(/^#/, '');
  if (/^\d+$/.test(t)) return Number(t);
  if (/^0x[0-9a-f]+$/i.test(t)) return parseInt(t.slice(2), 16);
  if (/^\d[0-9a-f]*h$/i.test(t)) return parseInt(t.slice(0, -1), 16);
  return null;
}

function fail(lines: TerminalLine[], message: string): RunOutcome {
  return {
    ok: false,
    exitCode: 1,
    lines: [...lines, terminalLine(message, 'error'), terminalLine('Assembly stopped. Fix the error above and run again.', 'muted')],
  };
}

export function simulateAssembly(source: string): RunOutcome {
  const statements = parseStatements(source);
  const lines: TerminalLine[] = [];
  if (statements.length === 0) {
    return fail(lines, 'error: no instructions found. Write at least one instruction such as MOV AX, 5');
  }

  const dialect = detectDialect(statements);
  if (dialect === 'mixed') {
    return fail(lines, 'error: 8086 registers (AX, BX, CX, DX) and 8051 registers (A, R0 to R7) cannot be mixed in one program');
  }

  const registers = DIALECT_REGISTERS[dialect];
  const mask = dialect === '8086' ? 0xffff : 0xff;
  const width = dialect === '8086' ? 4 : 2;
  const state: Record<string, number> = Object.fromEntries(registers.map((r) => [r, 0]));
  const hex = (value: number) => `0x${value.toString(16).toUpperCase().padStart(width, '0')}`;

  lines.push(terminalLine(`Assembling ${statements.length} instruction(s) for the ${dialect} trainer`, 'info'));

  try {
    for (const st of statements) {
      const [mnemonicRaw = ''] = st.text.split(/\s+/);
      const mnemonic = mnemonicRaw.toUpperCase();
      const operandText = st.text.slice(mnemonicRaw.length).trim();

      if (!MNEMONICS.includes(mnemonic)) {
        throw new Error(`line ${st.line}: unknown instruction '${mnemonicRaw}'. Supported: ${MNEMONICS.join(', ')}`);
      }
      if (STOP_MNEMONICS.includes(mnemonic)) {
        lines.push(terminalLine(`line ${st.line}  ${mnemonic}  program halted`, 'muted'));
        break;
      }
      if (mnemonic === 'NOP') {
        lines.push(terminalLine(`line ${st.line}  NOP  no operation`, 'info'));
        continue;
      }

      const operands = operandText.split(',').map((s) => s.trim()).filter(Boolean);
      const expected = ONE_OPERAND.includes(mnemonic) ? 1 : 2;
      if (operands.length !== expected) {
        throw new Error(`line ${st.line}: ${mnemonic} needs ${expected} operand${expected > 1 ? 's' : ''}`);
      }

      const dest = (operands[0] ?? '').toUpperCase();
      if (!registers.includes(dest)) {
        throw new Error(`line ${st.line}: '${operands[0] ?? ''}' is not a ${dialect} register. Use ${registers.join(', ')}`);
      }

      let value = 0;
      if (expected === 2) {
        const sourceToken = operands[1] ?? '';
        const sourceReg = sourceToken.toUpperCase();
        if (registers.includes(sourceReg)) {
          value = state[sourceReg] ?? 0;
        } else {
          const immediate = parseImmediate(sourceToken);
          if (immediate === null) {
            throw new Error(`line ${st.line}: '${sourceToken}' is not a register or number. Memory operands are not supported in this trainer`);
          }
          value = immediate;
        }
      }

      const current = state[dest] ?? 0;
      let result: number;
      switch (mnemonic) {
        case 'MOV': result = value; break;
        case 'ADD': result = current + value; break;
        case 'SUB': result = current - value; break;
        case 'AND': result = current & value; break;
        case 'OR': result = current | value; break;
        case 'XOR': result = current ^ value; break;
        case 'INC': result = current + 1; break;
        case 'DEC': result = current - 1; break;
        default: result = current;
      }
      state[dest] = result & mask;
      lines.push(
        terminalLine(
          `line ${st.line}  ${st.text.padEnd(16)} ${dest} = ${state[dest]} (${hex(state[dest] ?? 0)})`,
          'info'
        )
      );
    }
  } catch (err) {
    return fail(lines, err instanceof Error ? err.message : 'assembly failed');
  }

  lines.push(terminalLine('Final register state', 'muted'));
  for (const r of registers) {
    lines.push(terminalLine(`  ${r.padEnd(3)} = ${state[r] ?? 0} (${hex(state[r] ?? 0)})`, 'success'));
  }
  lines.push(terminalLine('Execution finished without errors.', 'success'));
  return { ok: true, exitCode: 0, lines };
}
