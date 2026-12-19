import type { LucideIcon } from 'lucide-react';
import {
  Cpu,
  Radio,
  Layers,
  BookOpen,
  Wrench,
  Rocket,
  GraduationCap,
  CircuitBoard,
  GitBranch,
  ShieldCheck,
  TerminalSquare,
  Gauge,
} from 'lucide-react';

export type Stage = {
  id: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  goal: string;
  skills: string[];
  projects: { name: string; detail: string }[];
  resources: { name: string; kind: string }[];
};

export type Roadmap = {
  careerKey: string;
  stages: Stage[];
};

export type QuizQuestion = {
  id: string;
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
};

export type Lesson = {
  id: string;
  title: string;
  duration: string;
  notes: string[];
  videoLabel: string;
  hasVideo: boolean;
  quiz: QuizQuestion[];
};

export type LearningStage = {
  id: string;
  title: string;
  status: 'available' | 'coming-soon';
  lessons: Lesson[];
};

export type LearningTrack = {
  careerKey: string;
  stages: LearningStage[];
};

// ---------------------------------------------------------------------------
// ROADMAPS
// ---------------------------------------------------------------------------

export const roadmaps: Record<string, Roadmap> = {
  embedded_software_engineer: {
    careerKey: 'embedded_software_engineer',
    stages: [
      {
        id: 'emb-1',
        title: 'Foundations of C & Digital Logic',
        level: 'Beginner',
        goal: 'Build a working command of C and understand how digital hardware represents data and logic.',
        skills: ['C syntax & control flow', 'Pointers & memory', 'Bitwise operations', 'Binary/hex/decimal', 'Logic gates & truth tables'],
        projects: [
          { name: 'Bit-manipulation utility', detail: 'Write a CLI tool that converts between bases and sets/clears/toggles bits.' },
          { name: 'Logic gate simulator', detail: 'Model AND/OR/NOT/XOR in C and verify against truth tables.' },
        ],
        resources: [
          { name: 'The C Programming Language (K&R)', kind: 'Book' },
          { name: 'Nand2Tetris — Boolean logic', kind: 'Free course' },
        ],
      },
      {
        id: 'emb-2',
        title: 'Microcontroller Basics',
        level: 'Beginner',
        goal: 'Program a microcontroller (GPIO, timers, interrupts) using bare-metal C.',
        skills: ['MCU architecture (ARM Cortex-M / AVR)', 'GPIO control', 'Timers & PWM', 'Interrupts (ISRs)', 'Register-level programming'],
        projects: [
          { name: 'Blink & button', detail: 'Toggle an LED with a debounced button using interrupts.' },
          { name: 'PWM dimmer', detail: 'Control LED brightness with a potentiometer and a timer PWM channel.' },
        ],
        resources: [
          { name: 'ARM Cortex-M Programming Guide', kind: 'Book' },
          { name: 'Microcontroller datasheet (e.g. STM32 / ATmega)', kind: 'Datasheet' },
        ],
      },
      {
        id: 'emb-3',
        title: 'Communication Protocols',
        level: 'Intermediate',
        goal: 'Exchange data with peripherals using UART, SPI, and I2C.',
        skills: ['UART/USART', 'SPI', 'I2C', 'Serial debugging', 'Protocol analysis'],
        projects: [
          { name: 'Sensor logger', detail: 'Read an I2C temperature/humidity sensor and stream values over UART.' },
          { name: 'SPI display driver', detail: 'Drive a small OLED display over SPI and render text.' },
        ],
        resources: [
          { name: 'SparkFun Serial Tutorial', kind: 'Tutorial' },
          { name: 'SPI / I2C protocol primers', kind: 'Article' },
        ],
      },
      {
        id: 'emb-4',
        title: 'RTOS & Real-Time Systems',
        level: 'Intermediate',
        goal: 'Structure firmware around tasks, priorities, and scheduling using an RTOS.',
        skills: ['FreeRTOS basics', 'Tasks & scheduling', 'Semaphores & mutexes', 'Queues', 'Priority inversion'],
        projects: [
          { name: 'Multitask dashboard', detail: 'Run sensor-reading, display, and comms tasks concurrently under FreeRTOS.' },
        ],
        resources: [
          { name: 'Mastering the FreeRTOS Kernel', kind: 'Book' },
          { name: 'FreeRTOS official docs', kind: 'Docs' },
        ],
      },
      {
        id: 'emb-5',
        title: 'System Design & Debugging',
        level: 'Advanced',
        goal: 'Design reliable embedded systems and debug them with professional tools.',
        skills: ['Watchdog & fault handling', 'Low-power design', 'Linker scripts & memory maps', 'Oscilloscope/logic analyzer', 'Bootloaders'],
        projects: [
          { name: 'OTA bootloader', detail: 'Implement a field-updatable firmware bootloader with rollback.' },
          { name: 'Low-power sensor node', detail: 'Build a battery-powered node that sleeps between readings.' },
        ],
        resources: [
          { name: 'Making Embedded Systems (E. White)', kind: 'Book' },
          { name: 'Saleae logic analyzer guide', kind: 'Tool docs' },
        ],
      },
    ],
  },
  vlsi_design_engineer: {
    careerKey: 'vlsi_design_engineer',
    stages: [
      {
        id: 'vlsi-1',
        title: 'Digital Design Fundamentals',
        level: 'Beginner',
        goal: 'Master combinational and sequential digital design and simulate it in an HDL.',
        skills: ['Boolean algebra & K-maps', 'Combinational circuits', 'Flip-flops & counters', 'FSMs', 'HDL basics (Verilog/VHDL)'],
        projects: [
          { name: '4-bit ALU', detail: 'Design and simulate a simple ALU in Verilog.' },
          { name: 'Traffic light FSM', detail: 'Model a traffic-light controller as a finite state machine.' },
        ],
        resources: [
          { name: 'Digital Design (M. Morris Mano)', kind: 'Book' },
          { name: 'HDLBits practice problems', kind: 'Practice' },
        ],
      },
      {
        id: 'vlsi-2',
        title: 'RTL Design & Verification',
        level: 'Beginner',
        goal: 'Write synthesizable RTL and verify it with testbenches and simulation.',
        skills: ['RTL coding guidelines', 'Testbench writing', 'Simulation waveforms', 'Synthesis vs. simulation', 'Assertion-based verification'],
        projects: [
          { name: 'UART transmitter', detail: 'Implement and verify a UART TX module with a self-checking testbench.' },
        ],
        resources: [
          { name: 'Verilog by Example (R. Perlman)', kind: 'Book' },
          { name: 'EDA Playground', kind: 'Tool' },
        ],
      },
      {
        id: 'vlsi-3',
        title: 'CMOS & Circuit Design',
        level: 'Intermediate',
        goal: 'Understand CMOS transistor-level design and basic analog building blocks.',
        skills: ['MOSFET operation', 'CMOS layout', 'Static & dynamic logic', 'Timing & delay', 'Power dissipation'],
        projects: [
          { name: 'Inverter layout', detail: 'Lay out a CMOS inverter and extract parasitics.' },
        ],
        resources: [
          { name: 'CMOS VLSI Design (Weste & Harris)', kind: 'Book' },
          { name: 'Electric / Magic layout tools', kind: 'Tool' },
        ],
      },
      {
        id: 'vlsi-4',
        title: 'Synthesis, STA & DFT',
        level: 'Intermediate',
        goal: 'Take RTL through synthesis, timing closure, and design-for-test flows.',
        skills: ['Logic synthesis', 'Static timing analysis', 'Setup/hold violations', 'Scan chains & ATPG', 'Clock domain crossing'],
        projects: [
          { name: 'Synthesizable FIFO', detail: 'Synthesize a sync FIFO and close timing on a target library.' },
        ],
        resources: [
          { name: 'Static Timing Analysis (J. Bhasker)', kind: 'Book' },
          { name: 'Open-source EDA flows (OpenLANE)', kind: 'Tool' },
        ],
      },
      {
        id: 'vlsi-5',
        title: 'SoC Architecture & Physical Design',
        level: 'Advanced',
        goal: 'Integrate cores, memories, and peripherals into a complete SoC and close the physical flow.',
        skills: ['SoC architecture', 'Bus protocols (AXI/AHB)', 'Floorplanning & routing', 'Signal integrity', 'Tapeout flow'],
        projects: [
          { name: 'Mini SoC', detail: 'Integrate a RISC-V core, memory, and GPIO into a small SoC and run the physical flow.' },
        ],
        resources: [
          { name: 'SoC Design (M. Keating)', kind: 'Book' },
          { name: 'OpenROAD physical flow', kind: 'Tool' },
        ],
      },
    ],
  },
  pcb_design_engineer: {
    careerKey: 'pcb_design_engineer',
    stages: [
      {
        id: 'pcb-1',
        title: 'Electronics & Schematic Fundamentals',
        level: 'Beginner',
        goal: 'Read and draw schematics and understand basic circuit behavior.',
        skills: ['Ohm\'s & Kirchhoff\'s laws', 'Passive components', 'Schematic symbols', 'Netlists', 'EDA schematic entry'],
        projects: [
          { name: 'LED + resistor schematic', detail: 'Capture and simulate a basic LED circuit, then export the netlist.' },
        ],
        resources: [
          { name: 'Practical Electronics for Inventors', kind: 'Book' },
          { name: 'KiCad schematic tutorial', kind: 'Tutorial' },
        ],
      },
      {
        id: 'pcb-2',
        title: 'Component Selection & Power',
        level: 'Beginner',
        goal: 'Choose parts and design stable power sections for a board.',
        skills: ['Datasheet reading', 'Voltage regulators (LDOs & buck/boost)', 'Decoupling capacitors', 'Power budgeting', 'Footprints & land patterns'],
        projects: [
          { name: 'Regulated supply', detail: 'Design a 5V→3.3V regulator section with input/output protection.' },
        ],
        resources: [
          { name: 'TI power design seminars', kind: 'Article' },
          { name: 'Manufacturer datasheets & app notes', kind: 'Reference' },
        ],
      },
      {
        id: 'pcb-3',
        title: 'PCB Layout & Routing',
        level: 'Intermediate',
        goal: 'Lay out a two-layer board following design rules and good placement practice.',
        skills: ['Component placement', 'Layer stackup', 'Trace width & current capacity', 'Routing (manual & auto)', 'Design rule check (DRC)'],
        projects: [
          { name: 'MCU breakout board', detail: 'Route a two-layer MCU breakout with headers, decoupling, and USB.' },
        ],
        resources: [
          { name: 'KiCad / Altium layout guides', kind: 'Docs' },
          { name: 'PCB Design Tutorial (R. Wilson)', kind: 'Article' },
        ],
      },
      {
        id: 'pcb-4',
        title: 'Signal Integrity & Power Integrity',
        level: 'Intermediate',
        goal: 'Handle high-speed signals and clean power delivery on multilayer boards.',
        skills: ['Impedance-controlled routing', 'Differential pairs', 'Return paths & ground planes', 'Decoupling strategy', 'EMI basics'],
        projects: [
          { name: 'USB 2.0 layout', detail: 'Route a controlled-impedance USB differential pair with proper return path.' },
        ],
        resources: [
          { name: 'Signal Integrity (E. Bogatin)', kind: 'Book' },
          { name: 'Eric Bogatin\'s SI rules', kind: 'Article' },
        ],
      },
      {
        id: 'pcb-5',
        title: 'Manufacturing & DFM',
        level: 'Advanced',
        goal: 'Prepare a board for fabrication and assembly with manufacturing in mind.',
        skills: ['Gerber/Drill/Pick-and-Place files', 'Design for Manufacturing (DFM)', 'Panelization', 'Assembly notes', 'Testing (ICT/flying probe)'],
        projects: [
          { name: 'Production-ready board', detail: 'Take a design from layout through Gerber export and a DFM review checklist.' },
        ],
        resources: [
          { name: 'JLCPCB / PCBWay capability guides', kind: 'Reference' },
          { name: 'IPC standards overview', kind: 'Standard' },
        ],
      },
    ],
  },
};

// ---------------------------------------------------------------------------
// LEARNING TRACKS
// Full content for all three careers, imported from per-career content files.
// ---------------------------------------------------------------------------

import { embeddedTrack } from './content/embedded';
import { vlsiTrack } from './content/vlsi';
import { pcbTrack } from './content/pcb';

export const learningTracks: Record<string, LearningTrack> = {
  embedded_software_engineer: embeddedTrack,
  vlsi_design_engineer: vlsiTrack,
  pcb_design_engineer: pcbTrack,
};

export const stageIcon: Record<string, LucideIcon> = {
  Beginner: GraduationCap,
  Intermediate: Wrench,
  Advanced: Rocket,
};

export const resourceIcons: Record<string, LucideIcon> = {
  Book: BookOpen,
  Course: GraduationCap,
  'Free course': GraduationCap,
  Datasheet: CircuitBoard,
  Tutorial: TerminalSquare,
  Article: BookOpen,
  Docs: BookOpen,
  Tool: Wrench,
  Practice: GitBranch,
  Reference: BookOpen,
  Standard: ShieldCheck,
};

export const careerIcons: Record<string, LucideIcon> = {
  embedded: Cpu,
  vlsi: Layers,
  pcb: Radio,
};

export const learningLevelIcon: Record<string, LucideIcon> = {
  Beginner: GraduationCap,
  Intermediate: Gauge,
  Advanced: Rocket,
};
