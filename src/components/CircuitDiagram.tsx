import { componentDefByType, PIN_COLORS } from '@/lib/corelab-components';
import type { GuidedProject } from '@/lib/guided-projects';

const DIAGRAM_COLORS: Record<string, string> = {
  power: '#dc2626',
  ground: '#374151',
  signal: '#0d6e6e',
  digital: '#2563eb',
  analog: '#7c3aed',
  pwm: '#059669',
};

export function CircuitDiagram({ project }: { project: GuidedProject }) {
  const nodes = computeDiagramNodes(project);

  return (
    <div className="overflow-x-auto rounded-xl border border-mist-200 bg-white p-4">
      <svg viewBox={`0 0 ${nodes.width} ${nodes.height}`} className="w-full" style={{ minWidth: 560, maxWidth: 700 }}>
        {/* Connection wires */}
        {nodes.connections.map((conn, i) => (
          <g key={`wire-${i}`}>
            <path
              d={conn.path}
              stroke={conn.color}
              strokeWidth={2}
              fill="none"
              opacity={0.7}
            />
            <circle cx={conn.fromX} cy={conn.fromY} r={3} fill={conn.color} />
            <circle cx={conn.toX} cy={conn.toY} r={3} fill={conn.color} />
          </g>
        ))}

        {/* Component boxes */}
        {nodes.boxes.map((box) => (
          <g key={box.key}>
            <rect
              x={box.x}
              y={box.y}
              width={box.width}
              height={box.height}
              rx={6}
              fill={box.fill}
              stroke={box.stroke}
              strokeWidth={1.5}
            />
            <text
              x={box.x + box.width / 2}
              y={box.y + box.height / 2 - 4}
              textAnchor="middle"
              fontSize={10}
              fontWeight="bold"
              fill="#fff"
              fontFamily="monospace"
            >
              {box.label}
            </text>
            {/* Pin labels */}
            {box.pins.map((pin) => (
              <text
                key={pin.id}
                x={pin.labelX}
                y={pin.labelY}
                textAnchor={pin.anchor}
                fontSize={7}
                fontWeight="bold"
                fill={DIAGRAM_COLORS[pin.type] || '#374151'}
                fontFamily="monospace"
              >
                {pin.label}
              </text>
            ))}
          </g>
        ))}

        {/* Title */}
        <text x={nodes.width / 2} y={16} textAnchor="middle" fontSize={11} fontWeight="bold" fill="#1e293b" fontFamily="sans-serif">
          {project.title} — Circuit Diagram
        </text>
      </svg>
    </div>
  );
}

type DiagramBox = {
  key: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  stroke: string;
  pins: { id: string; label: string; type: string; labelX: number; labelY: number; anchor: 'start' | 'end' | 'middle'; pinX: number; pinY: number }[];
};

type DiagramConnection = {
  path: string;
  color: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
};

function computeDiagramNodes(project: GuidedProject): {
  boxes: DiagramBox[];
  connections: DiagramConnection[];
  width: number;
  height: number;
} {
  const componentTypes = project.requiredComponents.map((c) => c.type);
  const arduinoIndex = componentTypes.indexOf('arduino_uno');
  const hasArduino = arduinoIndex >= 0;

  const boxes: DiagramBox[] = [];
  const pinPositions = new Map<string, { x: number; y: number }>();

  const margin = 40;
  const boxW = 100;
  const boxH = 60;
  const gap = 30;
  const topY = 40;

  if (hasArduino) {
    const arduinoBox: DiagramBox = {
      key: 'arduino_uno',
      label: 'ARDUINO',
      x: margin,
      y: topY + 80,
      width: 130,
      height: 80,
      fill: '#0d6e6e',
      stroke: '#064e4e',
      pins: [],
    };
    const aDef = componentDefByType('arduino_uno');
    if (aDef) {
      const pinMap: Record<string, { side: 'l' | 'r' | 't' | 'b'; label: string }> = {
        '5V': { side: 'l', label: '5V' },
        GND: { side: 'l', label: 'GND' },
        A0: { side: 'l', label: 'A0' },
        D2: { side: 'r', label: 'D2' },
        D8: { side: 'r', label: 'D8' },
        D9: { side: 'r', label: 'D9' },
        D13: { side: 'r', label: 'D13' },
      };
      const usedPins = project.connections
        .filter((c) => c.toComponent === 'arduino_uno' || c.fromComponent === 'arduino_uno')
        .map((c) => (c.toComponent === 'arduino_uno' ? c.toPin : c.fromPin));
      const pins = Object.entries(pinMap).filter(([id]) => usedPins.includes(id));
      pins.forEach(([id, info], idx) => {
        const spacing = 16;
        const startIdx = 1;
        if (info.side === 'l') {
          const y = arduinoBox.y + 15 + (idx - startIdx) * spacing;
          const px = arduinoBox.x;
          const py = y;
          pinPositions.set(`arduino_uno:${id}`, { x: px, y: py });
          arduinoBox.pins.push({ id, label: info.label, type: aDef.pins.find((p) => p.id === id)?.type || 'signal', labelX: px + 4, labelY: py - 3, anchor: 'start', pinX: px, pinY: py });
        } else {
          const y = arduinoBox.y + 15 + (idx - startIdx) * spacing;
          const px = arduinoBox.x + arduinoBox.width;
          const py = y;
          pinPositions.set(`arduino_uno:${id}`, { x: px, y: py });
          arduinoBox.pins.push({ id, label: info.label, type: aDef.pins.find((p) => p.id === id)?.type || 'signal', labelX: px - 4, labelY: py - 3, anchor: 'end', pinX: px, pinY: py });
        }
      });
    }
    boxes.push(arduinoBox);
  }

  const otherComps = componentTypes.filter((t) => t !== 'arduino_uno');
  let rightX = margin + 130 + gap;
  otherComps.forEach((type, idx) => {
    const def = componentDefByType(type);
    if (!def) return;
    const x = rightX;
    const y = topY + idx * (boxH + gap);
    const box: DiagramBox = {
      key: type,
      label: def.name.toUpperCase().slice(0, 14),
      x,
      y,
      width: boxW,
      height: boxH,
      fill: def.color,
      stroke: def.color,
      pins: [],
    };

    const usedPins = project.connections
      .filter((c) => c.fromComponent === type || c.toComponent === type)
      .map((c) => (c.fromComponent === type ? c.fromPin : c.toPin));

    usedPins.forEach((pinId, pIdx) => {
      const pinDef = def.pins.find((p) => p.id === pinId);
      if (!pinDef) return;
      const py = box.y + 15 + pIdx * 14;
      const px = box.x;
      pinPositions.set(`${type}:${pinId}`, { x: px, y: py });
      box.pins.push({
        id: pinId,
        label: pinDef.label,
        type: pinDef.type,
        labelX: px + 4,
        labelY: py - 3,
        anchor: 'start',
        pinX: px,
        pinY: py,
      });
    });

    boxes.push(box);
    rightX = x + boxW + gap;
  });

  const connections: DiagramConnection[] = [];
  for (const rule of project.connections) {
    const fromKey = `${rule.fromComponent}:${rule.fromPin}`;
    const toKey = `${rule.toComponent}:${rule.toPin}`;
    const from = pinPositions.get(fromKey);
    const to = pinPositions.get(toKey);
    if (!from || !to) continue;

    const fromDef = componentDefByType(rule.fromComponent);
    const fromPinDef = fromDef?.pins.find((p) => p.id === rule.fromPin);
    const color = fromPinDef ? DIAGRAM_COLORS[fromPinDef.type] || '#374151' : '#374151';

    const midX = (from.x + to.x) / 2;
    connections.push({
      path: `M ${from.x} ${from.y} C ${midX} ${from.y}, ${midX} ${to.y}, ${to.x} ${to.y}`,
      color,
      fromX: from.x,
      fromY: from.y,
      toX: to.x,
      toY: to.y,
    });
  }

  const width = Math.max(rightX, margin + 130 + boxW + gap) + margin;
  const height = topY + otherComps.length * (boxH + gap) + boxH + margin;

  return { boxes, connections, width, height };
}
