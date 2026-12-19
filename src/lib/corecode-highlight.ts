import type { CodeLanguage } from '@/lib/corecode-languages';

export type HighlightKind =
  | 'plain'
  | 'comment'
  | 'string'
  | 'number'
  | 'keyword'
  | 'type'
  | 'builtin'
  | 'preprocessor'
  | 'register';

export type HighlightSegment = { text: string; kind: HighlightKind };

type RuleKind = HighlightKind | 'word';

const C_KEYWORDS = new Set([
  'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue', 'return',
  'default', 'struct', 'typedef', 'sizeof', 'static', 'const', 'volatile', 'extern', 'goto',
]);
const C_TYPES = new Set([
  'void', 'int', 'char', 'float', 'double', 'long', 'short', 'unsigned', 'signed',
  'bool', 'uint8_t', 'uint16_t', 'uint32_t', 'size_t', 'FILE',
]);
const EMBEDDED_BUILTINS = new Set([
  'setup', 'loop', 'pinMode', 'digitalWrite', 'digitalRead', 'analogWrite', 'analogRead',
  'delay', 'millis', 'HIGH', 'LOW', 'INPUT', 'OUTPUT', 'INPUT_PULLUP', 'Serial',
  'begin', 'println', 'gpio_write', 'delay_ms', 'printf',
]);
const VERILOG_KEYWORDS = new Set([
  'module', 'endmodule', 'input', 'output', 'inout', 'wire', 'reg', 'assign', 'always',
  'begin', 'end', 'if', 'else', 'posedge', 'negedge', 'case', 'endcase', 'default',
  'initial', 'integer', 'parameter',
]);
const PYTHON_KEYWORDS = new Set([
  'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue', 'def', 'del', 'elif',
  'else', 'except', 'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda',
  'nonlocal', 'not', 'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield',
]);
const PYTHON_BUILTINS = new Set([
  'print', 'input', 'len', 'range', 'int', 'float', 'str', 'bool', 'list', 'dict', 'set',
  'tuple', 'sum', 'min', 'max', 'abs', 'round', 'sorted', 'enumerate', 'zip', 'map', 'filter',
  'open', 'type', 'isinstance', 'True', 'False', 'None',
]);
const ASM_MNEMONICS = new Set(['MOV', 'ADD', 'SUB', 'INC', 'DEC', 'AND', 'OR', 'XOR', 'NOP', 'HLT', 'RET', 'END']);
const ASM_REGISTERS = new Set(['AX', 'BX', 'CX', 'DX', 'A', 'B', 'R0', 'R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7']);

const NUMBER_PATTERN = String.raw`\b\d+'[bBhHdD][0-9a-fA-F_]+\b|\b0[xX][0-9a-fA-F]+\b|\b\d[0-9A-Fa-f]*[hH]\b|\b\d+(?:\.\d+)?[fFuUlL]*\b`;
const STRING_PATTERN = String.raw`"(?:\\.|[^"\\\n])*"`;
const C_COMMENT_PATTERN = String.raw`\/\/[^\n]*|\/\*[\s\S]*?\*\/`;
const WORD_PATTERN = String.raw`[A-Za-z_]\w*`;

function rulesFor(language: CodeLanguage): Array<[RuleKind, string]> {
  switch (language) {
    case 'assembly':
      return [
        ['comment', String.raw`;[^\n]*`],
        ['string', STRING_PATTERN],
        ['number', NUMBER_PATTERN],
        ['word', WORD_PATTERN],
      ];
    case 'verilog':
      return [
        ['comment', C_COMMENT_PATTERN],
        ['string', STRING_PATTERN],
        ['builtin', String.raw`\$\w+`],
        ['number', NUMBER_PATTERN],
        ['word', WORD_PATTERN],
      ];
    case 'c':
    case 'embedded_c':
      return [
        ['comment', C_COMMENT_PATTERN],
        ['string', STRING_PATTERN],
        ['preprocessor', String.raw`#[^\n]*`],
        ['number', NUMBER_PATTERN],
        ['word', WORD_PATTERN],
      ];
    case 'python':
      return [
        ['comment', String.raw`#[^\n]*`],
        ['string', String.raw`'''[\s\S]*?'''|"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'`],
        ['number', NUMBER_PATTERN],
        ['word', WORD_PATTERN],
      ];
  }
}

function classifyWord(word: string, language: CodeLanguage): HighlightKind {
  if (language === 'assembly') {
    const upper = word.toUpperCase();
    if (ASM_MNEMONICS.has(upper)) return 'keyword';
    if (ASM_REGISTERS.has(upper)) return 'register';
    return 'plain';
  }
  if (language === 'verilog') return VERILOG_KEYWORDS.has(word) ? 'keyword' : 'plain';
  if (language === 'python') {
    if (PYTHON_KEYWORDS.has(word)) return 'keyword';
    if (PYTHON_BUILTINS.has(word)) return 'builtin';
    return 'plain';
  }
  if (C_KEYWORDS.has(word)) return 'keyword';
  if (C_TYPES.has(word)) return 'type';
  if (language === 'embedded_c' && EMBEDDED_BUILTINS.has(word)) return 'builtin';
  return 'plain';
}

export function highlightCode(code: string, language: CodeLanguage): HighlightSegment[] {
  const rules = rulesFor(language);
  const pattern = new RegExp(rules.map(([, p], i) => `(?<g${i}>${p})`).join('|'), 'g');
  const segments: HighlightSegment[] = [];
  let cursor = 0;

  for (const match of code.matchAll(pattern)) {
    const index = match.index ?? 0;
    const text = match[0];
    if (index > cursor) segments.push({ text: code.slice(cursor, index), kind: 'plain' });

    const groupIndex = rules.findIndex((_, i) => match.groups?.[`g${i}`] !== undefined);
    const ruleKind = rules[groupIndex]?.[0] ?? 'plain';
    const kind = ruleKind === 'word' ? classifyWord(text, language) : ruleKind;
    segments.push({ text, kind });
    cursor = index + text.length;
  }

  if (cursor < code.length) segments.push({ text: code.slice(cursor), kind: 'plain' });
  return segments;
}
