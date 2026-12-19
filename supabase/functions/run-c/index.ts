const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

type Language = "c" | "embedded_c" | "python";

interface RunRequest {
  code: string;
  language?: Language;
  stdin?: string;
}

interface RunResult {
  success: boolean;
  output: string;
  error: string | null;
  exitCode: number | null;
  hints: string[];
}

interface WandboxResponse {
  status: string;
  signal: string;
  compiler_output: string;
  compiler_error: string;
  compiler_message: string;
  program_output: string;
  program_error: string;
  program_message: string;
  permlink: string;
  url: string;
}

/**
 * Arduino-compatible stubs prepended to Embedded C code so it compiles as
 * standard C on the server.  Functions like pinMode/digitalWrite/Serial.println
 * are stubbed to print trace output, giving students real, readable feedback.
 */
const ARDUINO_STUBS = `#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>

#define HIGH 1
#define LOW 0
#define OUTPUT 1
#define INPUT 0
#define INPUT_PULLUP 2

static int _pin_modes[20] = {0};
static int _pin_values[20] = {0};
static int _serial_inited = 0;

static inline void _serial_init(void) {
  if (!_serial_inited) { _serial_inited = 1; }
}

static inline void pinMode(int pin, int mode) {
  if (pin < 0 || pin > 19) { fprintf(stderr, "pinMode: pin %d out of range (0-19)\\n", pin); return; }
  _pin_modes[pin] = mode;
}

static inline void digitalWrite(int pin, int val) {
  if (pin < 0 || pin > 19) { fprintf(stderr, "digitalWrite: pin %d out of range (0-19)\\n", pin); return; }
  _pin_values[pin] = val ? HIGH : LOW;
}

static inline int digitalRead(int pin) {
  if (pin < 0 || pin > 19) { fprintf(stderr, "digitalRead: pin %d out of range (0-19)\\n", pin); return 0; }
  return _pin_values[pin];
}

static inline void analogWrite(int pin, int val) {
  if (pin < 0 || pin > 19) { fprintf(stderr, "analogWrite: pin %d out of range (0-19)\\n", pin); return; }
  _pin_values[pin] = val;
}

static inline int analogRead(int pin) { (void)pin; return 0; }

static inline void delay(unsigned long ms) { (void)ms; }
static inline void delayMicroseconds(unsigned long us) { (void)us; }
static inline unsigned long millis(void) { return 0; }

// Forward declarations — student sketches define setup/loop AFTER these stubs.
void setup(void);
void loop(void);

static inline void _run_sketch(void) {
  _serial_init();
  setup();
  for (int _i = 0; _i < 3; _i++) { loop(); }
}

int main(void) {
  _run_sketch();
  return 0;
}
`;

/**
 * Parses compiler error text and generates targeted, actionable hints with
 * line numbers extracted from the compiler output.
 */
function generateHints(errorText: string, language: Language): string[] {
  const hints: string[] = [];
  const lower = errorText.toLowerCase();

  // Extract all "file:line:col:" or "file:line:" references
  const lineRefs = [...errorText.matchAll(/[^:]+:(\d+)(?::\d+)?:\s*(?:error|warning|note)/gi)];
  const errorLines = lineRefs.map((m) => parseInt(m[1], 10)).filter((n) => !isNaN(n));

  // Missing semicolon
  if (lower.includes("expected ';'") || lower.includes("expected declaration")) {
    const ln = errorLines[0];
    hints.push(
      ln
        ? `Line ${ln}: A semicolon ';' is missing at the end of a statement. Check the line and the one above it.`
        : "A semicolon ';' is missing at the end of a statement. Check the line and the one above it."
    );
  }

  // Undeclared identifier
  const undeclaredMatch = errorText.match(/'([A-Za-z_]\w*)' (?:undeclared|not declared|was not declared)/i);
  if (undeclaredMatch) {
    const name = undeclaredMatch[1];
    const ln = errorLines[0];
    hints.push(
      ln
        ? `Line ${ln}: '${name}' is used before it is declared. Check the spelling, or declare the variable/function before using it.`
        : `'${name}' is used before it is declared. Check the spelling, or declare the variable/function before using it.`
    );
  }

  // Implicit declaration of function
  const implicitMatch = errorText.match(/implicit declaration of function '([A-Za-z_]\w*)'/i);
  if (implicitMatch) {
    const name = implicitMatch[1];
    const ln = errorLines[0];
    if (language === "embedded_c" || language === "c") {
      hints.push(
        ln
          ? `Line ${ln}: Function '${name}' is called without a declaration. If it is a standard function, add the right #include at the top (e.g. #include <stdio.h> for printf).`
          : `Function '${name}' is called without a declaration. Add the right #include at the top.`
      );
    }
  }

  // Expected expression / identifier
  if (lower.includes("expected expression") || lower.includes("expected identifier")) {
    const ln = errorLines[0];
    hints.push(
      ln
        ? `Line ${ln}: There is a typo or incomplete expression. Check operators, parentheses, and variable names on this line.`
        : "There is a typo or incomplete expression. Check operators, parentheses, and variable names."
    );
  }

  // Redefinition
  if (lower.includes("redefinition") || lower.includes("redefinition of")) {
    const ln = errorLines[0];
    hints.push(
      ln
        ? `Line ${ln}: A variable or function is declared twice. Use a different name or remove the duplicate declaration.`
        : "A variable or function is declared twice. Use a different name or remove the duplicate."
    );
  }

  // Incompatible types
  if (lower.includes("incompatible") || lower.includes("conflicting types")) {
    const ln = errorLines[0];
    hints.push(
      ln
        ? `Line ${ln}: Type mismatch — the variable type does not match the value being assigned. Check int vs float vs char vs pointer.`
        : "Type mismatch — the variable type does not match the value being assigned."
    );
  }

  // Parentheses
  if (lower.includes("expected ')'") || lower.includes("expected '('")) {
    const ln = errorLines[0];
    hints.push(
      ln
        ? `Line ${ln}: Unbalanced parentheses. Every opening '(' needs a matching closing ')'.`
        : "Unbalanced parentheses — every opening '(' needs a matching closing ')'."
    );
  }

  // Braces
  if (lower.includes("expected '}'") || lower.includes("expected '{'")) {
    const ln = errorLines[0];
    hints.push(
      ln
        ? `Line ${ln}: Unbalanced braces. Every opening '{' needs a matching closing '}'.`
        : "Unbalanced braces — every opening '{' needs a matching closing '}'."
    );
  }

  // Missing header
  if (lower.includes("no such file or directory") && lower.includes(".h")) {
    const ln = errorLines[0];
    hints.push(
      ln
        ? `Line ${ln}: A header file was not found. Check the spelling of your #include directive.`
        : "A header file was not found. Check the spelling of your #include directive."
    );
  }

  // Segmentation fault
  if (lower.includes("segmentation fault") || lower.includes("segfault")) {
    hints.push(
      "The program tried to access invalid memory. Common causes: NULL pointer dereference, array index out of bounds, or using an uninitialized pointer. Check all pointer and array operations."
    );
  }

  // Python: parse the last traceback entry for file/line and the error type
  if (language === "python") {
    const tbLines = errorText.split("\n").filter((l) => l.includes('File "'));
    const lastTb = tbLines[tbLines.length - 1];
    const tbLine = lastTb ? parseInt(lastTb.match(/line (\d+)/)?.[1] ?? "", 10) : NaN;
    const errType = [...errorText.matchAll(/^(\w+(?:Error|Exception|Interrupt|Warning)):/gm)].pop()?.[1];
    const errMessage = errorText.match(/^(?:\w+(?:Error|Exception|Interrupt|Warning)):\s*(.+)$/gm)?.pop();

    if (errType) {
      const pyHints: Record<string, string> = {
        NameError: "A variable or function name is used before it is defined, or it is misspelled. Python is case-sensitive.",
        IndentationError: "Python uses indentation to define blocks. Make sure each block uses consistent spaces (usually 4) and that lines in the same block line up.",
        SyntaxError: "There is a syntax problem — check for a missing colon ':' after if/for/while/def, an unclosed bracket, or a missing quote.",
        TypeError: "An operation was applied to the wrong type — e.g. adding a number to a string. Convert with str(), int(), or float() first.",
        ValueError: "A function received the right type but an invalid value — e.g. int('abc'). Check the value being converted or parsed.",
        ZeroDivisionError: "The program divided by zero. Check your divisor before dividing.",
        IndexError: "A list index is out of range. Remember indexing starts at 0 and ends at len(list) - 1.",
        KeyError: "A dictionary key does not exist. Check the key with `in` before accessing it.",
        AttributeError: "The object does not have that attribute or method. Check the spelling and the object's type.",
        ModuleNotFoundError: "The module is not available in this environment. Only the Python standard library is supported.",
      };
      if (pyHints[errType]) {
        hints.push(
          (Number.isFinite(tbLine) ? `Line ${tbLine}: ` : "") + `${errType}: ${pyHints[errType]}`
        );
      }
    }
    if (errMessage && hints.length === 0) {
      hints.push(errMessage.trim());
    }
  }

  // Format string
  const formatMatch = errorText.match(/format '([^']*)' expects/i);
  if (formatMatch || (lower.includes("format") && lower.includes("expects"))) {
    const ln = errorLines[0];
    hints.push(
      ln
        ? `Line ${ln}: The printf/scanf format string does not match the argument type. Use %d for int, %f for float/double, %s for string (char*), %c for char.`
        : "The printf/scanf format string does not match the argument type. Use %d for int, %f for float/double, %s for string, %c for char."
    );
  }

  if (hints.length === 0 && errorText.trim().length > 0) {
    const ln = errorLines[0];
    hints.push(
      ln
        ? `Line ${ln}: Review the error message above — the line number and description point to the problem.`
        : "Review the error message above — the line number and description will point you to the problem."
    );
  }
  return hints;
}

async function runOnWandbox(
  code: string,
  compiler: string,
  compilerOptions: string,
  compilerOptionRaw: string | null,
  stdin: string,
  language: Language
): Promise<RunResult> {
  const wandboxBody: Record<string, unknown> = {
    code,
    compiler,
    options: compilerOptions,
    stdin: stdin || "",
  };
  if (compilerOptionRaw) {
    wandboxBody["compiler-option-raw"] = compilerOptionRaw;
  }

  const wandboxRes = await fetch("https://wandbox.org/api/compile.json", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(wandboxBody),
  });

  if (!wandboxRes.ok) {
    const errText = await wandboxRes.text().catch(() => "Unknown error");
    return {
      success: false,
      output: "",
      error: `Compiler service returned an error (${wandboxRes.status}): ${errText}`,
      exitCode: null,
      hints: ["The online compiler service may be temporarily unavailable. Please try again in a moment."],
    };
  }

  const wandbox: WandboxResponse = await wandboxRes.json();
  const status = parseInt(wandbox.status, 10);

  // GCC writes both warnings and errors into compiler_error. Only `error:`
  // lines mean the build failed — warnings (e.g. -Wformat-zero-length) must
  // not hide a program that compiled and ran fine.
  const errorOnly = (wandbox.compiler_error || "")
    .split("\n")
    .filter((l) => /(^|\s)error:/i.test(l))
    .join("\n");
  const warnings = (wandbox.compiler_error || "")
    .split("\n")
    .filter((l) => /(^|\s)warning:/i.test(l))
    .join("\n");
  const hasCompileError = errorOnly.trim().length > 0;
  const hasRuntimeError = status !== 0 && !hasCompileError;

  const output = wandbox.program_output || "";
  const programError = wandbox.program_error || "";
  const compilerError = errorOnly || "";

  if (hasCompileError) {
    return {
      success: false,
      output: "",
      error: compilerError.trim() || "Compilation failed.",
      exitCode: status,
      hints: generateHints(compilerError, language),
    };
  }

  const combinedOutput = (warnings.trim() ? `${warnings.trim()}\n` : "") + output + (programError ? `\n${programError}` : "");
  const hints: string[] = [];
  if (hasRuntimeError) {
    hints.push("The program compiled but crashed during execution. Check for null pointers, array bounds, or division by zero.");
  }

  return {
    success: !hasRuntimeError,
    output: combinedOutput,
    error: hasRuntimeError ? programError.trim() || `Program exited with code ${status}.` : programError.trim() || null,
    exitCode: status,
    hints,
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  let body: RunRequest;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const { code, stdin } = body;
  const language: Language = body.language ?? "c";

  if (!code || typeof code !== "string") {
    return new Response(JSON.stringify({ error: "Missing 'code' field" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  if (code.length > 100_000) {
    return new Response(JSON.stringify({ error: "Code is too large (max 100KB)" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    let result: RunResult;

    if (language === "embedded_c") {
      // Prepend Arduino-compatible stubs so the sketch compiles as standard C.
      // Strip any existing #include lines from the student's code to avoid
      // conflicts with the stubs.
      const studentCode = code.replace(/^\s*#include\s+[^\n]*\n/gm, "");
      const fullCode = ARDUINO_STUBS + "\n" + studentCode;
      result = await runOnWandbox(fullCode, "gcc-head-c", "warning,gnu-dot", "-std=c11\n", stdin || "", "embedded_c");
    } else if (language === "python") {
      // Python 3.13 via Wandbox CPython. The head version is broken upstream
      // (container exec failure), so a pinned release is used instead.
      result = await runOnWandbox(code, "cpython-3.13.18", "", null, stdin || "", "python");
    } else {
      // Standard C via Wandbox GCC
      result = await runOnWandbox(code, "gcc-head-c", "warning,gnu-dot", "-std=c11\n", stdin || "", "c");
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(
      JSON.stringify({
        success: false,
        output: "",
        error: `Could not reach the compiler service: ${message}`,
        exitCode: null,
        hints: [
          "The server-side compiler service (Wandbox) may be temporarily unavailable.",
          "Please try again in a moment.",
        ],
      } satisfies RunResult),
      {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
