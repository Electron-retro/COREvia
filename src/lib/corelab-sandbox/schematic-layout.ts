import type { SchematicPart, SandboxSymbol } from './types';

export type PortPoint = { x: number; y: number; dx: number; dy: number };

const SIZES: Record<SandboxSymbol, { w: number; h: number }> = {
  mcu: { w: 130, h: 90 },
  mcu_8051: { w: 120, h: 80 },
  chip: { w: 100, h: 70 },
  gate_and: { w: 90, h: 60 },
  gate_or: { w: 90, h: 60 },
  gate_not: { w: 80, h: 56 },
  gate_xor: { w: 90, h: 60 },
  flipflop: { w: 100, h: 70 },
  led: { w: 60, h: 44 },
  resistor: { w: 80, h: 24 },
  capacitor: { w: 50, h: 36 },
  crystal: { w: 70, h: 36 },
  switch: { w: 70, h: 44 },
  battery: { w: 44, h: 64 },
  gnd: { w: 44, h: 28 },
  motor: { w: 70, h: 50 },
  display_7seg: { w: 80, h: 110 },
  regulator: { w: 90, h: 56 },
};

const FIXED_PORTS: Partial<Record<SandboxSymbol, Pick<SchematicPart, 'left' | 'right' | 'top' | 'bottom'>>> = {
  led: { left: ['A'], right: ['K'] },
  resistor: { left: ['A'], right: ['B'] },
  capacitor: { left: ['A'], right: ['B'] },
  crystal: { left: ['A'], right: ['B'] },
  switch: { left: ['A'], right: ['B'] },
  battery: { top: ['P'], bottom: ['N'] },
  gnd: { top: ['IN'] },
  motor: { left: ['A'], right: ['B'] },
  regulator: { left: ['IN'], right: ['OUT'], bottom: ['GND'] },
};

export function symbolSize(symbol: SandboxSymbol) {
  return SIZES[symbol];
}

function spread(count: number, index: number, length: number) {
  return (length * (index + 1)) / (count + 1);
}

export function partPorts(part: SchematicPart): Record<string, PortPoint> {
  const { w, h } = SIZES[part.symbol];
  const sides = FIXED_PORTS[part.symbol] ?? part;
  const ports: Record<string, PortPoint> = {};
  const place = (names: string[] | undefined, side: 'left' | 'right' | 'top' | 'bottom') => {
    const list = names ?? [];
    list.forEach((name, i) => {
      if (side === 'left') ports[name] = { x: part.x, y: part.y + spread(list.length, i, h), dx: -1, dy: 0 };
      if (side === 'right') ports[name] = { x: part.x + w, y: part.y + spread(list.length, i, h), dx: 1, dy: 0 };
      if (side === 'top') ports[name] = { x: part.x + spread(list.length, i, w), y: part.y, dx: 0, dy: -1 };
      if (side === 'bottom') ports[name] = { x: part.x + spread(list.length, i, w), y: part.y + h, dx: 0, dy: 1 };
    });
  };
  place(sides.left, 'left');
  place(sides.right, 'right');
  place(sides.top, 'top');
  place(sides.bottom, 'bottom');
  return ports;
}

export function portNames(part: SchematicPart): string[] {
  const sides = FIXED_PORTS[part.symbol] ?? part;
  return [...(sides.left ?? []), ...(sides.right ?? []), ...(sides.top ?? []), ...(sides.bottom ?? [])];
}

export function routeWire(a: PortPoint, b: PortPoint): [number, number][] {
  const lead = 14;
  const p1 = { x: a.x + a.dx * lead, y: a.y + a.dy * lead };
  const p2 = { x: b.x + b.dx * lead, y: b.y + b.dy * lead };
  const aHorizontal = a.dx !== 0;
  const bHorizontal = b.dx !== 0;
  let middle: [number, number][];
  if (aHorizontal && bHorizontal) {
    const mx = (p1.x + p2.x) / 2;
    middle = [[mx, p1.y], [mx, p2.y]];
  } else if (!aHorizontal && !bHorizontal) {
    const my = (p1.y + p2.y) / 2;
    middle = [[p1.x, my], [p2.x, my]];
  } else if (aHorizontal) {
    middle = [[p2.x, p1.y]];
  } else {
    middle = [[p1.x, p2.y]];
  }
  return [[a.x, a.y], [p1.x, p1.y], ...middle, [p2.x, p2.y], [b.x, b.y]];
}
