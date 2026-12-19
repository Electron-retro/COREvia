export type CodeLanguage = 'c' | 'embedded_c' | 'verilog' | 'assembly' | 'python';

export const LANGUAGE_ORDER: CodeLanguage[] = ['c', 'embedded_c', 'verilog', 'assembly', 'python'];

export type TerminalTone = 'info' | 'success' | 'warning' | 'error' | 'muted';
export type TerminalLine = { text: string; tone: TerminalTone };
export type RunOutcome = { ok: boolean; exitCode: number | null; lines: TerminalLine[] };

type LanguageMeta = {
  label: string;
  shortLabel: string;
  runLabel: string;
  note: string | null;
  blank: string;
};

export const LANGUAGE_META: Record<CodeLanguage, LanguageMeta> = {
  c: {
    label: 'C',
    shortLabel: 'C',
    runLabel: 'Run',
    note: null,
    blank: `#include <stdio.h>

int main(void) {
    // Write your C code here

    return 0;
}`,
  },
  embedded_c: {
    label: 'Embedded C',
    shortLabel: 'Emb C',
    runLabel: 'Compile & Run',
    note:
      'Arduino-style sketches are compiled and executed on the server with real GCC. pinMode, digitalWrite, and Serial functions are stubbed so you see real output. The loop() runs 3 times to demonstrate behavior.',
    blank: `// Arduino-style starter: setup() runs once, loop() repeats.
#define LED_PIN 13

void setup() {
    pinMode(LED_PIN, OUTPUT);
}

void loop() {
    digitalWrite(LED_PIN, HIGH);
    delay(500);
    digitalWrite(LED_PIN, LOW);
    delay(500);
}`,
  },
  verilog: {
    label: 'Verilog',
    shortLabel: 'Verilog',
    runLabel: 'Run Simulation',
    note:
      'Run Simulation compiles your module and runs a testbench in your browser. Combinational logic is tested on every input combination; a posedge clk flip-flop is clocked through a short stimulus.',
    blank: `module my_module (
    input  wire a,
    input  wire b,
    output wire y
);
    assign y = a & b;
endmodule`,
  },
  assembly: {
    label: 'Assembly',
    shortLabel: 'ASM',
    runLabel: 'Assemble & Run',
    note:
      'Assemble & Run executes 8086 (AX, BX, CX, DX) or 8051 (A, B, R0 to R7) instructions step by step. The trainer detects the instruction set from the registers you use.',
    blank: `; 8086 starter: add two numbers and halt
MOV AX, 5
MOV BX, 7
ADD AX, BX
HLT`,
  },
  python: {
    label: 'Python',
    shortLabel: 'Python',
    runLabel: 'Run',
    note:
      'Python programs are executed on the server with real CPython 3.13. Output, traceback errors, and input() prompts are handled just like desktop Python.',
    blank: `# Write your Python code here

def main():
    print("Hello from COREcode!")

main()`,
  },
};

export function toCodeLanguage(value: string): CodeLanguage {
  return value in LANGUAGE_META ? (value as CodeLanguage) : 'c';
}

export function terminalLine(text: string, tone: TerminalTone): TerminalLine {
  return { text, tone };
}
