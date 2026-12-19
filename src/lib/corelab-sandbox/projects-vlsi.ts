import type { SandboxProject, CanvasComponent } from './types';

let s = 0;
const seed = (type: string, x: number, y: number): CanvasComponent => ({ uid: `seed-${s++}`, type, x, y });

export const vlsiProjects: SandboxProject[] = [
  {
    id: 'vlsi-alu',
    track: 'vlsi',
    badge: 'Project 1',
    title: 'Parameterized ALU Design',
    level: 'Beginner',
    skills: ['Digital Logic', 'Verilog', 'Arithmetic Circuits', 'RTL Design'],
    objective:
      'Design a configurable Arithmetic Logic Unit that performs arithmetic and logical operations. ' +
      'On the bench you will wire the operation-select logic and the arithmetic/logical datapaths that a parameterized Verilog ALU describes.',
    steps: [
      'Place two operand input switches (A, B), an AND gate, an XOR gate, an OR gate and result LEDs.',
      'The operation select lines (opcode) route A and B into the chosen logic block.',
      'Wire A and B into the AND block (opcode AND) and into the XOR block (opcode ADD-sign extension in real ALUs).',
      'Wire A or B through the OR block for the merge operation.',
      'Route each block output to its result LED, mirroring the ALU result mux in RTL.',
      'Check Output to verify the ALU datapath connections.',
    ],
    bom: ['2 x SPDT Toggle Switches', '1 x 74HC08 AND IC', '1 x 74HC86 XOR IC', '1 x 74HC32 OR IC', '2 x LEDs', '2 x 330Ω Resistors', 'Breadboard'],
    schematic: {
      parts: [
        { id: 'swA', symbol: 'switch', label: 'A', x: 20, y: 50 },
        { id: 'swB', symbol: 'switch', label: 'B', x: 20, y: 170 },
        { id: 'and', symbol: 'gate_and', label: 'AND', x: 190, y: 40, left: ['A', 'B'], right: ['Y'] },
        { id: 'xor', symbol: 'gate_xor', label: 'XOR', x: 190, y: 150, left: ['A', 'B'], right: ['Y'] },
        { id: 'or', symbol: 'gate_or', label: 'OR', x: 360, y: 100, left: ['A', 'B'], right: ['Y'] },
        { id: 'ledR', symbol: 'led', label: 'Result', x: 530, y: 110 },
      ],
      wires: [
        ['swA.B', 'and.A'], ['swB.B', 'and.B'], ['swA.B', 'xor.A'], ['swB.B', 'xor.B'],
        ['and.Y', 'or.A'], ['xor.Y', 'or.B'], ['or.Y', 'ledR.A'],
      ],
    },
    requiredConnections: [
      { from: 'switch.B', to: 'gate_and.A', hint: 'Operand A must reach the arithmetic/logic block input.' },
      { from: 'gate_and.Y', to: 'gate_or.A', hint: 'Block outputs must feed the result multiplexer stage.' },
      { from: 'gate_or.Y', to: 'led.A', hint: 'The final ALU result must drive the output indicator.' },
    ],
    forbidden: [
      { from: 'battery.P', to: 'gnd.IN', hint: 'Never wire VCC directly to ground — it is a short circuit.' },
    ],
    seedComponents: [
      seed('switch', 40, 60),
      seed('switch', 40, 190),
      seed('gate_and', 240, 60),
      seed('gate_xor', 240, 190),
      seed('gate_or', 430, 120),
      seed('led', 590, 130),
    ],
  },
  {
    id: 'vlsi-uart',
    track: 'vlsi',
    badge: 'Project 2',
    title: 'UART Communication Controller',
    level: 'Beginner',
    skills: ['Verilog', 'Finite-State Machines', 'Baud-Rate Concepts', 'Digital Design'],
    objective:
      'Design and simulate a digital controller for serial data transmission and reception. ' +
      'You will build the physical serial link that a UART FSM drives: start bit, data bits and stop bit travelling between two nodes.',
    steps: [
      'Place the transmitter board, the receiver board, a status LED and a ground symbol.',
      'Wire the TX output (D7) of the transmitter to the RX input (D8) of the receiver — the serial line.',
      'Ground both boards to a common reference so the logic levels agree.',
      'On the transmitter, shift out a start bit, 8 data bits, and a stop bit at the agreed baud rate.',
      'On the receiver, detect the start bit, sample the data bits at mid-bit times, and light the LED on a valid frame.',
      'Check Output to validate the serial link.',
    ],
    bom: ['2 x Arduino UNO boards', '1 x LED (frame-valid indicator)', '1 x 220Ω Resistor', 'Breadboard', 'Jumper Wires', 'USB Cables'],
    schematic: {
      parts: [
        { id: 'uno', symbol: 'mcu', label: 'UART TX', x: 20, y: 40, left: ['5V', 'GND'], right: ['D7'] },
        { id: 'uno2', symbol: 'mcu', label: 'UART RX', x: 260, y: 40, left: ['GND', 'A0'], right: ['D8'] },
        { id: 'res', symbol: 'resistor', label: '220Ω', x: 520, y: 160 },
        { id: 'led', symbol: 'led', label: 'Frame OK', x: 560, y: 40 },
        { id: 'gnd', symbol: 'gnd', label: 'GND', x: 200, y: 260 },
      ],
      wires: [
        ['uno.D7', 'uno2.D8'], ['uno2.D13', 'res.A'], ['res.B', 'led.A'], ['led.K', 'gnd.IN'], ['uno.GND', 'gnd.IN'],
      ],
    },
    requiredConnections: [
      { from: 'uno.D7', to: 'uno2.D8', hint: 'TX must be wired to RX for serial data to cross the link.' },
      { from: 'resistor.B', to: 'led.A', hint: 'The frame-valid indicator must be driven through the resistor.' },
      { from: 'uno.GND', to: 'gnd.IN', hint: 'Both ends of a serial link must share a common ground.' },
    ],
    forbidden: [
      { from: 'uno.5V', to: 'gnd.IN', hint: 'Short circuit: power rail tied to ground.' },
    ],
    seedComponents: [
      seed('arduino', 40, 60),
      seed('arduino', 300, 60),
      seed('resistor', 520, 160),
      seed('led', 570, 60),
      seed('gnd', 220, 300),
    ],
  },
  {
    id: 'vlsi-spi-i2c',
    track: 'vlsi',
    badge: 'Project 3',
    title: 'SPI and I2C Protocol Controller',
    level: 'Intermediate',
    skills: ['RTL Design', 'Verilog', 'Serial Communication Protocols', 'Simulation'],
    objective:
      'Design digital communication controllers and test their data-transfer behaviour. ' +
      'You will wire a clocked master link (SPI-style: dedicated clock line) and compare it with a shared-bus link, then validate transfer behaviour.',
    steps: [
      'Place the master board, the slave board, a clock-line indicator LED and a ground symbol.',
      'Wire the master clock line (D7) to the slave clock input — in SPI the clock travels with the data.',
      'Wire the master data line (D8) to the slave data input for the MOSI path.',
      'Ground both boards together — the return path matters for signal integrity.',
      'Clock out a test byte, watching the clock LED toggle per bit, and verify the slave captures it.',
      'Check Output to validate both transfer paths.',
    ],
    bom: ['2 x Arduino UNO boards', '2 x LEDs (CLK + data indicators)', '2 x 220Ω Resistors', 'Breadboard', 'Jumper Wires', 'USB Cables'],
    schematic: {
      parts: [
        { id: 'uno', symbol: 'mcu', label: 'Master', x: 20, y: 40, left: ['5V', 'GND'], right: ['D7', 'D8'] },
        { id: 'uno2', symbol: 'mcu', label: 'Slave', x: 280, y: 40, left: ['GND', 'A0'], right: ['D8', 'D13'] },
        { id: 'res', symbol: 'resistor', label: '220Ω', x: 540, y: 160 },
        { id: 'led', symbol: 'led', label: 'CLK', x: 570, y: 40 },
        { id: 'gnd', symbol: 'gnd', label: 'GND', x: 220, y: 260 },
      ],
      wires: [
        ['uno.D7', 'uno2.D8'], ['uno2.D13', 'res.A'], ['res.B', 'led.A'], ['led.K', 'gnd.IN'], ['uno.GND', 'gnd.IN'],
      ],
    },
    requiredConnections: [
      { from: 'uno.D7', to: 'uno2.D8', hint: 'The master clock line must reach the slave clock input.' },
      { from: 'resistor.B', to: 'led.A', hint: 'The clock activity indicator must be driven through the resistor.' },
      { from: 'uno.GND', to: 'gnd.IN', hint: 'Master and slave must share a common ground reference.' },
    ],
    forbidden: [
      { from: 'uno.5V', to: 'gnd.IN', hint: 'Short circuit: power rail tied to ground would kill the bus.' },
    ],
    seedComponents: [
      seed('arduino', 40, 60),
      seed('arduino', 310, 60),
      seed('resistor', 530, 170),
      seed('led', 570, 60),
      seed('gnd', 230, 300),
    ],
  },
  {
    id: 'vlsi-riscv',
    track: 'vlsi',
    badge: 'Project 4',
    title: 'RV32I RISC-V Processor Core',
    level: 'Intermediate',
    skills: ['RISC-V Architecture', 'Verilog', 'Datapaths', 'Control Units'],
    objective:
      'Develop a simplified 32-bit RISC-V processor core with instruction decoding and datapath design. ' +
      'On the bench you will wire the register-file stage (flip-flops), the execute stage (ALU logic) and the result/writeback stage that a single-cycle core chains together.',
    steps: [
      'Place the instruction-register flip-flop, the datapath flip-flop, ALU gates (AND + XOR for logic ops), a result LED and ground.',
      'Wire the decoded instruction fields into the register-file flip-flop inputs — that is the decode stage.',
      'Feed the register outputs into the AND/XOR blocks — that is the execute stage.',
      'Combine the execute results through the OR block — that is the writeback mux.',
      'Drive the result LED from the writeback stage and trace one instruction through all three stages.',
      'Check Output to verify the datapath chain.',
    ],
    bom: ['2 x 74HC74 D Flip-Flop ICs', '1 x 74HC08 AND IC', '1 x 74HC86 XOR IC', '1 x 74HC32 OR IC', '1 x LED', '1 x 330Ω Resistor', 'Breadboard'],
    schematic: {
      parts: [
        { id: 'ff0', symbol: 'flipflop', label: 'RegFile', x: 30, y: 60, left: ['D', 'CLK'], right: ['Q', 'NQ'] },
        { id: 'ff1', symbol: 'flipflop', label: 'Datapath', x: 30, y: 200, left: ['D', 'CLK'], right: ['Q', 'NQ'] },
        { id: 'and', symbol: 'gate_and', label: 'ALU.AND', x: 240, y: 60, left: ['A', 'B'], right: ['Y'] },
        { id: 'xor', symbol: 'gate_xor', label: 'ALU.ADD', x: 240, y: 190, left: ['A', 'B'], right: ['Y'] },
        { id: 'or', symbol: 'gate_or', label: 'WB', x: 420, y: 120, left: ['A', 'B'], right: ['Y'] },
        { id: 'led', symbol: 'led', label: 'Result', x: 590, y: 130 },
      ],
      wires: [
        ['ff0.Q', 'and.A'], ['ff1.Q', 'and.B'], ['ff0.NQ', 'xor.A'], ['ff1.Q', 'xor.B'],
        ['and.Y', 'or.A'], ['xor.Y', 'or.B'], ['or.Y', 'led.A'],
      ],
    },
    requiredConnections: [
      { from: 'flipflop.Q', to: 'gate_and.A', hint: 'Register-file outputs must feed the execute (ALU) stage.' },
      { from: 'gate_and.Y', to: 'gate_or.A', hint: 'ALU results must reach the writeback multiplexer.' },
      { from: 'gate_or.Y', to: 'led.A', hint: 'The writeback result must drive the output.' },
    ],
    forbidden: [
      { from: 'battery.P', to: 'gnd.IN', hint: 'VCC to ground is a short circuit.' },
    ],
    seedComponents: [
      seed('flipflop', 40, 60),
      seed('flipflop', 40, 220),
      seed('gate_and', 260, 60),
      seed('gate_xor', 260, 210),
      seed('gate_or', 460, 130),
      seed('led', 620, 140),
    ],
  },
  {
    id: 'vlsi-fpga-vision',
    track: 'vlsi',
    badge: 'Project 5',
    title: 'FPGA-Based Image Processing Accelerator',
    level: 'Advanced',
    skills: ['FPGA', 'RTL Design', 'Pipelining', 'Hardware Acceleration'],
    objective:
      'Design a hardware accelerator for basic image-processing operations using FPGA-oriented digital design. ' +
      'You will build a pipelined pixel path: input register stage, threshold/compute stage, and output stage — the same structure as a 3-stage image pipeline on an FPGA.',
    steps: [
      'Place the pixel-input register (flip-flop), the compute gates (AND for masking, XOR for edge detect), the pipeline output register, a result LED and ground.',
      'Wire the input register Q outputs into both compute gates — stage 1 to stage 2 of the pipeline.',
      'Feed both compute results into the OR merge — stages combine before the next pipeline register.',
      'Register the merged result in the output flip-flop — a classic pipeline stage boundary.',
      'Drive the result LED from the final stage and walk one pixel through all pipeline stages.',
      'Check Output to verify the accelerator pipeline.',
    ],
    bom: ['2 x 74HC74 D Flip-Flop ICs', '1 x 74HC08 AND IC', '1 x 74HC86 XOR IC', '1 x 74HC32 OR IC', '1 x LED', '1 x 330Ω Resistor', 'Breadboard'],
    schematic: {
      parts: [
        { id: 'ffin', symbol: 'flipflop', label: 'Pixel In', x: 30, y: 60, left: ['D', 'CLK'], right: ['Q', 'NQ'] },
        { id: 'and', symbol: 'gate_and', label: 'Mask', x: 240, y: 40, left: ['A', 'B'], right: ['Y'] },
        { id: 'xor', symbol: 'gate_xor', label: 'Edge', x: 240, y: 150, left: ['A', 'B'], right: ['Y'] },
        { id: 'ffout', symbol: 'flipflop', label: 'Pipe Out', x: 420, y: 40, left: ['D', 'CLK'], right: ['Q', 'NQ'] },
        { id: 'or', symbol: 'gate_or', label: 'Merge', x: 420, y: 190, left: ['A', 'B'], right: ['Y'] },
        { id: 'led', symbol: 'led', label: 'Pixel', x: 590, y: 110 },
      ],
      wires: [
        ['ffin.Q', 'and.A'], ['ffin.NQ', 'and.B'], ['ffin.Q', 'xor.A'], ['ffin.NQ', 'xor.B'],
        ['and.Y', 'or.A'], ['xor.Y', 'or.B'], ['ffout.Q', 'led.A'],
      ],
    },
    requiredConnections: [
      { from: 'flipflop.Q', to: 'gate_and.A', hint: 'Stage 1 register outputs must feed the compute gates.' },
      { from: 'gate_and.Y', to: 'gate_or.A', hint: 'Compute results merge before the next pipeline register.' },
      { from: 'flipflop.Q', to: 'led.A', hint: 'The final pipeline register drives the pixel output.' },
    ],
    forbidden: [
      { from: 'battery.P', to: 'gnd.IN', hint: 'VCC to ground is a short circuit.' },
    ],
    seedComponents: [
      seed('flipflop', 40, 60),
      seed('gate_and', 260, 40),
      seed('gate_xor', 260, 160),
      seed('flipflop', 460, 40),
      seed('gate_or', 460, 200),
      seed('led', 630, 110),
    ],
  },
];
