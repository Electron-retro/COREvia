import type { CodeLanguage } from '@/lib/corecode-languages';

export type SampleProgram = {
  name: string;
  label: string;
  language: CodeLanguage;
  description: string;
  code: string;
};

export const samplePrograms: SampleProgram[] = [
  {
    name: 'hello_world',
    label: 'Hello World',
    language: 'c',
    description: 'The classic first program — prints a greeting to the screen.',
    code: `#include <stdio.h>

int main(void) {
    printf("Hello, World!\\n");
    printf("Welcome to COREcode.\\n");
    return 0;
}`,
  },
  {
    name: 'variables',
    label: 'Variables & Data Types',
    language: 'c',
    description: 'Declares variables of different types and prints their values.',
    code: `#include <stdio.h>

int main(void) {
    int age = 20;
    float height = 5.9f;
    char grade = 'A';
    char name[] = "Student";

    printf("Name: %s\\n", name);
    printf("Age: %d years\\n", age);
    printf("Height: %.1f ft\\n", height);
    printf("Grade: %c\\n", grade);

    return 0;
}`,
  },
  {
    name: 'conditions',
    label: 'Conditions (if/else)',
    language: 'c',
    description: 'Uses if/else to check if a number is positive, negative, or zero.',
    code: `#include <stdio.h>

int main(void) {
    int number = -5;

    if (number > 0) {
        printf("%d is positive.\\n", number);
    } else if (number < 0) {
        printf("%d is negative.\\n", number);
    } else {
        printf("The number is zero.\\n");
    }

    return 0;
}`,
  },
  {
    name: 'loops',
    label: 'Loops (for & while)',
    language: 'c',
    description: 'Demonstrates a for loop and a while loop counting to five.',
    code: `#include <stdio.h>

int main(void) {
    printf("For loop:\\n");
    for (int i = 1; i <= 5; i++) {
        printf("  Iteration %d\\n", i);
    }

    printf("While loop:\\n");
    int j = 1;
    while (j <= 5) {
        printf("  Count %d\\n", j);
        j++;
    }

    return 0;
}`,
  },
  {
    name: 'functions',
    label: 'Functions',
    language: 'c',
    description: 'Defines and calls a function that adds two numbers.',
    code: `#include <stdio.h>

int add(int a, int b) {
    return a + b;
}

int main(void) {
    int result = add(15, 27);
    printf("15 + 27 = %d\\n", result);

    int sum2 = add(100, 200);
    printf("100 + 200 = %d\\n", sum2);

    return 0;
}`,
  },
  {
    name: 'arrays',
    label: 'Arrays',
    language: 'c',
    description: 'Creates an array of numbers, prints them, and calculates the sum.',
    code: `#include <stdio.h>

int main(void) {
    int numbers[] = {10, 20, 30, 40, 50};
    int size = 5;
    int sum = 0;

    printf("Array elements:");
    for (int i = 0; i < size; i++) {
        printf(" %d", numbers[i]);
        sum += numbers[i];
    }
    printf("\\n");

    printf("Sum of all elements: %d\\n", sum);
    printf("Average: %.1f\\n", (float)sum / size);

    return 0;
}`,
  },
  {
    name: 'pointers',
    label: 'Pointers',
    language: 'c',
    description: 'Demonstrates pointer variables, dereferencing, and pass-by-reference.',
    code: `#include <stdio.h>

void swap(int *a, int *b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}

int main(void) {
    int x = 10, y = 20;
    int *ptr = &x;

    printf("x = %d, address of x = %p\\n", x, (void*)ptr);
    printf("Dereferencing ptr: %d\\n", *ptr);

    printf("Before swap: x = %d, y = %d\\n", x, y);
    swap(&x, &y);
    printf("After swap:  x = %d, y = %d\\n", x, y);

    return 0;
}`,
  },
  {
    name: 'embedded_blink',
    label: 'Embedded C — GPIO Blink',
    language: 'embedded_c',
    description: 'Arduino-style LED blink with GPIO toggle — compiles and runs on the server.',
    code: `// Arduino-style LED blink. The server stubs pinMode and digitalWrite
// so this compiles as standard C and produces real output.

#define LED_PIN 13

void setup() {
    pinMode(LED_PIN, OUTPUT);
    printf("Starting blink on pin %d\\n", LED_PIN);
}

void loop() {
    digitalWrite(LED_PIN, HIGH);
    printf("LED ON\\n");
    delay(500);
    digitalWrite(LED_PIN, LOW);
    printf("LED OFF\\n");
    delay(500);
}`,
  },
  {
    name: 'verilog_and_gate',
    label: 'Verilog — AND Gate',
    language: 'verilog',
    description: 'A basic 2-input AND gate. The simulator tests all four input combinations.',
    code: `module and_gate (
    input  wire a,
    input  wire b,
    output wire y
);
    assign y = a & b;
endmodule`,
  },
  {
    name: 'verilog_or_gate',
    label: 'Verilog — OR Gate',
    language: 'verilog',
    description: 'A basic 2-input OR gate tested on all input combinations.',
    code: `module or_gate (
    input  wire a,
    input  wire b,
    output wire y
);
    assign y = a | b;
endmodule`,
  },
  {
    name: 'verilog_xor_gate',
    label: 'Verilog — XOR Gate',
    language: 'verilog',
    description: 'A 2-input XOR gate — output is 1 when inputs differ.',
    code: `module xor_gate (
    input  wire a,
    input  wire b,
    output wire y
);
    assign y = a ^ b;
endmodule`,
  },
  {
    name: 'verilog_mux_2to1',
    label: 'Verilog — 2:1 Multiplexer',
    language: 'verilog',
    description: 'Selects input a or b onto the output using a select line.',
    code: `module mux_2to1 (
    input  wire a,
    input  wire b,
    input  wire sel,
    output wire y
);
    assign y = sel ? b : a;
endmodule`,
  },
  {
    name: 'verilog_half_adder',
    label: 'Verilog — Half Adder',
    language: 'verilog',
    description: 'Adds two single bits producing a sum and a carry output.',
    code: `module half_adder (
    input  wire a,
    input  wire b,
    output wire sum,
    output wire carry
);
    assign sum   = a ^ b;
    assign carry = a & b;
endmodule`,
  },
  {
    name: 'verilog_d_flip_flop',
    label: 'Verilog — D Flip-Flop',
    language: 'verilog',
    description: 'A D flip-flop that captures d on each rising clock edge and clears on reset.',
    code: `module d_flip_flop (
    input  wire clk,
    input  wire rst,
    input  wire d,
    output reg  q
);
    always @(posedge clk) begin
        if (rst) q <= 0;
        else     q <= d;
    end
endmodule`,
  },
  {
    name: 'asm_add_8086',
    label: 'Assembly — Add (8086)',
    language: 'assembly',
    description: 'Loads two numbers into AX and BX, adds them, and halts. 8086 instruction set.',
    code: `; 8086: Add two numbers and store the result in AX
MOV AX, 5
MOV BX, 7
ADD AX, BX
HLT`,
  },
  {
    name: 'asm_subtract_8086',
    label: 'Assembly — Subtract (8086)',
    language: 'assembly',
    description: 'Subtracts BX from AX using the SUB instruction.',
    code: `; 8086: Subtract BX from AX
MOV AX, 20
MOV BX, 8
SUB AX, BX
HLT`,
  },
  {
    name: 'asm_logic_8086',
    label: 'Assembly — Logical Ops (8086)',
    language: 'assembly',
    description: 'Demonstrates AND and OR operations with hexadecimal values.',
    code: `; 8086: Logical AND and OR with hex values
MOV AX, 0xFF
MOV BX, 0x0F
AND AX, BX
MOV CX, 0xF0
OR  CX, BX
HLT`,
  },
  {
    name: 'asm_counter_8086',
    label: 'Assembly — Counter (8086)',
    language: 'assembly',
    description: 'Uses INC and DEC to step a value up and down.',
    code: `; 8086: Increment and decrement operations
MOV AX, 10
INC AX
INC AX
DEC AX
HLT`,
  },
  {
    name: 'asm_add_8051',
    label: 'Assembly — Add (8051)',
    language: 'assembly',
    description: '8051 program that loads a value into A, adds R0, and halts.',
    code: `; 8051: Add an immediate value and a register
MOV A, #10
MOV R0, #5
ADD A, R0
HLT`,
  },
  {
    name: 'py_hello',
    label: 'Python — Hello World',
    language: 'python',
    description: 'Prints a greeting and does simple math with variables.',
    code: `print("Hello, World!")
print("Welcome to COREcode Python.")

name = "Student"
age = 20
print(f"{name} is {age} years old")
print("Next year:", age + 1)`,
  },
  {
    name: 'py_loops',
    label: 'Python — Loops & Ranges',
    language: 'python',
    description: 'For loops, ranges, and building a multiplication table.',
    code: `print("Counting 1 to 5:")
for i in range(1, 6):
    print(" ", i)

print("\\nMultiplication table of 7:")
for i in range(1, 11):
    print(f"7 x {i} = {7 * i}")`,
  },
  {
    name: 'py_functions',
    label: 'Python — Functions',
    language: 'python',
    description: 'Defines functions with parameters, return values, and default arguments.',
    code: `def add(a, b):
    return a + b

def greet(name, greeting="Hello"):
    return f"{greeting}, {name}!"

def is_even(n):
    return n % 2 == 0

print(add(15, 27))
print(greet("Student"))
print(greet("ECE learner", "Welcome"))
print("Is 10 even?", is_even(10))
print("Is 7 even?", is_even(7))`,
  },
  {
    name: 'py_lists',
    label: 'Python — Lists & Dictionaries',
    language: 'python',
    description: 'Works with lists (sum, max, sorting) and key-value dictionaries.',
    code: `# Lists
scores = [85, 92, 78, 95, 88]
print("Scores:", scores)
print("Highest:", max(scores))
print("Lowest:", min(scores))
print("Average:", sum(scores) / len(scores))
print("Sorted:", sorted(scores))

# Dictionaries
student = {"name": "Asha", "branch": "ECE", "year": 2}
print("\\nStudent:", student["name"])
print("Branch:", student["branch"])
for key, value in student.items():
    print(f"  {key}: {value}")`,
  },
  {
    name: 'py_conditionals',
    label: 'Python — Conditionals',
    language: 'python',
    description: 'Uses if / elif / else to grade a score.',
    code: `def grade(score):
    if score >= 90:
        return "A"
    elif score >= 80:
        return "B"
    elif score >= 70:
        return "C"
    elif score >= 60:
        return "D"
    else:
        return "F"

for s in [95, 82, 74, 65, 40]:
    print(f"Score {s} -> Grade {grade(s)}")`,
  },
  {
    name: 'py_resistor_codes',
    label: 'Python — Resistor Color Code',
    language: 'python',
    description: 'An ECE-flavored sample: converts resistor color bands to resistance.',
    code: `# Resistor color code calculator (4-band)
COLORS = ["black", "brown", "red", "orange", "yellow",
          "green", "blue", "violet", "grey", "white"]

def resistance(band1, band2, multiplier):
    d1 = COLORS.index(band1)
    d2 = COLORS.index(band2)
    value = (d1 * 10 + d2) * (10 ** multiplier)
    return value

def fmt(value):
    if value >= 1_000_000:
        return f"{value / 1_000_000} MOhm"
    if value >= 1_000:
        return f"{value / 1_000} kOhm"
    return f"{value} Ohm"

print("brown-black-red    ->", fmt(resistance("brown", "black", 2)))
print("yellow-violet-orange ->", fmt(resistance("yellow", "violet", 3)))
print("green-blue-yellow  ->", fmt(resistance("green", "blue", 4)))`,
  },
];

export const defaultProgram = samplePrograms[0];
