import type { SandboxSymbol } from './types';

export type SandboxCompDef = {
  type: string;
  name: string;
  category: 'Microcontroller' | 'Logic' | 'Passive' | 'Output' | 'Input' | 'Power' | 'Sensor';
  symbol: SandboxSymbol;
  /** gradient for the 3D block face */
  gradient: string;
  /** short description shown under the block */
  blurb: string;
  /** ports used on canvas */
  ports: { id: string; label: string; side: 'left' | 'right' | 'top' | 'bottom' }[];
  width: number;
  height: number;
};

export const SANDBOX_COMPONENTS: SandboxCompDef[] = [
  {
    type: 'arduino',
    name: 'Arduino UNO',
    category: 'Microcontroller',
    symbol: 'mcu',
    gradient: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
    blurb: 'ATmega328P, 14 digital + 6 analog pins',
    width: 180,
    height: 110,
    ports: [
      { id: '5V', label: '5V', side: 'left' },
      { id: 'GND', label: 'GND', side: 'left' },
      { id: 'A0', label: 'A0', side: 'left' },
      { id: 'D7', label: 'D7', side: 'right' },
      { id: 'D8', label: 'D8', side: 'right' },
      { id: 'D13', label: 'D13', side: 'right' },
    ],
  },
  {
    type: '8051',
    name: '8051 MCU',
    category: 'Microcontroller',
    symbol: 'mcu_8051',
    gradient: 'linear-gradient(135deg, #166534, #16a34a)',
    blurb: '8-bit, 4 ports P0–P3',
    width: 170,
    height: 100,
    ports: [
      { id: 'VCC', label: 'VCC', side: 'left' },
      { id: 'GND', label: 'GND', side: 'left' },
      { id: 'P10', label: 'P1.0', side: 'right' },
      { id: 'P11', label: 'P1.1', side: 'right' },
      { id: 'P20', label: 'P2.0', side: 'right' },
    ],
  },
  {
    type: 'led',
    name: 'LED',
    category: 'Output',
    symbol: 'led',
    gradient: 'linear-gradient(135deg, #f87171, #fbbf24)',
    blurb: '5 mm indicator LED',
    width: 64,
    height: 64,
    ports: [
      { id: 'A', label: 'Anode', side: 'left' },
      { id: 'K', label: 'Cathode', side: 'right' },
    ],
  },
  {
    type: 'resistor',
    name: 'Resistor 220Ω',
    category: 'Passive',
    symbol: 'resistor',
    gradient: 'linear-gradient(135deg, #d4a574, #b8860b)',
    blurb: 'Current limiting resistor',
    width: 90,
    height: 28,
    ports: [
      { id: 'A', label: 'Leg A', side: 'left' },
      { id: 'B', label: 'Leg B', side: 'right' },
    ],
  },
  {
    type: 'resistor_10k',
    name: 'Resistor 10kΩ',
    category: 'Passive',
    symbol: 'resistor',
    gradient: 'linear-gradient(135deg, #a3a3a3, #6b7280)',
    blurb: 'Pull-up / divider resistor',
    width: 90,
    height: 28,
    ports: [
      { id: 'A', label: 'Leg A', side: 'left' },
      { id: 'B', label: 'Leg B', side: 'right' },
    ],
  },
  {
    type: 'capacitor',
    name: 'Capacitor',
    category: 'Passive',
    symbol: 'capacitor',
    gradient: 'linear-gradient(135deg, #60a5fa, #3b82f6)',
    blurb: 'Decoupling / smoothing cap',
    width: 56,
    height: 44,
    ports: [
      { id: 'A', label: 'A', side: 'left' },
      { id: 'B', label: 'B', side: 'right' },
    ],
  },
  {
    type: 'crystal',
    name: 'Crystal Oscillator',
    category: 'Passive',
    symbol: 'crystal',
    gradient: 'linear-gradient(135deg, #e0e7ff, #a5b4fc)',
    blurb: '12 MHz clock source',
    width: 72,
    height: 40,
    ports: [
      { id: 'A', label: 'XTAL1', side: 'left' },
      { id: 'B', label: 'XTAL2', side: 'right' },
    ],
  },
  {
    type: 'switch',
    name: 'Push Button',
    category: 'Input',
    symbol: 'switch',
    gradient: 'linear-gradient(135deg, #6b8aad, #475569)',
    blurb: 'Momentary tactile switch',
    width: 72,
    height: 56,
    ports: [
      { id: 'A', label: 'Pin 1', side: 'left' },
      { id: 'B', label: 'Pin 2', side: 'right' },
    ],
  },
  {
    type: 'battery',
    name: '9V Battery',
    category: 'Power',
    symbol: 'battery',
    gradient: 'linear-gradient(135deg, #1e40af, #3b82f6)',
    blurb: '9 V power source',
    width: 52,
    height: 80,
    ports: [
      { id: 'P', label: '+', side: 'top' },
      { id: 'N', label: '-', side: 'bottom' },
    ],
  },
  {
    type: 'gnd',
    name: 'Ground',
    category: 'Power',
    symbol: 'gnd',
    gradient: 'linear-gradient(135deg, #475569, #1e293b)',
    blurb: 'Ground reference',
    width: 48,
    height: 32,
    ports: [
      { id: 'IN', label: 'IN', side: 'top' },
    ],
  },
  {
    type: 'motor',
    name: 'DC Motor',
    category: 'Output',
    symbol: 'motor',
    gradient: 'linear-gradient(135deg, #7c3aed, #a855f7)',
    blurb: 'Brushed DC motor',
    width: 80,
    height: 60,
    ports: [
      { id: 'A', label: '+', side: 'left' },
      { id: 'B', label: '-', side: 'right' },
    ],
  },
  {
    type: 'buzzer',
    name: 'Buzzer',
    category: 'Output',
    symbol: 'motor',
    gradient: 'linear-gradient(135deg, #be185d, #ec4899)',
    blurb: 'Piezo buzzer',
    width: 72,
    height: 60,
    ports: [
      { id: 'A', label: '+', side: 'left' },
      { id: 'B', label: '-', side: 'right' },
    ],
  },
  {
    type: 'seven_seg',
    name: '7-Segment Display',
    category: 'Output',
    symbol: 'display_7seg',
    gradient: 'linear-gradient(135deg, #1e3a8a, #3b82f6)',
    blurb: 'Common cathode digit display',
    width: 96,
    height: 130,
    ports: [
      { id: 'A', label: 'a', side: 'left' },
      { id: 'B', label: 'b', side: 'left' },
      { id: 'C', label: 'COM', side: 'right' },
    ],
  },
  {
    type: 'regulator',
    name: 'LM7805 Regulator',
    category: 'Power',
    symbol: 'regulator',
    gradient: 'linear-gradient(135deg, #0891b2, #06b6d4)',
    blurb: '5V linear regulator (TO-220)',
    width: 100,
    height: 60,
    ports: [
      { id: 'IN', label: 'IN', side: 'left' },
      { id: 'GND', label: 'GND', side: 'bottom' },
      { id: 'OUT', label: 'OUT', side: 'right' },
    ],
  },
  {
    type: 'gate_and',
    name: 'AND Gate',
    category: 'Logic',
    symbol: 'gate_and',
    gradient: 'linear-gradient(135deg, #1e3a8a, #3730a3)',
    blurb: '74HC08 quad AND gate',
    width: 90,
    height: 60,
    ports: [
      { id: 'A', label: 'A', side: 'left' },
      { id: 'B', label: 'B', side: 'left' },
      { id: 'Y', label: 'Y', side: 'right' },
    ],
  },
  {
    type: 'gate_or',
    name: 'OR Gate',
    category: 'Logic',
    symbol: 'gate_or',
    gradient: 'linear-gradient(135deg, #166534, #15803d)',
    blurb: '74HC32 quad OR gate',
    width: 90,
    height: 60,
    ports: [
      { id: 'A', label: 'A', side: 'left' },
      { id: 'B', label: 'B', side: 'left' },
      { id: 'Y', label: 'Y', side: 'right' },
    ],
  },
  {
    type: 'gate_not',
    name: 'NOT Gate',
    category: 'Logic',
    symbol: 'gate_not',
    gradient: 'linear-gradient(135deg, #991b1b, #dc2626)',
    blurb: '74HC04 inverter',
    width: 80,
    height: 56,
    ports: [
      { id: 'A', label: 'A', side: 'left' },
      { id: 'Y', label: 'Y', side: 'right' },
    ],
  },
  {
    type: 'gate_xor',
    name: 'XOR Gate',
    category: 'Logic',
    symbol: 'gate_xor',
    gradient: 'linear-gradient(135deg, #78350f, #d97706)',
    blurb: '74HC86 quad XOR gate',
    width: 90,
    height: 60,
    ports: [
      { id: 'A', label: 'A', side: 'left' },
      { id: 'B', label: 'B', side: 'left' },
      { id: 'Y', label: 'Y', side: 'right' },
    ],
  },
  {
    type: 'flipflop',
    name: 'D Flip-Flop',
    category: 'Logic',
    symbol: 'flipflop',
    gradient: 'linear-gradient(135deg, #4c1d95, #7c3aed)',
    blurb: '74HC74 edge-triggered FF',
    width: 100,
    height: 80,
    ports: [
      { id: 'D', label: 'D', side: 'left' },
      { id: 'CLK', label: 'CLK', side: 'left' },
      { id: 'Q', label: 'Q', side: 'right' },
      { id: 'NQ', label: 'Q̄', side: 'right' },
    ],
  },
  {
    type: 'ic555',
    name: 'IC 555 Timer',
    category: 'Power',
    symbol: 'chip',
    gradient: 'linear-gradient(135deg, #7c2d12, #ea580c)',
    blurb: 'Astable/monostable timer',
    width: 100,
    height: 70,
    ports: [
      { id: 'VCC', label: 'VCC', side: 'left' },
      { id: 'GND', label: 'GND', side: 'left' },
      { id: 'OUT', label: 'OUT', side: 'right' },
    ],
  },
  {
    type: 'transistor',
    name: 'NPN Transistor',
    category: 'Passive',
    symbol: 'transistor',
    gradient: 'linear-gradient(135deg, #334155, #0f172a)',
    blurb: '2N2222 TO-92, switching / amplifying',
    width: 64,
    height: 56,
    ports: [
      { id: 'E', label: 'E', side: 'left' },
      { id: 'B', label: 'B', side: 'bottom' },
      { id: 'C', label: 'C', side: 'right' },
    ],
  },
  {
    type: 'breadboard',
    name: 'Breadboard',
    category: 'Passive',
    symbol: 'breadboard',
    gradient: 'linear-gradient(135deg, #f8fafc, #e2e8f0)',
    blurb: 'Solderless prototyping board',
    width: 200,
    height: 120,
    ports: [
      { id: 'A', label: 'T1', side: 'left' },
      { id: 'B', label: 'T2', side: 'right' },
    ],
  },
  {
    type: 'lm35',
    name: 'LM35 Sensor',
    category: 'Sensor',
    symbol: 'chip',
    gradient: 'linear-gradient(135deg, #991b1b, #ef4444)',
    blurb: 'Analog temperature sensor',
    width: 80,
    height: 60,
    ports: [
      { id: 'VCC', label: 'VCC', side: 'left' },
      { id: 'GND', label: 'GND', side: 'left' },
      { id: 'OUT', label: 'OUT', side: 'right' },
    ],
  },
];

export const COMP_DEF_BY_TYPE: Record<string, SandboxCompDef> = Object.fromEntries(
  SANDBOX_COMPONENTS.map((c) => [c.type, c]),
);

export function compDefByType(type: string): SandboxCompDef | undefined {
  return COMP_DEF_BY_TYPE[type];
}

/** Which components are shown in the carousel for each track */
export const TRACK_COMPONENTS: Record<string, string[]> = {
  embedded: [
    'arduino', '8051', 'led', 'resistor', 'capacitor', 'crystal',
    'switch', 'battery', 'gnd', 'motor', 'buzzer', 'seven_seg', 'lm35',
    'transistor', 'breadboard',
  ],
  vlsi: [
    'gate_and', 'gate_or', 'gate_not', 'gate_xor', 'flipflop',
    'led', 'resistor', 'switch', 'battery', 'gnd',
  ],
  pcb: [
    'regulator', 'ic555', 'led', 'resistor', 'capacitor', 'battery',
    'gnd', 'motor', 'lm35', 'arduino', 'transistor', 'breadboard',
  ],
};
