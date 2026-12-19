import type { SandboxProject, CanvasComponent } from './types';

let s = 0;
const seed = (type: string, x: number, y: number): CanvasComponent => ({ uid: `seed-${s++}`, type, x, y });

export const pcbProjects: SandboxProject[] = [
  {
    id: 'pcb-sensor-interface',
    track: 'pcb',
    badge: 'Project 1',
    title: 'Modular Sensor Interface PCB',
    level: 'Beginner',
    skills: ['Schematic Design', 'Component Selection', 'Footprints', 'PCB Layout'],
    objective:
      'Design a PCB that connects multiple sensor modules with a microcontroller. ' +
      'You will plan the sensor headers, conditioning components, and MCU routing that such an interface board needs before layout.',
    steps: [
      'Place the Arduino, the LM35 sensor module, a conditioning resistor, an LED status indicator and a ground symbol.',
      'Power the sensor from the 5V rail and tie all grounds to the common ground net.',
      'Route the sensor output through the conditioning resistor into analog pin A0.',
      'Route a status LED through a series resistor from D13 — every good interface board has a heartbeat indicator.',
      'Review the routing as if planning copper tracks: short sensor traces, decoupling near the MCU.',
      'Check Output to verify the interface netlist.',
    ],
    bom: ['Arduino UNO board', '1 x LM35 Sensor Module', '1 x 10kΩ Resistor', '1 x LED', '1 x 220Ω Resistor', 'PCB Prototype Board', 'Jumper Wires'],
    schematic: {
      parts: [
        { id: 'uno', symbol: 'mcu', label: 'Arduino UNO', x: 10, y: 30, left: ['5V', 'GND'], right: ['D13', 'A0'] },
        { id: 'lm', symbol: 'chip', label: 'LM35', x: 260, y: 210, left: ['VCC', 'GND'], right: ['OUT'] },
        { id: 'res', symbol: 'resistor', label: '10kΩ', x: 300, y: 80 },
        { id: 'res2', symbol: 'resistor', label: '220Ω', x: 480, y: 80 },
        { id: 'led', symbol: 'led', label: 'Status', x: 560, y: 40 },
        { id: 'gnd', symbol: 'gnd', label: 'GND', x: 160, y: 300 },
      ],
      wires: [
        ['uno.5V', 'lm.VCC'], ['uno.GND', 'lm.GND'], ['lm.OUT', 'res.A'], ['res.B', 'uno.A0'],
        ['uno.D13', 'res2.A'], ['res2.B', 'led.A'], ['led.K', 'gnd.IN'], ['uno.GND', 'gnd.IN'],
      ],
    },
    requiredConnections: [
      { from: 'lm35.OUT', to: 'resistor.A', hint: 'The sensor output must pass through its conditioning component before the MCU pin.' },
      { from: 'resistor.B', to: 'uno.A0', hint: 'The conditioned signal must arrive at the analog input.' },
      { from: 'resistor.B', to: 'led.A', hint: 'The status LED chain must reach the indicator from the MCU pin side.' },
    ],
    forbidden: [
      { from: 'uno.5V', to: 'gnd.IN', hint: 'Short circuit: the power rail must never short to the ground plane.' },
    ],
    seedComponents: [
      seed('arduino', 30, 60),
      seed('lm35', 400, 220),
      seed('resistor', 340, 90),
      seed('resistor', 520, 170),
      seed('led', 560, 60),
      seed('gnd', 200, 320),
    ],
  },
  {
    id: 'pcb-usbc-power',
    track: 'pcb',
    badge: 'Project 2',
    title: 'USB-C 5V Power Distribution PCB',
    level: 'Beginner',
    skills: ['Connectors', 'Voltage Regulation', 'Schematic Design', 'PCB Routing'],
    objective:
      'Design a low-voltage 5V power distribution board using a USB-C connector. ' +
      'You will wire the input protection, regulation, and distribution rails that such a power board provides to downstream loads.',
    steps: [
      'Place the Arduino (as the USB-C input source with a regulated 5V rail), the LM7805 regulator, two distribution outputs and a ground symbol.',
      'Connect the input source 5V to the regulator IN — on a real board this is the VBUS pin through input protection.',
      'Connect the regulator OUT to the first distribution branch (a motor load).',
      'Connect a second branch to the LED indicator through its resistor.',
      'Tie the regulator GND and all returns to the common ground plane.',
      'Check Output to verify the distribution net.',
    ],
    bom: ['USB-C Connector (VBUS 5V)', '1 x LM7805 Regulator (TO-220)', '1 x 100µF Capacitor', '1 x LED + 220Ω Resistor', '1 x 5V Load (motor/fan)', 'PCB Prototype Board'],
    schematic: {
      parts: [
        { id: 'uno', symbol: 'mcu', label: 'USB-C In', x: 20, y: 30, left: ['5V', 'GND'], right: ['D13'] },
        { id: 'reg', symbol: 'regulator', label: 'LM7805', x: 220, y: 40, left: ['IN', 'GND'], right: ['OUT'] },
        { id: 'cap', symbol: 'capacitor', label: '100µF', x: 400, y: 40 },
        { id: 'mot', symbol: 'motor', label: 'Load', x: 400, y: 160 },
        { id: 'led', symbol: 'led', label: 'Pwr OK', x: 560, y: 40 },
        { id: 'gnd', symbol: 'gnd', label: 'GND', x: 200, y: 280 },
      ],
      wires: [
        ['uno.5V', 'reg.IN'], ['reg.OUT', 'cap.A'], ['reg.OUT', 'mot.A'], ['mot.B', 'gnd.IN'],
        ['reg.GND', 'gnd.IN'], ['uno.GND', 'gnd.IN'], ['cap.B', 'gnd.IN'],
      ],
    },
    requiredConnections: [
      { from: 'uno.5V', to: 'regulator.IN', hint: 'The USB-C VBUS 5V must feed the regulator input through input protection.' },
      { from: 'regulator.OUT', to: 'capacitor.A', hint: 'The regulated rail needs its reservoir capacitor at the output.' },
      { from: 'regulator.GND', to: 'gnd.IN', hint: 'The regulator ground must bond to the ground plane.' },
    ],
    forbidden: [
      { from: 'uno.5V', to: 'gnd.IN', hint: 'Short circuit: VBUS tied to ground would trip the source protection.' },
    ],
    seedComponents: [
      seed('arduino', 30, 60),
      seed('regulator', 260, 60),
      seed('capacitor', 460, 60),
      seed('motor', 460, 180),
      seed('led', 580, 60),
      seed('gnd', 240, 300),
    ],
  },
  {
    id: 'pcb-io-expander',
    track: 'pcb',
    badge: 'Project 3',
    title: 'Multi-Channel IO Expander Board',
    level: 'Intermediate',
    skills: ['Header Design', 'Signal Routing', 'Schematic Design', 'PCB Layout'],
    objective:
      'Design an expansion board that multiplies a microcontroller\'s limited pins into several buffered outputs. ' +
      'You will route one control line into multiple buffered channels — the core discipline of fan-out and trace balancing in PCB design.',
    steps: [
      'Place the Arduino, two buffer transistor stages, two output LEDs with resistors, and a ground symbol.',
      'Route the Arduino control pin D7 to both buffer inputs — the single control net fans out to two channels.',
      'Each buffer drives its own LED branch through a series resistor.',
      'Return both LED cathodes to the ground plane.',
      'Balance the two routing branches so neither channel has a much longer path — good layout practice.',
      'Check Output to verify the fan-out routing.',
    ],
    bom: ['Arduino UNO board', '2 x NPN Transistors (2N2222)', '2 x LEDs', '2 x 220Ω Resistors', '1 x 10kΩ Resistor', 'PCB Prototype Board', 'Jumper Wires'],
    schematic: {
      parts: [
        { id: 'uno', symbol: 'mcu', label: 'Arduino UNO', x: 20, y: 40, left: ['5V', 'GND'], right: ['D7', 'D13'] },
        { id: 'q1', symbol: 'transistor', label: 'Q1', x: 240, y: 30, left: ['E'], bottom: ['B'], right: ['C'] },
        { id: 'q2', symbol: 'transistor', label: 'Q2', x: 240, y: 170, left: ['E'], bottom: ['B'], right: ['C'] },
        { id: 'res', symbol: 'resistor', label: '220Ω', x: 420, y: 30 },
        { id: 'led1', symbol: 'led', label: 'CH1', x: 560, y: 30 },
        { id: 'led2', symbol: 'led', label: 'CH2', x: 560, y: 170 },
        { id: 'gnd', symbol: 'gnd', label: 'GND', x: 180, y: 280 },
      ],
      wires: [
        ['uno.D7', 'q1.B'], ['uno.D7', 'q2.B'],
        ['q1.C', 'res.A'], ['res.B', 'led1.A'], ['led1.K', 'gnd.IN'],
        ['q2.C', 'led2.A'], ['led2.K', 'gnd.IN'], ['uno.GND', 'gnd.IN'],
      ],
    },
    requiredConnections: [
      { from: 'uno.D7', to: 'transistor.B', hint: 'The control net must fan out to the buffer transistor bases.' },
      { from: 'transistor.C', to: 'led.A', hint: 'Each buffered channel must drive its indicator through the collector.' },
      { from: 'led.K', to: 'gnd.IN', hint: 'Both channel returns must bond to the ground plane.' },
    ],
    forbidden: [
      { from: 'uno.5V', to: 'gnd.IN', hint: 'Short circuit: power rail to ground plane.' },
    ],
    seedComponents: [
      seed('arduino', 30, 60),
      seed('transistor', 260, 40),
      seed('transistor', 260, 200),
      seed('resistor', 440, 40),
      seed('led', 560, 40),
      seed('led', 560, 200),
      seed('gnd', 200, 320),
    ],
  },
  {
    id: 'pcb-rtc-timer',
    track: 'pcb',
    badge: 'Project 4',
    title: 'Precision Timing / Clock PCB',
    level: 'Intermediate',
    skills: ['Crystal Placement', 'Clock Routing', 'Decoupling', 'PCB Layout'],
    objective:
      'Design a timing board around a precision crystal oscillator feeding a microcontroller. ' +
      'Crystal placement and the load-capacitor network are the classic PCB layout challenge: short traces, tight loops, quiet ground.',
    steps: [
      'Place the Arduino, the 16 MHz crystal, two load capacitors, a reset button with pull-up and a ground symbol.',
      'Connect the crystal across the controller\'s oscillator pins — keep the loop as small as you would in copper.',
      'Connect one load capacitor from each crystal pin to ground.',
      'Wire the reset button from RST to ground and the pull-up from RST to VCC.',
      'Add the indicator LED on D13 through a resistor to show the clock is alive.',
      'Check Output to verify the timing network.',
    ],
    bom: ['Arduino UNO board (ATmega328P)', '1 x 16 MHz Crystal Oscillator', '2 x 22pF Load Capacitors', '1 x 10kΩ Resistor', '1 x Push Button (reset)', '1 x LED + 330Ω Resistor', 'PCB Prototype Board'],
    schematic: {
      parts: [
        { id: 'mcu', symbol: 'mcu', label: 'ATmega328P', x: 150, y: 30, left: ['5V', 'GND'], right: ['D13'] },
        { id: 'xtal', symbol: 'crystal', label: '16MHz', x: 20, y: 60 },
        { id: 'c1', symbol: 'capacitor', label: '22pF', x: 20, y: 160 },
        { id: 'c2', symbol: 'capacitor', label: '22pF', x: 20, y: 220 },
        { id: 'btn', symbol: 'switch', label: 'Reset', x: 350, y: 30 },
        { id: 'r', symbol: 'resistor', label: '10kΩ', x: 350, y: 120 },
        { id: 'led', symbol: 'led', label: 'Alive', x: 350, y: 200 },
        { id: 'gnd', symbol: 'gnd', label: 'GND', x: 150, y: 260 },
      ],
      wires: [
        ['xtal.A', 'mcu.5V'], ['xtal.B', 'mcu.GND'],
        ['c1.A', 'mcu.5V'], ['c1.B', 'gnd.IN'], ['c2.A', 'mcu.GND'], ['c2.B', 'gnd.IN'],
        ['btn.A', 'mcu.5V'], ['btn.B', 'gnd.IN'], ['r.A', 'mcu.5V'], ['r.B', 'mcu.5V'],
        ['mcu.D13', 'led.A'], ['led.K', 'gnd.IN'],
      ],
    },
    requiredConnections: [
      { from: 'crystal.A', to: 'uno.5V', hint: 'One crystal pin must connect to the controller oscillator pin.' },
      { from: 'switch.B', to: 'gnd.IN', hint: 'The reset button must pull RST to ground when pressed.' },
      { from: 'uno.D13', to: 'led.A', hint: 'The clock-alive indicator must be driven from the controller pin.' },
    ],
    forbidden: [
      { from: 'battery.P', to: 'gnd.IN', hint: 'Short circuit: VCC to ground.' },
    ],
    seedComponents: [
      seed('arduino', 200, 60),
      seed('crystal', 50, 100),
      seed('capacitor', 50, 200),
      seed('switch', 440, 60),
      seed('resistor', 440, 160),
      seed('led', 440, 250),
      seed('gnd', 260, 310),
    ],
  },
  {
    id: 'pcb-mcu-carrier',
    track: 'pcb',
    badge: 'Project 5',
    title: 'Microcontroller Carrier / Shield PCB',
    level: 'Advanced',
    skills: ['Power Distribution', 'Decoupling Placement', 'Mixed-Signal Routing', 'PCB Layout'],
    objective:
      'Design a complete carrier board for a microcontroller module: regulated input power, distributed decoupling, and routed indicator outputs. ' +
      'This combines every layout discipline from the previous projects into one production-style board.',
    steps: [
      'Place the LM7805 regulator with its input source, the Arduino module, two decoupling capacitors, an LED indicator with resistor and a ground symbol.',
      'Regulate the input down to a clean 5 V rail feeding the module.',
      'Place one decoupling capacitor at the regulator output and one at the module VCC pin — as close as layout rules demand.',
      'Route an LED status output from D13 through its series resistor to ground.',
      'Audit the board: power path, decoupling placement, indicator routing, single ground net.',
      'Check Output to verify the complete carrier board netlist.',
    ],
    bom: ['9V Input + Regulator LM7805', 'Arduino UNO Module', '2 x Decoupling Capacitors (100µF, 100nF)', '1 x LED', '1 x 220Ω Resistor', 'PCB Prototype Board', 'Multimeter'],
    schematic: {
      parts: [
        { id: 'bat', symbol: 'battery', label: '9V', x: 20, y: 40 },
        { id: 'reg', symbol: 'regulator', label: 'LM7805', x: 170, y: 30, left: ['IN', 'GND'], right: ['OUT'] },
        { id: 'uno', symbol: 'mcu', label: 'Module', x: 360, y: 30, left: ['5V', 'GND'], right: ['D13'] },
        { id: 'cap1', symbol: 'capacitor', label: '100µF', x: 170, y: 160 },
        { id: 'cap2', symbol: 'capacitor', label: '100nF', x: 360, y: 160 },
        { id: 'res', symbol: 'resistor', label: '220Ω', x: 560, y: 30 },
        { id: 'led', symbol: 'led', label: 'Status', x: 680, y: 30 },
        { id: 'gnd', symbol: 'gnd', label: 'GND', x: 200, y: 280 },
      ],
      wires: [
        ['bat.P', 'reg.IN'], ['reg.OUT', 'uno.5V'], ['reg.GND', 'gnd.IN'], ['bat.N', 'gnd.IN'],
        ['reg.OUT', 'cap1.A'], ['cap1.B', 'gnd.IN'], ['uno.5V', 'cap2.A'], ['cap2.B', 'gnd.IN'],
        ['uno.D13', 'res.A'], ['res.B', 'led.A'], ['led.K', 'gnd.IN'], ['uno.GND', 'gnd.IN'],
      ],
    },
    requiredConnections: [
      { from: 'regulator.OUT', to: 'uno.5V', hint: 'The regulated 5 V rail must feed the module VCC pin.' },
      { from: 'capacitor.B', to: 'gnd.IN', hint: 'Every decoupling capacitor must return to the ground plane.' },
      { from: 'uno.D13', to: 'resistor.A', hint: 'The status output must route through its series resistor to the LED.' },
    ],
    forbidden: [
      { from: 'battery.P', to: 'gnd.IN', hint: 'Short circuit: input power tied to ground.' },
    ],
    seedComponents: [
      seed('battery', 40, 80),
      seed('regulator', 200, 60),
      seed('arduino', 400, 60),
      seed('capacitor', 220, 200),
      seed('capacitor', 420, 200),
      seed('resistor', 580, 60),
      seed('led', 660, 60),
      seed('gnd', 300, 320),
    ],
  },
];
