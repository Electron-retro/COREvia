import type { SandboxProject, CanvasComponent } from './types';

let s = 0;
const seed = (type: string, x: number, y: number): CanvasComponent => ({ uid: `seed-${s++}`, type, x, y });

export const embeddedProjects: SandboxProject[] = [
  {
    id: 'emb-env-monitoring',
    track: 'embedded',
    badge: 'Project 1',
    title: 'Smart Environmental Monitoring System',
    level: 'Beginner',
    skills: ['Embedded C', 'Microcontrollers', 'Sensor Interfacing', 'ADC & Data Acquisition'],
    objective:
      'Develop a microcontroller-based system that collects environmental information using sensors and processes the data. ' +
      'This project teaches how raw analog signals from a temperature sensor are digitized through the ADC and turned into meaningful readings.',
    steps: [
      'Place the Arduino, the LM35 temperature sensor and a ground symbol on the canvas.',
      'Connect LM35 VCC to Arduino 5V and LM35 GND to Arduino GND.',
      'Connect the LM35 OUT pin to analog input A0.',
      'In loop(), call analogRead(A0) to sample the sensor through the 10-bit ADC.',
      'Convert the reading to engineering units and process it (average, threshold, alert).',
      'Check Output to verify the acquisition chain is wired correctly.',
    ],
    bom: ['Arduino UNO board', '1 x LM35 Temperature Sensor', 'Breadboard', 'Jumper Wires', 'USB Cable'],
    schematic: {
      parts: [
        { id: 'uno', symbol: 'mcu', label: 'Arduino UNO', x: 20, y: 30, left: ['5V', 'GND'], right: ['A0'] },
        { id: 'lm', symbol: 'chip', label: 'LM35', x: 260, y: 210, left: ['VCC', 'GND'], right: ['OUT'] },
        { id: 'gnd', symbol: 'gnd', label: 'GND', x: 200, y: 280 },
      ],
      wires: [['uno.5V', 'lm.VCC'], ['uno.GND', 'lm.GND'], ['lm.OUT', 'uno.A0'], ['uno.GND', 'gnd.IN']],
    },
    requiredConnections: [
      { from: 'uno.5V', to: 'lm35.VCC', hint: 'The sensor needs 5V on its VCC pin to power up.' },
      { from: 'lm35.OUT', to: 'uno.A0', hint: 'The sensor output must reach analog pin A0 so the ADC can sample it.' },
      { from: 'lm35.GND', to: 'gnd.IN', hint: 'The sensor GND must share ground with the microcontroller for a valid reading.' },
    ],
    forbidden: [
      { from: 'uno.5V', to: 'gnd.IN', hint: 'Short circuit: 5V wired straight to ground will damage the board.' },
      { from: 'uno.5V', to: 'lm35.OUT', hint: 'Do not wire 5V into the sensor output — it will damage the analog pin.' },
    ],
    seedComponents: [
      seed('arduino', 50, 60),
      seed('lm35', 400, 200),
      seed('gnd', 200, 290),
    ],
  },
  {
    id: 'emb-energy-monitoring',
    track: 'embedded',
    badge: 'Project 2',
    title: 'Smart Energy Monitoring System',
    level: 'Beginner',
    skills: ['Embedded C', 'Sensor Interfacing', 'Data Acquisition', 'Communication Protocols'],
    objective:
      'Design a system that monitors electrical energy measurements using sensors and displays collected information. ' +
      'This project teaches current sensing, scaling circuits, and sending measurements over a serial link for display and logging.',
    steps: [
      'Place the Arduino, the LM35 (standing in for the analog energy sensor), a series resistor and a ground symbol.',
      'Connect the sensor output through the resistor to analog pin A0.',
      'Power the sensor from the 5V rail and tie its ground to the common ground.',
      'In loop(), sample the channel, apply the calibration factor, and accumulate the energy reading.',
      'Send formatted measurements over Serial at a fixed baud rate every second.',
      'Check Output to validate the measurement and reporting path.',
    ],
    bom: ['Arduino UNO board', '1 x Analog Energy Sensor (ACS712 class)', '1 x 10kΩ Resistor', 'Breadboard', 'Jumper Wires', 'USB Cable'],
    schematic: {
      parts: [
        { id: 'uno', symbol: 'mcu', label: 'Arduino UNO', x: 20, y: 30, left: ['5V', 'GND'], right: ['A0'] },
        { id: 'lm', symbol: 'chip', label: 'Sensor', x: 260, y: 210, left: ['VCC', 'GND'], right: ['OUT'] },
        { id: 'res', symbol: 'resistor', label: '10kΩ', x: 260, y: 60 },
        { id: 'gnd', symbol: 'gnd', label: 'GND', x: 150, y: 280 },
      ],
      wires: [
        ['uno.5V', 'lm.VCC'], ['uno.GND', 'lm.GND'], ['lm.OUT', 'res.A'], ['res.B', 'uno.A0'], ['uno.GND', 'gnd.IN'],
      ],
    },
    requiredConnections: [
      { from: 'lm35.OUT', to: 'resistor.A', hint: 'The sensor output must pass through the conditioning resistor first.' },
      { from: 'resistor.B', to: 'uno.A0', hint: 'The conditioned signal must arrive at analog pin A0 for sampling.' },
      { from: 'lm35.GND', to: 'gnd.IN', hint: 'All grounds must be common for accurate measurement.' },
    ],
    forbidden: [
      { from: 'uno.5V', to: 'gnd.IN', hint: 'Short circuit: never connect 5V directly to ground.' },
    ],
    seedComponents: [
      seed('arduino', 50, 60),
      seed('lm35', 420, 200),
      seed('resistor', 300, 80),
      seed('gnd', 180, 290),
    ],
  },
  {
    id: 'emb-can-dashboard',
    track: 'embedded',
    badge: 'Project 3',
    title: 'CAN-Based Automotive Dashboard Simulator',
    level: 'Intermediate',
    skills: ['CAN Protocol', 'Embedded Programming', 'Communication Interfaces', 'Data Processing'],
    objective:
      'Create a simulated automotive dashboard that receives CAN messages and displays vehicle information. ' +
      'This project teaches message-based bus communication: one node broadcasts data and the dashboard node parses and renders it.',
    steps: [
      'Place the transmitter Arduino (ECU node), the dashboard Arduino, an LED cluster (tell-tale) and a ground symbol.',
      'Wire the transmitter serial output pin D7 to the dashboard receive pin D8 — this is the simulated CAN bus link.',
      'Ground both boards to a common reference, as a real CAN network requires.',
      'On the transmitter, pack vehicle values (speed, temperature) into fixed-length messages.',
      'On the dashboard, parse each message, update the tell-tale LED, and flag corrupted frames by ID.',
      'Check Output to confirm the bus link and display wiring are correct.',
    ],
    bom: ['2 x Arduino UNO boards', '1 x LED (tell-tale indicator)', '1 x 220Ω Resistor', 'Breadboard', 'Jumper Wires', 'USB Cables'],
    schematic: {
      parts: [
        { id: 'uno', symbol: 'mcu', label: 'ECU Node', x: 20, y: 40, left: ['5V', 'GND'], right: ['D7'] },
        { id: 'uno2', symbol: 'mcu', label: 'Dashboard', x: 260, y: 40, left: ['GND', 'A0'], right: ['D8'] },
        { id: 'led', symbol: 'led', label: 'Tell-tale', x: 520, y: 40 },
        { id: 'res', symbol: 'resistor', label: '220Ω', x: 520, y: 160 },
        { id: 'gnd', symbol: 'gnd', label: 'GND', x: 200, y: 260 },
      ],
      wires: [
        ['uno.D7', 'uno2.D8'], ['uno2.D13', 'res.A'], ['res.B', 'led.A'], ['led.K', 'gnd.IN'], ['uno.GND', 'gnd.IN'],
      ],
    },
    requiredConnections: [
      { from: 'uno.D7', to: 'uno2.D8', hint: 'The ECU transmit line must reach the dashboard receive line — this is the simulated CAN bus.' },
      { from: 'resistor.B', to: 'led.A', hint: 'The dashboard indicator must be driven through the current-limiting resistor.' },
      { from: 'uno.GND', to: 'gnd.IN', hint: 'Both nodes must share a common ground for the bus link to work.' },
    ],
    forbidden: [
      { from: 'uno.5V', to: 'gnd.IN', hint: 'Short circuit: power rail tied to ground would brown out the whole bus.' },
    ],
    seedComponents: [
      seed('arduino', 40, 60),
      seed('arduino', 300, 60),
      seed('resistor', 520, 160),
      seed('led', 560, 60),
      seed('gnd', 220, 300),
    ],
  },
  {
    id: 'emb-predictive-maintenance',
    track: 'embedded',
    badge: 'Project 4',
    title: 'Industrial Predictive Maintenance System',
    level: 'Intermediate',
    skills: ['Sensor Data Processing', 'Signal Analysis', 'Embedded Systems', 'Industrial IoT'],
    objective:
      'Develop a monitoring system that analyses simulated vibration and temperature data to identify unusual machine behaviour. ' +
      'This project teaches baseline-vs-live signal comparison, threshold detection, and alarm actuation used in Industry 4.0 maintenance.',
    steps: [
      'Place the Arduino, the vibration/temperature sensor (LM35), the buzzer alarm, a push button (acknowledge) and a ground symbol.',
      'Connect the sensor output to analog pin A0 and power it from 5V.',
      'Connect the buzzer to PWM pin D9 and the acknowledge button to D2 with a pull-up.',
      'In setup(), sample the sensor for a baseline; in loop(), compare live readings against it.',
      'If the deviation exceeds the threshold, sound the buzzer until the button acknowledges it.',
      'Check Output to verify the monitoring and alarm chain.',
    ],
    bom: ['Arduino UNO board', '1 x Vibration/Temperature Sensor (LM35)', '1 x Piezo Buzzer', '1 x Push Button', '1 x 10kΩ Resistor', 'Breadboard', 'Jumper Wires'],
    schematic: {
      parts: [
        { id: 'uno', symbol: 'mcu', label: 'Arduino UNO', x: 10, y: 30, left: ['5V', 'GND'], right: ['D2', 'D9', 'A0'] },
        { id: 'lm', symbol: 'chip', label: 'Sensor', x: 240, y: 220, left: ['VCC', 'GND'], right: ['OUT'] },
        { id: 'btn', symbol: 'switch', label: 'Ack', x: 250, y: 40 },
        { id: 'bz', symbol: 'motor', label: 'Buzzer', x: 420, y: 140 },
        { id: 'gnd', symbol: 'gnd', label: 'GND', x: 150, y: 280 },
      ],
      wires: [
        ['uno.5V', 'lm.VCC'], ['uno.GND', 'lm.GND'], ['lm.OUT', 'uno.A0'],
        ['uno.D2', 'btn.A'], ['btn.B', 'gnd.IN'],
        ['uno.D9', 'bz.A'], ['bz.B', 'gnd.IN'], ['uno.GND', 'gnd.IN'],
      ],
    },
    requiredConnections: [
      { from: 'lm35.OUT', to: 'uno.A0', hint: 'The machine sensor must feed analog pin A0 for condition monitoring.' },
      { from: 'uno.D9', to: 'buzzer.A', hint: 'The alarm buzzer must be driven by the output pin.' },
      { from: 'switch.B', to: 'gnd.IN', hint: 'The acknowledge button needs to pull to ground when pressed.' },
    ],
    forbidden: [
      { from: 'uno.5V', to: 'gnd.IN', hint: 'Short circuit: 5V to ground would fault the monitoring node.' },
    ],
    seedComponents: [
      seed('arduino', 30, 60),
      seed('lm35', 400, 220),
      seed('switch', 330, 80),
      seed('buzzer', 520, 160),
      seed('gnd', 200, 310),
    ],
  },
  {
    id: 'emb-tinyml-edge',
    track: 'embedded',
    badge: 'Project 5',
    title: 'TinyML-Based Edge AI Device',
    level: 'Advanced',
    skills: ['Embedded AI', 'TinyML Concepts', 'Model Deployment', 'Microcontroller Programming'],
    objective:
      'Design an embedded device that performs a small machine-learning task locally without depending entirely on cloud processing. ' +
      'This project teaches the edge-AI pipeline: sensor input, local inference on the MCU, and output classification — all on-device.',
    steps: [
      'Place the Arduino, the LM35 as the edge input sensor, the 7-segment display as the classification output, an LED and a ground symbol.',
      'Connect the sensor to analog pin A0 and the display segments to D7 and D8.',
      'Drive the class indicator LED through a resistor from D13.',
      'In firmware, run a sliding window over sensor samples and compute features locally.',
      'Apply the trained thresholds (the deployed model) to classify the window and show the predicted class on the display.',
      'Check Output to validate the on-device inference wiring.',
    ],
    bom: ['Arduino UNO board', '1 x Analog Sensor (LM35)', '1 x 7-Segment Display', '1 x LED', '1 x 220Ω Resistor', 'Breadboard', 'Jumper Wires'],
    schematic: {
      parts: [
        { id: 'uno', symbol: 'mcu', label: 'Edge Device', x: 10, y: 30, left: ['5V', 'GND'], right: ['D7', 'D8', 'D13', 'A0'] },
        { id: 'lm', symbol: 'chip', label: 'Sensor', x: 240, y: 220, left: ['VCC', 'GND'], right: ['OUT'] },
        { id: 'seg', symbol: 'display_7seg', label: 'Class', x: 260, y: 30, left: ['a', 'b'], right: ['COM'] },
        { id: 'led', symbol: 'led', label: 'Alert', x: 460, y: 30 },
        { id: 'res', symbol: 'resistor', label: '220Ω', x: 460, y: 150 },
        { id: 'gnd', symbol: 'gnd', label: 'GND', x: 140, y: 300 },
      ],
      wires: [
        ['uno.5V', 'lm.VCC'], ['uno.GND', 'lm.GND'], ['lm.OUT', 'uno.A0'],
        ['uno.D7', 'seg.a'], ['uno.D8', 'seg.b'], ['seg.COM', 'gnd.IN'],
        ['uno.D13', 'res.A'], ['res.B', 'led.A'], ['led.K', 'gnd.IN'], ['uno.GND', 'gnd.IN'],
      ],
    },
    requiredConnections: [
      { from: 'lm35.OUT', to: 'uno.A0', hint: 'The edge sensor must feed the ADC input for local feature extraction.' },
      { from: 'uno.D7', to: 'seven_seg.A', hint: 'The inference result drives the display through the segment pins.' },
      { from: 'resistor.B', to: 'led.A', hint: 'The alert LED must be driven through its series resistor.' },
    ],
    forbidden: [
      { from: 'uno.5V', to: 'gnd.IN', hint: 'Short circuit: power rail to ground would reset the edge device.' },
    ],
    seedComponents: [
      seed('arduino', 30, 60),
      seed('lm35', 380, 230),
      seed('seven_seg', 280, 60),
      seed('resistor', 500, 170),
      seed('led', 540, 60),
      seed('gnd', 160, 320),
    ],
  },
];
