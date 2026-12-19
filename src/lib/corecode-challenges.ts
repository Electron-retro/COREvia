import type { SampleProgram } from '@/lib/corecode-samples';

export const CORECODE_CHALLENGES: SampleProgram[] = [
  {
    name: 'challenge-bitwise-operations',
    label: 'Bitwise operations',
    language: 'c',
    description: 'Use &, |, ^ and shifts to test and set individual bits.',
    code: `#include <stdio.h>

int main(void) {
    unsigned int n = 13;

    /* TODO: print whether n is odd or even using the & operator */
    /* TODO: set bit 3 of n using |, then clear bit 0 using & and ~ */
    /* TODO: shift n left by 2 and print the result */

    return 0;
}`,
  },
  {
    name: 'challenge-palindrome',
    label: 'Palindrome',
    language: 'c',
    description: 'Reverse the digits of a number and check whether it reads the same both ways.',
    code: `#include <stdio.h>

int main(void) {
    int number = 12321;
    int original = number;
    int reversed = 0;

    /* TODO: build 'reversed' by taking the last digit of 'number' each loop */
    /* TODO: print "Palindrome" when reversed == original, otherwise "Not a palindrome" */

    return 0;
}`,
  },
  {
    name: 'challenge-factorial',
    label: 'Factorial',
    language: 'c',
    description: 'Compute n! with a loop and print the result.',
    code: `#include <stdio.h>

int main(void) {
    int n = 5;
    unsigned long long result = 1;

    /* TODO: multiply result by every number from 1 to n */
    /* TODO: print the value of result */

    return 0;
}`,
  },
  {
    name: 'challenge-fibonacci',
    label: 'Fibonacci',
    language: 'c',
    description: 'Print the first n terms of the Fibonacci series.',
    code: `#include <stdio.h>

int main(void) {
    int terms = 10;
    int a = 0;
    int b = 1;

    /* TODO: print a, then move a and b forward by one term each loop */

    return 0;
}`,
  },
  {
    name: 'challenge-led-blinking',
    label: 'LED blinking',
    language: 'embedded_c',
    description: 'Blink an LED on pin 13 once every second.',
    code: `#define LED_PIN 13

void setup() {
    /* TODO: set LED_PIN as an OUTPUT */
}

void loop() {
    /* TODO: turn the LED on, wait 500 ms, turn it off, wait 500 ms */
}`,
  },
  {
    name: 'challenge-switch-interfacing',
    label: 'Switch interfacing',
    language: 'embedded_c',
    description: 'Read a push button on pin 2 and light an LED on pin 13 while it is pressed.',
    code: `#define BUTTON_PIN 2
#define LED_PIN 13

void setup() {
    pinMode(BUTTON_PIN, INPUT);
    pinMode(LED_PIN, OUTPUT);
}

void loop() {
    /* TODO: read BUTTON_PIN with digitalRead() and drive LED_PIN to match */
}`,
  },
  {
    name: 'challenge-pwm-generation',
    label: 'PWM generation',
    language: 'embedded_c',
    description: 'Fade an LED on pin 9 up and down using PWM duty cycle values.',
    code: `#define PWM_PIN 9

int duty = 0;
int step = 5;

void setup() {
    pinMode(PWM_PIN, OUTPUT);
}

void loop() {
    /* TODO: write duty to PWM_PIN with analogWrite() */
    /* TODO: change step direction when duty reaches 0 or 255 */
    delay(20);
}`,
  },
  {
    name: 'challenge-half-adder',
    label: 'Half adder',
    language: 'verilog',
    description: 'Add two single bits and produce a sum and a carry.',
    code: `module half_adder (
    input  wire a,
    input  wire b,
    output wire sum,
    output wire carry
);
    assign sum = a ^ b;
    // TODO: assign carry so it is 1 only when both a and b are 1
endmodule`,
  },
  {
    name: 'challenge-mux-2to1',
    label: '2:1 Multiplexer',
    language: 'verilog',
    description: 'Select input a or b onto the output using a select line.',
    code: `module mux2to1 (
    input  wire a,
    input  wire b,
    input  wire sel,
    output wire y
);
    // TODO: assign y to b when sel is 1, otherwise to a
endmodule`,
  },
  {
    name: 'challenge-d-flip-flop',
    label: 'Flip-flop logic',
    language: 'verilog',
    description: 'Build a D flip-flop that captures d on each rising clock edge and clears on reset.',
    code: `module d_flip_flop (
    input  wire clk,
    input  wire rst,
    input  wire d,
    output reg  q
);
    // TODO: on each rising edge of clk, set q to 0 when rst is 1, otherwise to d
    always @(posedge clk) begin
        if (rst) q <= 0;
        else     q <= d;
    end
endmodule`,
  },
];
