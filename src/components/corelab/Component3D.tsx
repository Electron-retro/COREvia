import type { SandboxCompDef } from '@/lib/corelab-sandbox/component-catalog';
import type { SandboxSymbol } from '@/lib/corelab-sandbox/types';
import { Component3DStage } from './models3d/Component3DStage';

type Size = 'small' | 'normal' | 'large';

const SCALE: Record<Size, number> = { small: 0.65, normal: 0.85, large: 1 };

export function Component3D({
  def,
  size = 'normal',
  spinning = false,
}: {
  def: SandboxCompDef;
  size?: Size;
  spinning?: boolean;
}) {
  const sc = SCALE[size];
  const w = def.width * sc;
  const h = def.height * sc;

  return (
    <div className="component-3d-wrapper" style={{ width: w, height: h }}>
      <Component3DStage symbol={def.symbol} width={w} height={h} spinning={spinning} />
    </div>
  );
}

/** Renders a realistic hardware model based on its symbol type */
function SymbolRenderer({
  symbol,
  name,
  width,
  height,
  gradient,
}: {
  symbol: SandboxSymbol;
  name: string;
  width: number;
  height: number;
  gradient: string;
}) {
  switch (symbol) {
    case 'mcu':
      return <MicrocontrollerModel name={name} width={width} height={height} />;
    case 'mcu_8051':
      return <MicrocontrollerModel name={name} width={width} height={height} dark />;
    case 'chip':
      return <ChipModel name={name} width={width} height={height} gradient={gradient} />;
    case 'led':
      return <LedModel width={width} height={height} />;
    case 'resistor':
      return <ResistorModel width={width} height={height} />;
    case 'capacitor':
      return <CapacitorModel width={width} height={height} />;
    case 'crystal':
      return <CrystalModel width={width} height={height} />;
    case 'switch':
      return <SwitchModel width={width} height={height} />;
    case 'battery':
      return <BatteryModel width={width} height={height} />;
    case 'gnd':
      return <GndModel width={width} height={height} />;
    case 'motor':
      return <MotorModel name={name} width={width} height={height} />;
    case 'display_7seg':
      return <SevenSegModel width={width} height={height} />;
    case 'regulator':
      return <RegulatorModel name={name} width={width} height={height} />;
    case 'transistor':
      return <TransistorModel width={width} height={height} />;
    case 'breadboard':
      return <BreadboardModel width={width} height={height} />;
    case 'gate_and':
    case 'gate_or':
    case 'gate_not':
    case 'gate_xor':
      return <GateModel symbol={symbol} name={name} width={width} height={height} />;
    case 'flipflop':
      return <FlipFlopModel name={name} width={width} height={height} />;
    default:
      return <ChipModel name={name} width={width} height={height} gradient={gradient} />;
  }
}

/* ─── Shared visual building blocks ─── */

const commonShadow = '0 6px 16px rgba(0,0,0,0.35), 0 2px 4px rgba(0,0,0,0.2)';

/** A rounded metal pin/leg with a cylindrical gradient. */
function Pin({ style }: { style: React.CSSProperties }) {
  return (
    <div
      className="absolute"
      style={{
        background: 'linear-gradient(90deg, #9ca3af 0%, #e5e7eb 35%, #d1d5db 55%, #6b7280 100%)',
        borderRadius: 1,
        boxShadow: '0 1px 2px rgba(0,0,0,0.3)',
        ...style,
      }}
    />
  );
}

/** A solid wire lead with cylindrical shading. */
function Lead({ style }: { style: React.CSSProperties }) {
  return (
    <div
      className="absolute"
      style={{
        background: 'linear-gradient(180deg, #d1d5db 0%, #9ca3af 50%, #6b7280 100%)',
        borderRadius: 2,
        boxShadow: '0 1px 2px rgba(0,0,0,0.25)',
        ...style,
      }}
    />
  );
}

/** Soft top-light gloss overlay for a 3D rounded look. */
function Gloss({ radius = '0.5rem' }: { radius?: string }) {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0"
      style={{
        height: '45%',
        borderRadius: `${radius} ${radius} 50% 50% / ${radius} ${radius} 100% 100%`,
        background: 'linear-gradient(180deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.04) 100%)',
      }}
    />
  );
}

/* ─── Individual realistic component models ─── */

function MicrocontrollerModel({ name, width, height, dark }: { name: string; width: number; height: number; dark?: boolean }) {
  const pinCount = Math.max(4, Math.floor(width / 14));
  const pinH = 9;
  const topPins = Array.from({ length: pinCount }, (_, i) => i);
  const botPins = Array.from({ length: pinCount }, (_, i) => i);

  return (
    <div className="relative" style={{ width, height }}>
      {/* Metal header pins */}
      <div className="absolute left-0 right-0 flex justify-around" style={{ top: -pinH + 2 }}>
        {topPins.map((i) => <Pin key={i} style={{ height: pinH, width: 3.5 }} />)}
      </div>
      <div className="absolute left-0 right-0 flex justify-around" style={{ bottom: -pinH + 2 }}>
        {botPins.map((i) => <Pin key={i} style={{ height: pinH, width: 3.5 }} />)}
      </div>
      {/* PCB body */}
      <div
        className="relative overflow-hidden rounded-lg"
        style={{
          width,
          height,
          background: dark
            ? 'linear-gradient(145deg, #14532d, #166534 45%, #052e16)'
            : 'linear-gradient(145deg, #0c4a6e, #1e40af 50%, #172554)',
          boxShadow: commonShadow,
          border: '1px solid rgba(255,255,255,0.18)',
        }}
      >
        {/* PCB trace texture */}
        <div className="absolute inset-0 opacity-25" style={{
          background:
            'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,255,255,0.06) 3px, rgba(255,255,255,0.06) 4px), repeating-linear-gradient(90deg, transparent, transparent 6px, rgba(0,0,0,0.08) 6px, rgba(0,0,0,0.08) 7px)',
        }} />
        {/* Central IC chip (raised black package) */}
        <div
          className="absolute rounded"
          style={{
            left: '30%',
            top: '24%',
            width: '40%',
            height: '50%',
            background: 'linear-gradient(145deg, #2a2a2e, #111113 60%, #000)',
            boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.15), inset 0 -2px 4px rgba(0,0,0,0.5), 0 2px 5px rgba(0,0,0,0.4)',
          }}
        >
          {/* Chip dot (pin-1 indicator) */}
          <div className="absolute left-1 top-1 h-1 w-1 rounded-full bg-gray-500" />
        </div>
        {/* Crystal oscillator can */}
        <div
          className="absolute rounded-sm"
          style={{
            right: '8%', top: '12%', width: '14%', height: '22%',
            background: 'linear-gradient(145deg, #d1d5db, #9ca3af 50%, #6b7280)',
            boxShadow: '0 1px 3px rgba(0,0,0,0.4)',
          }}
        />
        {/* Pin headers (black plastic with gold holes) */}
        {[0, 1].map((sideIdx) => (
          <div
            key={sideIdx}
            className="absolute top-1/2 flex -translate-y-1/2 flex-col gap-[3px] rounded-sm"
            style={{
              [sideIdx === 0 ? 'left' : 'right']: '4px',
              padding: 3,
              background: 'linear-gradient(145deg, #1c1c1f, #0a0a0b)',
              boxShadow: '0 1px 3px rgba(0,0,0,0.5)',
            } as React.CSSProperties}
          >
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-[5px] w-[5px] rounded-full" style={{
                background: 'radial-gradient(circle at 35% 35%, #fde68a, #b45309 70%)',
                boxShadow: 'inset 0 0 1px rgba(0,0,0,0.6)',
              }} />
            ))}
          </div>
        ))}
        {/* USB port hint on left edge */}
        <div
          className="absolute rounded-sm"
          style={{
            left: 0, top: '35%', width: 7, height: '30%',
            background: 'linear-gradient(180deg, #d4d4d8, #71717a)',
            boxShadow: 'inset 0 0 2px rgba(0,0,0,0.5)',
          }}
        />
        {/* Label */}
        <div className="absolute bottom-1 left-2 text-[7px] font-bold text-white/75 tracking-wide">{name}</div>
        <Gloss radius="0.5rem" />
      </div>
    </div>
  );
}

function ChipModel({ name, width, height, gradient }: { name: string; width: number; height: number; gradient: string }) {
  const pinCount = Math.max(4, Math.floor(width / 12));
  const pins = Array.from({ length: pinCount }, (_, i) => i);
  const pinH = 8;

  return (
    <div className="relative" style={{ width, height }}>
      {/* DIP pins left + right, bent out from body */}
      <div className="absolute flex flex-col justify-around" style={{ left: -pinH + 2, top: 0, bottom: 0 }}>
        {pins.slice(0, Math.floor(pinCount / 2)).map((i) => <Pin key={i} style={{ height: 3.5, width: pinH, borderRadius: '2px 0 0 2px' }} />)}
      </div>
      <div className="absolute flex flex-col justify-around" style={{ right: -pinH + 2, top: 0, bottom: 0 }}>
        {pins.slice(0, Math.floor(pinCount / 2)).map((i) => <Pin key={i} style={{ height: 3.5, width: pinH, borderRadius: '0 2px 2px 0' }} />)}
      </div>
      {/* Epoxy body */}
      <div
        className="relative overflow-hidden rounded-md"
        style={{
          width,
          height,
          background: gradient,
          boxShadow: 'inset 0 2px 3px rgba(255,255,255,0.2), inset 0 -3px 6px rgba(0,0,0,0.35), ' + commonShadow,
          border: '1px solid rgba(255,255,255,0.12)',
        }}
      >
        {/* Molded dimples texture */}
        <div className="absolute inset-0 opacity-25" style={{
          background: 'repeating-linear-gradient(90deg, transparent, transparent 4px, rgba(0,0,0,0.08) 4px, rgba(0,0,0,0.08) 5px)',
        }} />
        {/* Pin-1 notch */}
        <div className="absolute left-1.5 top-1.5 h-2.5 w-2.5 rounded-full" style={{
          background: 'radial-gradient(circle at 40% 40%, #000 40%, transparent 70%)',
          boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.6)',
        }} />
        {/* Etched label */}
        <div className="absolute inset-0 flex items-center justify-center px-2 text-center text-[8px] font-bold leading-tight text-white drop-shadow-sm">
          {name}
        </div>
        <Gloss radius="0.375rem" />
      </div>
    </div>
  );
}

function LedModel({ width, height }: { width: number; height: number }) {
  const dome = Math.min(width * 0.62, height * 0.62);
  return (
    <div className="relative flex items-center justify-center" style={{ width, height }}>
      {/* Metal legs (long anode, short cathode) */}
      <Lead style={{ left: 0, top: '52%', height: 2.5, width: width * 0.28 }} />
      <Lead style={{ right: 0, top: '68%', height: 2.5, width: width * 0.22 }} />
      {/* Plastic flange base */}
      <div
        className="absolute"
        style={{
          left: '50%', top: '68%', width: dome * 1.25, height: dome * 0.26,
          transform: 'translateX(-50%)',
          background: 'linear-gradient(180deg, #e8e8e8, #9ca3af 60%, #6b7280)',
          borderRadius: '3px 3px 4px 4px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.35)',
        }}
      />
      {/* Epoxy dome */}
      <div
        className="relative"
        style={{
          width: dome, height: dome * 1.15,
          borderRadius: '50% 50% 42% 42% / 62% 62% 38% 38%',
          background: 'radial-gradient(ellipse at 32% 26%, rgba(255,255,255,0.95) 0%, rgba(254,243,199,0.85) 18%, rgba(251,146,60,0.9) 45%, rgba(220,38,38,0.95) 80%, rgba(153,27,27,0.95) 100%)',
          boxShadow: `0 0 ${dome * 0.45}px rgba(251,146,60,0.55), inset 0 -3px 6px rgba(120,0,0,0.4), ${commonShadow}`,
        }}
      >
        {/* Inner die (the glowing chip) */}
        <div
          className="absolute"
          style={{
            left: '38%', top: '34%', width: '22%', height: '20%',
            borderRadius: '50%',
            background: 'radial-gradient(circle, #fff 0%, #fde68a 60%, rgba(253,224,71,0.0) 100%)',
            boxShadow: '0 0 8px rgba(253,224,71,0.9)',
          }}
        />
        {/* Specular highlight */}
        <div
          className="absolute"
          style={{
            left: '18%', top: '10%', width: '26%', height: '18%',
            borderRadius: '50%',
            background: 'radial-gradient(ellipse, rgba(255,255,255,0.85), transparent 70%)',
          }}
        />
      </div>
    </div>
  );
}

function ResistorModel({ width, height }: { width: number; height: number }) {
  const bodyW = width * 0.62;
  const bodyH = Math.max(10, height * 0.62);
  const bandColors = ['#7c3a15', '#c0392b', '#e67e22', '#d4a017'];
  return (
    <div className="relative flex items-center justify-center" style={{ width, height }}>
      {/* Curved leads */}
      <Lead style={{ left: 0, top: '50%', height: 2.5, width: width * 0.19, transform: 'translateY(-50%)' }} />
      <Lead style={{ right: 0, top: '50%', height: 2.5, width: width * 0.19, transform: 'translateY(-50%)' }} />
      {/* Ceramic body — cylindrical with axis shading */}
      <div
        className="relative overflow-hidden"
        style={{
          width: bodyW, height: bodyH,
          borderRadius: bodyH / 2,
          background: 'linear-gradient(180deg, #e8d5b5 0%, #d4b896 35%, #b08d5f 70%, #8a6a42 100%)',
          boxShadow: 'inset 0 -2px 4px rgba(90,60,20,0.4), inset 0 2px 3px rgba(255,240,220,0.6), ' + commonShadow,
        }}
      >
        {/* Color bands — wrap around cylinder */}
        {bandColors.map((color, i) => (
          <div
            key={i}
            className="absolute top-0 h-full"
            style={{
              left: `${24 + i * 16}%`,
              width: '7%',
              background: `linear-gradient(180deg, ${color} 0%, ${color} 40%, rgba(0,0,0,0.25) 100%)`,
              boxShadow: '1px 0 2px rgba(0,0,0,0.2)',
            }}
          />
        ))}
        {/* End caps */}
        <div className="absolute inset-y-0 left-0 w-[10%]" style={{ background: 'linear-gradient(90deg, #a08050, transparent)' }} />
        <div className="absolute inset-y-0 right-0 w-[10%]" style={{ background: 'linear-gradient(270deg, #a08050, transparent)' }} />
        {/* Specular stripe */}
        <div
          className="absolute top-0 h-[30%]"
          style={{
            left: '8%', right: '8%',
            background: 'linear-gradient(180deg, rgba(255,255,255,0.45), transparent)',
            borderRadius: '50%',
          }}
        />
      </div>
    </div>
  );
}

function CapacitorModel({ width, height }: { width: number; height: number }) {
  return (
    <div className="relative flex items-end justify-center" style={{ width, height }}>
      {/* Radial aluminum electrolytic can */}
      <div
        className="relative overflow-hidden"
        style={{
          width: width * 0.78, height: height * 0.82,
          borderRadius: '18% 18% 12% 12% / 24% 24% 8% 8%',
          background: 'linear-gradient(90deg, #1e3a8a 0%, #3b82f6 30%, #93c5fd 48%, #3b82f6 68%, #1e3a8a 100%)',
          boxShadow: 'inset 0 2px 3px rgba(255,255,255,0.25), inset 0 -3px 5px rgba(0,0,0,0.4), ' + commonShadow,
        }}
      >
        {/* Vent top (scored cross) */}
        <div
          className="absolute left-1/2 top-0 -translate-x-1/2"
          style={{
            width: '46%', height: 5,
            background: 'linear-gradient(180deg, #dbeafe, #60a5fa)',
            borderRadius: '0 0 50% 50%',
            boxShadow: 'inset 0 -1px 2px rgba(0,0,0,0.25)',
          }}
        />
        {/* White minus stripe (cathode marking) */}
        <div
          className="absolute top-0 bottom-0 left-[8%] w-[16%]"
          style={{
            background: 'repeating-linear-gradient(180deg, rgba(255,255,255,0.85) 0px, rgba(255,255,255,0.85) 6px, rgba(255,255,255,0.5) 6px, rgba(255,255,255,0.5) 9px)',
            boxShadow: '1px 0 2px rgba(0,0,0,0.15)',
          }}
        />
        {/* Voltage label */}
        <div className="absolute right-[8%] top-1/2 -translate-y-1/2 text-[7px] font-bold text-white/90">47µF</div>
      </div>
      {/* Radial legs at bottom */}
      <Lead style={{ left: '30%', bottom: -3, width: 2.5, height: 6 }} />
      <Lead style={{ right: '30%', bottom: -3, width: 2.5, height: 6 }} />
    </div>
  );
}

function CrystalModel({ width, height }: { width: number; height: number }) {
  return (
    <div className="relative flex items-center justify-center" style={{ width, height }}>
      {/* Two metal legs */}
      <Lead style={{ left: '18%', bottom: 0, width: 3, height: height * 0.28 }} />
      <Lead style={{ right: '18%', bottom: 0, width: 3, height: height * 0.28 }} />
      {/* Grounded metal can (HC-49 package) */}
      <div
        className="relative overflow-hidden"
        style={{
          width: width * 0.88, height: height * 0.68,
          borderRadius: height * 0.2,
          background: 'linear-gradient(180deg, #f1f5f9 0%, #cbd5e1 30%, #94a3b8 65%, #64748b 100%)',
          boxShadow: 'inset 0 2px 2px rgba(255,255,255,0.7), inset 0 -3px 5px rgba(30,41,59,0.35), ' + commonShadow,
          border: '1px solid rgba(255,255,255,0.4)',
        }}
      >
        {/* Etched marking */}
        <div className="absolute inset-0 flex items-center justify-center text-[6px] font-bold tracking-widest text-slate-600">12.000</div>
        {/* Specular band */}
        <div className="absolute left-[10%] right-[10%] top-[12%] h-[22%]" style={{
          background: 'linear-gradient(180deg, rgba(255,255,255,0.7), transparent)',
          borderRadius: '50%',
        }} />
      </div>
    </div>
  );
}

function SwitchModel({ width, height }: { width: number; height: number }) {
  return (
    <div className="relative flex items-center justify-center" style={{ width, height }}>
      {/* Metal legs */}
      <Lead style={{ left: 0, top: '50%', height: 2.5, width: width * 0.16, transform: 'translateY(-50%)' }} />
      <Lead style={{ right: 0, top: '50%', height: 2.5, width: width * 0.16, transform: 'translateY(-50%)' }} />
      {/* Tactile switch body */}
      <div
        className="relative overflow-hidden rounded-md"
        style={{
          width: width * 0.68, height: height * 0.72,
          background: 'linear-gradient(145deg, #2a2e35, #1a1d22 60%, #0d0f12)',
          boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.12), inset 0 -2px 4px rgba(0,0,0,0.5), ' + commonShadow,
          border: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        {/* Silver actuator stem */}
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded"
          style={{
            width: '44%', height: '42%',
            background: 'linear-gradient(145deg, #f1f5f9, #94a3b8 55%, #64748b)',
            boxShadow: '0 2px 4px rgba(0,0,0,0.45), inset 0 1px 1px rgba(255,255,255,0.7)',
          }}
        >
          {/* Round cap on stem */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              width: '58%', height: '58%',
              background: 'radial-gradient(circle at 35% 30%, #fff, #cbd5e1 55%, #94a3b8)',
              boxShadow: '0 1px 2px rgba(0,0,0,0.35)',
            }}
          />
        </div>
        {/* Corner pin markers */}
        {[
          { left: 2, top: 2 }, { right: 2, top: 2 },
          { left: 2, bottom: 2 }, { right: 2, bottom: 2 },
        ].map((pos, i) => (
          <div key={i} className="absolute h-[3px] w-[3px] rounded-full" style={{ ...pos, background: '#94a3b8' }} />
        ))}
      </div>
    </div>
  );
}

function BatteryModel({ width, height }: { width: number, height: number }) {
  return (
    <div className="relative flex flex-col items-center" style={{ width, height }}>
      {/* Positive terminal button */}
      <div
        className="rounded-t-sm"
        style={{
          width: '34%', height: 7,
          background: 'linear-gradient(180deg, #e5e7eb, #9ca3af 70%)',
          boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.6), 0 1px 2px rgba(0,0,0,0.3)',
        }}
      />
      {/* Wrap body with jagged top edge (heat-shrink look) */}
      <div
        className="relative flex-1 overflow-hidden"
        style={{
          width: '88%',
          borderRadius: '0 0 6px 6px',
          background: 'linear-gradient(90deg, #065986 0%, #0e7490 22%, #22d3ee 48%, #0e7490 74%, #065986 100%)',
          boxShadow: 'inset 0 -3px 6px rgba(0,0,0,0.35), ' + commonShadow,
          border: '1px solid rgba(255,255,255,0.12)',
        }}
      >
        {/* Printed label band */}
        <div className="absolute inset-x-0 top-[28%] flex items-center justify-center">
          <span className="text-[9px] font-black tracking-wide text-white drop-shadow-sm">9V</span>
        </div>
        <div className="absolute inset-x-0 top-[56%] flex items-center justify-center">
          <span className="text-[6px] font-bold text-white/70">ALKALINE</span>
        </div>
        {/* Jacket ridge highlights */}
        <div className="absolute inset-x-0 top-[20%] h-px bg-white/15" />
        <div className="absolute inset-x-0 top-[48%] h-px bg-white/10" />
        <div className="absolute inset-x-0 top-[76%] h-px bg-white/10" />
        {/* Cylindrical side shading */}
        <div className="absolute inset-y-0 left-0 w-[12%]" style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.3), transparent)' }} />
        <div className="absolute inset-y-0 right-0 w-[12%]" style={{ background: 'linear-gradient(270deg, rgba(0,0,0,0.3), transparent)' }} />
        {/* Negative terminal hint at bottom */}
        <div className="absolute inset-x-0 bottom-0 h-1" style={{ background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.4))' }} />
      </div>
    </div>
  );
}

function GndModel({ width, height }: { width: number; height: number }) {
  return (
    <div className="relative flex flex-col items-center justify-center" style={{ width, height }}>
      <div style={{ width: 2.5, height: height * 0.34, background: 'linear-gradient(90deg, #6b7280, #d1d5db, #6b7280)' }} />
      <div style={{ width: '100%', height: 3, background: 'linear-gradient(180deg, #d1d5db, #4b5563)', borderRadius: 2, boxShadow: '0 1px 2px rgba(0,0,0,0.3)' }} />
      <div style={{ width: '72%', height: 3, marginTop: 2, background: 'linear-gradient(180deg, #d1d5db, #4b5563)', borderRadius: 2, boxShadow: '0 1px 2px rgba(0,0,0,0.3)' }} />
      <div style={{ width: '44%', height: 3, marginTop: 2, background: 'linear-gradient(180deg, #d1d5db, #4b5563)', borderRadius: 2, boxShadow: '0 1px 2px rgba(0,0,0,0.3)' }} />
      <div className="mt-0.5 text-[7px] font-bold text-gray-500">GND</div>
    </div>
  );
}

function MotorModel({ name, width, height }: { name: string; width: number; height: number }) {
  const isCircular = name.toLowerCase().includes('buzzer');
  return (
    <div className="relative flex items-center justify-center" style={{ width, height }}>
      {/* Terminals */}
      <Lead style={{ left: 0, top: '50%', height: 2.5, width: width * 0.14, transform: 'translateY(-50%)' }} />
      <Lead style={{ right: 0, top: '50%', height: 2.5, width: width * 0.14, transform: 'translateY(-50%)' }} />
      {isCircular ? (
        /* ── Piezo buzzer: black cylinder with hole ── */
        <div
          className="relative overflow-hidden"
          style={{
            width: width * 0.72, height: height * 0.84,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 32% 28%, #3f3f46 0%, #18181b 55%, #000 100%)',
            boxShadow: 'inset 0 2px 3px rgba(255,255,255,0.12), inset 0 -3px 6px rgba(0,0,0,0.7), ' + commonShadow,
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          {/* Center sound hole */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              width: '22%', height: '22%',
              background: 'radial-gradient(circle, #000 55%, #27272a 75%)',
              boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.9), 0 0 1px rgba(255,255,255,0.15)',
            }}
          />
          {/* Ring groove */}
          <div className="absolute inset-[18%] rounded-full border border-white/10" />
        </div>
      ) : (
        /* ── DC brushed motor: silver can with shaft ── */
        <div className="relative" style={{ width: width * 0.7, height: height * 0.86 }}>
          {/* Shaft */}
          <div
            className="absolute"
            style={{
              right: -width * 0.16, top: '50%', width: width * 0.18, height: 5,
              transform: 'translateY(-50%)',
              background: 'linear-gradient(180deg, #e5e7eb, #9ca3af 60%)',
              borderRadius: 2,
              boxShadow: '0 1px 2px rgba(0,0,0,0.35)',
            }}
          />
          {/* Can body — cylindrical shading */}
          <div
            className="relative h-full overflow-hidden"
            style={{
              borderRadius: '30% / 50%',
              background: 'linear-gradient(90deg, #52525b 0%, #a1a1aa 25%, #e4e4e7 48%, #a1a1aa 72%, #52525b 100%)',
              boxShadow: 'inset 0 -3px 5px rgba(0,0,0,0.3), ' + commonShadow,
              border: '1px solid rgba(255,255,255,0.2)',
            }}
          >
            {/* Magnet band lines */}
            <div className="absolute inset-y-0 left-[30%] w-px bg-zinc-500/60" />
            <div className="absolute inset-y-0 right-[30%] w-px bg-zinc-500/60" />
            {/* Vent dot pattern */}
            <div className="absolute inset-x-0 bottom-[14%] flex justify-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-[3px] w-[3px] rounded-full bg-zinc-600/70" />
              ))}
            </div>
          </div>
        </div>
      )}
      {!isCircular && (
        <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 text-[6px] font-bold text-white/70">{name}</div>
      )}
    </div>
  );
}

function SevenSegModel({ width, height }: { width: number; height: number }) {
  const seg = '#ef4444';
  const segOff = 'rgba(239,68,68,0.12)';
  return (
    <div className="relative flex items-center justify-center" style={{ width, height }}>
      {/* Pins at bottom */}
      {Array.from({ length: 5 }).map((_, i) => (
        <Lead key={i} style={{ bottom: 0, left: `${16 + i * 17}%`, width: 3, height: 8 }} />
      ))}
      {/* Black epoxy body */}
      <div
        className="relative overflow-hidden rounded-md"
        style={{
          width: width * 0.86, height: height * 0.86,
          background: 'linear-gradient(145deg, #27272a, #111113 60%, #000)',
          boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.1), inset 0 -3px 5px rgba(0,0,0,0.6), ' + commonShadow,
          border: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        {/* Lit digit — "8" with lit segments */}
        <div
          className="absolute"
          style={{
            left: '22%', top: '12%', width: '56%', height: '70%',
            background: 'rgba(0,0,0,0.5)',
            borderRadius: 4,
            boxShadow: 'inset 0 0 6px rgba(0,0,0,0.8)',
          }}
        >
          {/* Segments: a,b,c,d,e,f,g */}
          {([
            { top: 0, left: '14%', width: '72%', height: '9%', on: true },
            { top: '10%', left: 0, width: '12%', height: '36%', on: true },
            { top: '10%', right: 0, width: '12%', height: '36%', on: true },
            { top: '46%', left: '14%', width: '72%', height: '9%', on: true },
            { top: '56%', left: 0, width: '12%', height: '36%', on: true },
            { top: '56%', right: 0, width: '12%', height: '36%', on: true },
            { top: '92%', left: '14%', width: '72%', height: '9%', on: true },
          ] as Array<{ top: string; left?: string; right?: string; width: string; height: string; on: boolean }>).map((s, i) => (
            <div
              key={i}
              className="absolute rounded-[1px]"
              style={{
                top: s.top, left: s.left, right: s.right, width: s.width, height: s.height,
                background: s.on ? seg : segOff,
                boxShadow: s.on ? `0 0 5px ${seg}aa` : 'none',
              }}
            />
          ))}
          {/* Decimal point */}
          <div
            className="absolute rounded-full"
            style={{ bottom: -2, right: -5, width: 5, height: 5, background: seg, boxShadow: `0 0 4px ${seg}aa` }}
          />
        </div>
        {/* Molded digit label */}
        <div className="absolute bottom-0.5 left-1.5 text-[6px] font-bold text-white/40">1</div>
        <Gloss radius="0.375rem" />
      </div>
    </div>
  );
}

function RegulatorModel({ name, width, height }: { name: string; width: number; height: number }) {
  return (
    <div className="relative flex items-center justify-center" style={{ width, height }}>
      {/* Three metal legs */}
      <Lead style={{ left: '22%', bottom: 0, width: 3.5, height: height * 0.3 }} />
      <Lead style={{ left: '48%', bottom: 0, width: 3.5, height: height * 0.3 }} />
      <Lead style={{ left: '74%', bottom: 0, width: 3.5, height: height * 0.3 }} />
      {/* TO-220 package: flat black tab + epoxy front */}
      <div
        className="relative overflow-hidden"
        style={{
          width: width * 0.56, height: height * 0.68,
          background: 'linear-gradient(90deg, #0e7490 0%, #22d3ee 35%, #67e8f9 50%, #22d3ee 68%, #0e7490 100%)',
          borderRadius: 3,
          boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.3), inset 0 -2px 4px rgba(0,0,0,0.4), ' + commonShadow,
          border: '1px solid rgba(255,255,255,0.2)',
        }}
      >
        {/* Mounting hole in metal tab */}
        <div
          className="absolute left-1/2 top-1 -translate-x-1/2 rounded-full"
          style={{
            width: 7, height: 7,
            background: 'radial-gradient(circle, #52525b 55%, #a1a1aa 80%)',
            boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.5)',
          }}
        />
        {/* Label */}
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-[7px] font-black tracking-wide text-white/90">{name}</div>
      </div>
    </div>
  );
}

function TransistorModel({ width, height }: { width: number; height: number }) {
  return (
    <div className="relative flex items-center justify-center" style={{ width, height }}>
      {/* Three legs, middle one bent forward */}
      <Lead style={{ left: '26%', bottom: 0, width: 3, height: height * 0.42 }} />
      <Lead style={{ left: '48%', bottom: 0, width: 3, height: height * 0.42 }} />
      <Lead style={{ left: '70%', bottom: 0, width: 3, height: height * 0.42 }} />
      {/* TO-92 half-cylinder black plastic body */}
      <div
        className="relative overflow-hidden"
        style={{
          width: width * 0.52, height: height * 0.56,
          borderRadius: '50% 50% 8% 8% / 90% 90% 8% 8%',
          background: 'linear-gradient(90deg, #0f172a 0%, #334155 35%, #64748b 50%, #334155 68%, #0f172a 100%)',
          boxShadow: 'inset 0 2px 3px rgba(255,255,255,0.15), inset 0 -3px 5px rgba(0,0,0,0.5), ' + commonShadow,
          border: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        {/* Flat face with etched part number */}
        <div className="absolute inset-x-0 top-[30%] text-center text-[6px] font-bold tracking-wide text-slate-300/80">2N2222</div>
      </div>
    </div>
  );
}

function BreadboardModel({ width, height }: { width: number; height: number }) {
  const holeRows = 5;
  const holeCols = 14;
  return (
    <div className="relative" style={{ width, height }}>
      {/* White plastic base with 3D thickness */}
      <div
        className="relative h-full w-full overflow-hidden rounded-md"
        style={{
          background: 'linear-gradient(180deg, #ffffff 0%, #f1f5f9 55%, #cbd5e1 100%)',
          boxShadow: 'inset 0 -4px 8px rgba(100,116,139,0.35), inset 0 2px 3px rgba(255,255,255,0.8), ' + commonShadow,
          border: '1px solid #e2e8f0',
        }}
      >
        {/* Center trench */}
        <div
          className="absolute"
          style={{
            left: '4%', right: '4%', top: '46%', height: '8%',
            background: 'linear-gradient(180deg, #cbd5e1, #94a3b8)',
            borderRadius: 3,
            boxShadow: 'inset 0 1px 3px rgba(71,85,105,0.5)',
          }}
        />
        {/* Power rail lines */}
        <div className="absolute left-[4%] right-[4%] top-[8%] h-[2px] bg-red-400/70 rounded" />
        <div className="absolute left-[4%] right-[4%] top-[13%] h-[2px] bg-blue-500/70 rounded" />
        <div className="absolute left-[4%] right-[4%] bottom-[8%] h-[2px] bg-red-400/70 rounded" />
        <div className="absolute left-[4%] right-[4%] bottom-[13%] h-[2px] bg-blue-500/70 rounded" />
        {/* Tie-point holes */}
        {Array.from({ length: holeRows }).map((_, r) =>
          Array.from({ length: holeCols }).map((_, c) => (
            <div
              key={`${r}-${c}`}
              className="absolute rounded-full"
              style={{
                left: `${7 + (c / (holeCols - 1)) * 84}%`,
                top: `${22 + (r / (holeRows - 1)) * 58}%`,
                width: 3.5, height: 3.5,
                background: 'radial-gradient(circle at 40% 40%, #64748b, #334155 75%)',
                boxShadow: 'inset 0 0.5px 1px rgba(0,0,0,0.7)',
              }}
            />
          )),
        )}
      </div>
    </div>
  );
}

function GateModel({ symbol, name, width, height }: { symbol: SandboxSymbol; name: string; width: number; height: number }) {
  const colors: Record<string, string> = {
    gate_and: 'linear-gradient(90deg, #172554 0%, #1e3a8a 30%, #3b82f6 50%, #1e3a8a 70%, #172554 100%)',
    gate_or: 'linear-gradient(90deg, #052e16 0%, #166534 30%, #22c55e 50%, #166534 70%, #052e16 100%)',
    gate_not: 'linear-gradient(90deg, #450a0a 0%, #991b1b 30%, #ef4444 50%, #991b1b 70%, #450a0a 100%)',
    gate_xor: 'linear-gradient(90deg, #451a03 0%, #78350f 30%, #f59e0b 50%, #78350f 70%, #451a03 100%)',
  };
  return (
    <div className="relative flex items-center justify-center" style={{ width, height }}>
      {/* Input leads */}
      <Lead style={{ left: 0, top: '32%', height: 2.5, width: width * 0.14 }} />
      <Lead style={{ left: 0, top: '66%', height: 2.5, width: width * 0.14 }} />
      {/* Output lead */}
      <Lead style={{ right: 0, top: '50%', height: 2.5, width: width * 0.14, transform: 'translateY(-50%)' }} />
      {/* Body with horizontal cylindrical shading */}
      <div
        className="relative"
        style={{
          width: width * 0.72, height: height * 0.78,
          background: colors[symbol] ?? colors.gate_and,
          boxShadow: 'inset 0 2px 3px rgba(255,255,255,0.22), inset 0 -3px 5px rgba(0,0,0,0.4), ' + commonShadow,
          borderRadius: symbol === 'gate_not' ? '4px 50% 50% 4px' : '8px 50% 50% 8px / 8px 50% 50% 8px',
          border: '1px solid rgba(255,255,255,0.15)',
        }}
      >
        {symbol === 'gate_xor' && (
          <div className="absolute left-1 top-0 h-full w-1.5 rounded-r-[100%_50%] border-l border-white/25" />
        )}
        <div className="absolute inset-0 flex items-center justify-center text-[8px] font-black tracking-wide text-white drop-shadow-sm">
          {symbol === 'gate_and' ? 'AND' : symbol === 'gate_or' ? 'OR' : symbol === 'gate_not' ? 'NOT' : 'XOR'}
        </div>
      </div>
    </div>
  );
}

function FlipFlopModel({ name, width, height }: { name: string; width: number; height: number }) {
  return (
    <div className="relative flex items-center justify-center" style={{ width, height }}>
      {/* Leads */}
      <Lead style={{ left: 0, top: '25%', height: 2.5, width: width * 0.13 }} />
      <Lead style={{ left: 0, top: '75%', height: 2.5, width: width * 0.13 }} />
      <Lead style={{ right: 0, top: '25%', height: 2.5, width: width * 0.13 }} />
      <Lead style={{ right: 0, top: '75%', height: 2.5, width: width * 0.13 }} />
      {/* DIP body with cylindrical shading */}
      <div
        className="relative overflow-hidden rounded-md"
        style={{
          width: width * 0.74, height: height * 0.8,
          background: 'linear-gradient(90deg, #2e1065 0%, #6d28d9 30%, #a78bfa 50%, #6d28d9 70%, #2e1065 100%)',
          boxShadow: 'inset 0 2px 3px rgba(255,255,255,0.2), inset 0 -3px 5px rgba(0,0,0,0.4), ' + commonShadow,
          border: '1px solid rgba(255,255,255,0.15)',
        }}
      >
        {/* Pin-1 notch */}
        <div className="absolute left-1/2 top-0.5 h-2 w-4 -translate-x-1/2 rounded-b-full bg-black/40" />
        {/* Pin labels */}
        <div className="absolute left-1 top-1/4 -translate-y-1/2 text-[5px] font-bold text-white/80">D</div>
        <div className="absolute left-1 top-3/4 -translate-y-1/2 text-[5px] font-bold text-white/80">CLK</div>
        <div className="absolute right-1 top-1/4 -translate-y-1/2 text-[5px] font-bold text-white/80">Q</div>
        <div className="absolute right-1 top-3/4 -translate-y-1/2 text-[5px] font-bold text-white/80">Q̄</div>
        <div className="absolute inset-0 flex items-center justify-center text-[6px] font-bold text-white/50">FF</div>
      </div>
    </div>
  );
}
