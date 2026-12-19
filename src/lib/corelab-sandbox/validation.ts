import type { CanvasWire, ValidationResult, ErrorEntry, SandboxProject } from './types';
import { compDefByType } from './component-catalog';

/**
 * Match a wire endpoint against a required connection endpoint like "uno.D13".
 * Required endpoints use schematic part IDs; canvas uses component UIDs.
 * We match by comparing the component TYPE prefix and the pin ID.
 *
 * Required "uno.D13" → the Arduino component (type "arduino") and pin "D13".
 * Required "led.A" → the LED component and pin "A".
 *
 * Since multiple components of the same type can exist, we check if ANY
 * placed component of the matching type has a wire on the required pin.
 */

function parseEndpoint(ep: string): { compKey: string; pin: string } {
  const dot = ep.indexOf('.');
  return { compKey: ep.slice(0, dot), pin: ep.slice(dot + 1) };
}

/** Map schematic component IDs to component catalog types */
const SCHEMATIC_TYPE_MAP: Record<string, string[]> = {
  uno: ['arduino'],
  uno2: ['arduino'],
  arduino: ['arduino'],
  mcu: ['arduino', '8051'],
  lm: ['lm35'],
  lm35: ['lm35'],
  res: ['resistor', 'resistor_10k'],
  resistor: ['resistor', 'resistor_10k'],
  led: ['led'],
  gnd: ['gnd'],
  bat: ['battery'],
  battery: ['battery'],
  btn: ['switch'],
  switch: ['switch'],
  mot: ['motor'],
  motor: ['motor'],
  bz: ['buzzer'],
  buzzer: ['buzzer'],
  seg: ['seven_seg'],
  seven_seg: ['seven_seg'],
  reg: ['regulator'],
  regulator: ['regulator'],
  ic: ['ic555'],
  ic555: ['ic555'],
  xtal: ['crystal'],
  crystal: ['crystal'],
  cap: ['capacitor'],
  capacitor: ['capacitor'],
  c1: ['capacitor'],
  c2: ['capacitor'],
  cin: ['capacitor'],
  cout: ['capacitor'],
  and: ['gate_and'],
  gate_and: ['gate_and'],
  or: ['gate_or'],
  gate_or: ['gate_or'],
  not: ['gate_not'],
  gate_not: ['gate_not'],
  xor: ['gate_xor'],
  gate_xor: ['gate_xor'],
  ff: ['flipflop'],
  flipflop: ['flipflop'],
  d: ['switch'],
  swA: ['switch'],
  swB: ['switch'],
  swC: ['switch'],
  s0: ['switch'],
  s1: ['switch'],
  fa0: ['flipflop'],
  fa1: ['flipflop'],
  a: ['switch'],
  b: ['switch'],
};

/** Map schematic pin IDs to component catalog pin IDs */
const PIN_MAP: Record<string, string> = {
  A: 'A',
  B: 'B',
  OUT: 'OUT',
  VCC: 'VCC',
  GND: 'GND',
  IN: 'IN',
  D13: 'D13',
  D9: 'D9',
  D8: 'D8',
  D7: 'D7',
  D2: 'D2',
  A0: 'A0',
  '5V': '5V',
  P: 'P',
  N: 'N',
  COM: 'C',
  Y: 'Y',
  CLK: 'CLK',
  D: 'D',
  Q: 'Q',
  NQ: 'NQ',
  P10: 'P10',
  P11: 'P11',
  P20: 'P20',
  a: 'A',
  b: 'B',
};

function normalizePin(pin: string): string {
  return PIN_MAP[pin] ?? pin;
}

function wireMatchesRequired(
  wire: CanvasWire,
  reqFrom: { compKey: string; pin: string },
  reqTo: { compKey: string; pin: string },
  placedTypes: Set<string>,
): boolean {
  // Check both directions: wire from→to or to→from
  const wireFromPin = normalizePin(wire.fromPin);
  const wireToPin = normalizePin(wire.toPin);
  const reqFromPin = normalizePin(reqFrom.pin);
  const reqToPin = normalizePin(reqTo.pin);

  const fromTypes = SCHEMATIC_TYPE_MAP[reqFrom.compKey] ?? [reqFrom.compKey];
  const toTypes = SCHEMATIC_TYPE_MAP[reqTo.compKey] ?? [reqTo.compKey];

  const fromDef = compDefByType(placedTypes.has(wire.fromComp) ? wire.fromComp : '');
  // We need to look up the actual type of the placed component.
  // But we don't have the component list here — only the wire and types set.
  // Instead, check by pin matching + type availability.
  const fromPinMatch = wireFromPin === reqFromPin;
  const toPinMatch = wireToPin === reqToPin;
  const fromPinMatchRev = wireFromPin === reqToPin;
  const toPinMatchRev = wireToPin === reqFromPin;

  const fromTypeAvailable = fromTypes.some((t) => placedTypes.has(t));
  const toTypeAvailable = toTypes.some((t) => placedTypes.has(t));

  if (fromPinMatch && toPinMatch && fromTypeAvailable && toTypeAvailable) return true;
  if (fromPinMatchRev && toPinMatchRev && fromTypeAvailable && toTypeAvailable) return true;

  void fromDef;
  return false;
}

export function validateCircuit(
  project: SandboxProject,
  wires: CanvasWire[],
  placedTypes: Set<string>,
): ValidationResult {
  const errors: ErrorEntry[] = [];

  // Check forbidden connections first
  for (const forbidden of project.forbidden) {
    const fFrom = parseEndpoint(forbidden.from);
    const fTo = parseEndpoint(forbidden.to);
    const found = wires.some((w) =>
      wireMatchesRequired(w, fFrom, fTo, placedTypes) ||
      wireMatchesRequired(w, fTo, fFrom, placedTypes),
    );
    if (found) {
      errors.push({ message: 'Wrong Connection Detected', hint: forbidden.hint });
    }
  }

  // Check required connections
  const missing: { hint: string; from: string; to: string }[] = [];
  for (const req of project.requiredConnections) {
    const rFrom = parseEndpoint(req.from);
    const rTo = parseEndpoint(req.to);
    const found = wires.some((w) =>
      wireMatchesRequired(w, rFrom, rTo, placedTypes) ||
      wireMatchesRequired(w, rTo, rFrom, placedTypes),
    );
    if (!found) {
      missing.push({ hint: req.hint, from: req.from, to: req.to });
    }
  }

  if (missing.length > 0) {
    errors.push({
      message: 'Wrong Connection Detected',
      hint: missing[0].hint,
    });
  }

  if (wires.length === 0 && project.requiredConnections.length > 0) {
    errors.push({
      message: 'No Connections Found',
      hint: 'Start by wiring components together. Click a pin on one component, then click a pin on another to connect them.',
    });
  }

  return { passed: errors.length === 0, errors };
}
