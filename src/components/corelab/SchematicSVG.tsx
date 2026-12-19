import { useMemo } from 'react';
import type { Schematic } from '@/lib/corelab-sandbox/types';
import { partPorts, routeWire, symbolSize } from '@/lib/corelab-sandbox/schematic-layout';

export function SchematicSVG({ schematic }: { schematic: Schematic }) {
  const { parts, wires } = schematic;
  const portMap = useMemo(() => {
    const m: Record<string, { x: number; y: number }> = {};
    for (const part of parts) {
      const pp = partPorts(part);
      for (const [name, pos] of Object.entries(pp)) {
        m[`${part.id}.${name}`] = { x: pos.x, y: pos.y };
      }
    }
    return m;
  }, [parts]);

  const wirePaths = useMemo(() => {
    return wires.map(([a, b]) => {
      const pa = portMap[a];
      const pb = portMap[b];
      if (!pa || !pb) return null;
      const aParts = parts.find((p) => a.startsWith(p.id + '.'));
      const bParts = parts.find((p) => b.startsWith(p.id + '.'));
      if (!aParts || !bParts) return null;
      const portsA = partPorts(aParts);
      const portsB = partPorts(bParts);
      const paKey = a.split('.')[1];
      const pbKey = b.split('.')[1];
      const ppA = portsA[paKey];
      const ppB = portsB[pbKey];
      if (!ppA || !ppB) return null;
      const pts = routeWire(ppA, ppB);
      return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ');
    });
  }, [wires, portMap, parts]);

  const bounds = useMemo(() => {
    let maxX = 0, maxY = 0;
    for (const part of parts) {
      const s = symbolSize(part.symbol);
      maxX = Math.max(maxX, part.x + s.w);
      maxY = Math.max(maxY, part.y + s.h);
    }
    return { w: maxX + 40, h: maxY + 40 };
  }, [parts]);

  return (
    <svg
      viewBox={`0 0 ${bounds.w} ${bounds.h}`}
      className="w-full"
      style={{ maxHeight: 320 }}
      fill="none"
    >
      {/* wires */}
      {wirePaths.map((d, i) =>
        d ? (
          <path
            key={i}
            d={d}
            stroke="#2563eb"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        ) : null,
      )}

      {/* parts */}
      {parts.map((part) => {
        const s = symbolSize(part.symbol);
        const ports = partPorts(part);
        return (
          <g key={part.id}>
            <rect
              x={part.x}
              y={part.y}
              width={s.w}
              height={s.h}
              rx={8}
              fill="#f8fafc"
              stroke="#1e3a8a"
              strokeWidth={1.5}
            />
            <text
              x={part.x + s.w / 2}
              y={part.y + s.h / 2 + 4}
              textAnchor="middle"
              fontSize={11}
              fontWeight={600}
              fill="#1e293b"
              fontFamily="ui-monospace, monospace"
            >
              {part.label}
            </text>
            {Object.entries(ports).map(([name, pos]) => (
              <g key={name}>
                <circle cx={pos.x} cy={pos.y} r={3.5} fill="#2563eb" />
                <text
                  x={pos.x + pos.dx * 8}
                  y={pos.y + pos.dy * 8 + 3}
                  textAnchor={pos.dx === 0 ? 'middle' : pos.dx > 0 ? 'start' : 'end'}
                  fontSize={8}
                  fill="#475569"
                  fontFamily="ui-monospace, monospace"
                >
                  {name}
                </text>
              </g>
            ))}
          </g>
        );
      })}
    </svg>
  );
}
