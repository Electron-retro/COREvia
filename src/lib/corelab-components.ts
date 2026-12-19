export type PinType = 'power' | 'ground' | 'signal' | 'digital' | 'analog' | 'pwm';

export type PinDef = {
  id: string;
  label: string;
  type: PinType;
  /** Relative position on the component body (0-100% x, 0-100% y) */
  x: number;
  y: number;
};

export type ComponentShape =
  | 'arduino'
  | 'led'
  | 'resistor'
  | 'button'
  | 'buzzer'
  | 'battery'
  | 'sensor_3pin'
  | 'sensor_2pin';

export type ComponentDef = {
  type: string;
  name: string;
  category: 'microcontroller' | 'output' | 'input' | 'passive' | 'power' | 'sensor';
  shape: ComponentShape;
  color: string;
  width: number;
  height: number;
  pins: PinDef[];
  description: string;
  wiring: string;
  defaultCode: string;
  isMicrocontroller?: boolean;
};

export const componentDefs: ComponentDef[] = [
  {
    type: 'arduino_uno',
    name: 'Arduino Uno',
    category: 'microcontroller',
    shape: 'arduino',
    color: '#0d6e6e',
    width: 200,
    height: 110,
    isMicrocontroller: true,
    description: '8-bit ATmega328P with 14 digital and 6 analog pins.',
    wiring: 'Power via USB or 5V/GND pins. Connect components to digital/analog pins.',
    defaultCode: `void setup() {
  Serial.begin(9600);
  Serial.println("Arduino ready");
}

void loop() {
  // Your code here
}`,
    pins: [
      { id: '5V', label: '5V', type: 'power', x: 0, y: 25 },
      { id: 'GND', label: 'GND', type: 'ground', x: 0, y: 45 },
      { id: 'A0', label: 'A0', type: 'analog', x: 0, y: 70 },
      { id: 'D2', label: 'D2', type: 'digital', x: 0, y: 85 },
      { id: 'D7', label: 'D7', type: 'digital', x: 100, y: 85 },
      { id: 'D8', label: 'D8', type: 'digital', x: 100, y: 72 },
      { id: 'D9', label: 'D9', type: 'pwm', x: 100, y: 59 },
      { id: 'D10', label: 'D10', type: 'pwm', x: 100, y: 46 },
      { id: 'D11', label: 'D11', type: 'pwm', x: 100, y: 33 },
      { id: 'D12', label: 'D12', type: 'digital', x: 100, y: 20 },
      { id: 'D13', label: 'D13', type: 'digital', x: 100, y: 8 },
    ],
  },
  {
    type: 'led',
    name: 'LED',
    category: 'output',
    shape: 'led',
    color: '#fbbf24',
    width: 50,
    height: 90,
    description: 'Light Emitting Diode — lights up when current flows anode to cathode.',
    wiring: 'Anode (long leg) to a resistor, then to a digital pin. Cathode (short leg) to GND.',
    defaultCode: '',
    pins: [
      { id: 'anode', label: '+', type: 'signal', x: 50, y: 0 },
      { id: 'cathode', label: '-', type: 'ground', x: 50, y: 100 },
    ],
  },
  {
    type: 'resistor',
    name: 'Resistor 220Ω',
    category: 'passive',
    shape: 'resistor',
    color: '#c4a06a',
    width: 110,
    height: 30,
    description: 'Limits current to protect LEDs and other sensitive components.',
    wiring: 'Place in series between the Arduino pin and the LED anode.',
    defaultCode: '',
    pins: [
      { id: 'leg1', label: 'A', type: 'signal', x: 0, y: 50 },
      { id: 'leg2', label: 'B', type: 'signal', x: 100, y: 50 },
    ],
  },
  {
    type: 'push_button',
    name: 'Push Button',
    category: 'input',
    shape: 'button',
    color: '#6b8aad',
    width: 72,
    height: 72,
    description: 'Momentary switch — closes circuit when pressed.',
    wiring: 'One side to a digital pin (INPUT_PULLUP), other side to GND.',
    defaultCode: '',
    pins: [
      { id: 'pin1', label: '1', type: 'signal', x: 0, y: 50 },
      { id: 'pin2', label: '2', type: 'ground', x: 100, y: 50 },
    ],
  },
  {
    type: 'buzzer',
    name: 'Piezo Buzzer',
    category: 'output',
    shape: 'buzzer',
    color: '#7c3aed',
    width: 72,
    height: 72,
    description: 'Produces tones when driven with PWM. Use tone()/noTone().',
    wiring: 'Positive to a PWM pin (3,5,6,9,10,11). Negative to GND.',
    defaultCode: '',
    pins: [
      { id: 'pos', label: '+', type: 'pwm', x: 50, y: 0 },
      { id: 'neg', label: '-', type: 'ground', x: 50, y: 100 },
    ],
  },
  {
    type: 'battery',
    name: '9V Battery',
    category: 'power',
    shape: 'battery',
    color: '#1e40af',
    width: 55,
    height: 95,
    description: 'Provides power. Connect + to 5V/VIN and - to GND.',
    wiring: 'Positive terminal to Arduino VIN or 5V. Negative to GND.',
    defaultCode: '',
    pins: [
      { id: 'pos', label: '+', type: 'power', x: 50, y: 0 },
      { id: 'neg', label: '-', type: 'ground', x: 50, y: 100 },
    ],
  },
  {
    type: 'temp_sensor',
    name: 'LM35 Sensor',
    category: 'sensor',
    shape: 'sensor_3pin',
    color: '#dc2626',
    width: 72,
    height: 80,
    description: 'Analog temperature sensor. 10mV per °C. Range -55 to 150°C.',
    wiring: 'VCC to 5V, OUT to analog pin (A0-A5), GND to GND.',
    defaultCode: '',
    pins: [
      { id: 'vcc', label: 'VCC', type: 'power', x: 0, y: 30 },
      { id: 'out', label: 'OUT', type: 'analog', x: 0, y: 50 },
      { id: 'gnd', label: 'GND', type: 'ground', x: 0, y: 70 },
    ],
  },
  {
    type: 'ldr',
    name: 'LDR (Light)',
    category: 'sensor',
    shape: 'sensor_2pin',
    color: '#f59e0b',
    width: 72,
    height: 72,
    description: 'Light Dependent Resistor. Resistance changes with light.',
    wiring: 'Voltage divider: one leg to 5V, other to analog pin + 10K resistor to GND.',
    defaultCode: '',
    pins: [
      { id: 'leg1', label: 'A', type: 'power', x: 0, y: 50 },
      { id: 'leg2', label: 'B', type: 'analog', x: 100, y: 50 },
    ],
  },
  {
    type: 'water_sensor',
    name: 'Water Sensor',
    category: 'sensor',
    shape: 'sensor_3pin',
    color: '#0ea5e9',
    width: 72,
    height: 80,
    description: 'Detects water presence via exposed conductive traces. Analog output.',
    wiring: 'VCC to 5V, OUT to analog pin, GND to GND.',
    defaultCode: '',
    pins: [
      { id: 'vcc', label: 'VCC', type: 'power', x: 0, y: 30 },
      { id: 'out', label: 'OUT', type: 'analog', x: 0, y: 50 },
      { id: 'gnd', label: 'GND', type: 'ground', x: 0, y: 70 },
    ],
  },
  {
    type: 'sound_sensor',
    name: 'Sound Sensor',
    category: 'sensor',
    shape: 'sensor_3pin',
    color: '#8b5cf6',
    width: 72,
    height: 80,
    description: 'Microphone-based sound sensor. Analog output proportional to noise level.',
    wiring: 'VCC to 5V, OUT to analog pin, GND to GND.',
    defaultCode: '',
    pins: [
      { id: 'vcc', label: 'VCC', type: 'power', x: 0, y: 30 },
      { id: 'out', label: 'OUT', type: 'analog', x: 0, y: 50 },
      { id: 'gnd', label: 'GND', type: 'ground', x: 0, y: 70 },
    ],
  },
];

export const componentDefByType = (type: string): ComponentDef | undefined =>
  componentDefs.find((c) => c.type === type);

export const PIN_COLORS: Record<PinType, string> = {
  power: '#dc2626',
  ground: '#1f2937',
  signal: '#0d6e6e',
  digital: '#2563eb',
  analog: '#7c3aed',
  pwm: '#059669',
};

export const defaultCoreLabCode = `/*
 * CoreLab Project Code
 *
 * Write Arduino-style code here. Click "Simulate" to compile
 * and run it with the CoreLab simulation runtime.
 *
 * Functions: pinMode, digitalWrite, digitalRead, analogRead,
 * analogWrite, delay, tone, noTone, Serial.print/println
 */

void setup() {
  Serial.begin(9600);
  Serial.println("CoreLab ready");
}

void loop() {
  // Your code here
}`;
