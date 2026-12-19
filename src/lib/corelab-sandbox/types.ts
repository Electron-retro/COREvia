export type TrackId = 'embedded' | 'vlsi' | 'pcb';

export type SandboxSymbol =
  | 'mcu'
  | 'mcu_8051'
  | 'chip'
  | 'gate_and'
  | 'gate_or'
  | 'gate_not'
  | 'gate_xor'
  | 'flipflop'
  | 'led'
  | 'resistor'
  | 'capacitor'
  | 'crystal'
  | 'switch'
  | 'battery'
  | 'gnd'
  | 'motor'
  | 'display_7seg'
  | 'regulator'
  | 'transistor'
  | 'breadboard';

export type SchematicPart = {
  id: string;
  symbol: SandboxSymbol;
  label: string;
  x: number;
  y: number;
  left?: string[];
  right?: string[];
  top?: string[];
  bottom?: string[];
};

export type SchematicWire = [string, string];

export type Schematic = {
  parts: SchematicPart[];
  wires: SchematicWire[];
};

export type SandboxProject = {
  id: string;
  track: TrackId;
  badge: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  objective: string;
  /** skills the student practices, shown in the detail modal */
  skills: string[];
  steps: string[];
  bom: string[];
  schematic: Schematic;
  /** required wire connections for validation */
  requiredConnections: { from: string; to: string; hint: string }[];
  /** forbidden patterns like VCC-to-GND */
  forbidden: { from: string; to: string; hint: string }[];
  /** components seeded onto the canvas when the project starts */
  seedComponents: CanvasComponent[];
};

export type TrackInfo = {
  id: TrackId;
  title: string;
  tagline: string;
  description: string;
};

/** Canvas component placed on the white grid */
export type CanvasComponent = {
  uid: string;
  type: string;
  x: number;
  y: number;
  /** rotation in degrees, multiples of 90 */
  rot?: number;
};

export type CanvasWire = {
  uid: string;
  fromComp: string;
  fromPin: string;
  toComp: string;
  toPin: string;
};

export type ValidationResult = {
  passed: boolean;
  errors: ErrorEntry[];
};

export type ErrorEntry = {
  message: string;
  hint: string;
};
