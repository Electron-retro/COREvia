/**
 * Real WebGL 3D component models built with Three.js via React Three Fiber.
 * One model per existing catalog symbol — no components added, removed or renamed.
 * Physical materials, real geometry, lighting and shadows.
 */
import * as THREE from 'three';

type Mat = THREE.MeshStandardMaterial;

const matCache = new Map<string, Mat>();

function mat(color: string, roughness = 0.45, metalness = 0.1): Mat {
  const key = `${color}|${roughness}|${metalness}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness, metalness });
    matCache.set(key, m);
  }
  return m;
}

const GOLD = mat('#d4af37', 0.3, 0.85);
const SILVER = mat('#b8bec6', 0.3, 0.85);
const PIN_METAL = mat('#c9cdd2', 0.35, 0.8);
const BLACK_EPOXY = mat('#1c1c20', 0.6, 0.05);

export interface ModelProps {
  /** logical width of the component footprint in canvas px */
  width: number;
  height: number;
}

/* ─────────────────────── primitives ─────────────────────── */

function Box({ pos, size, material, rot }: {
  pos: [number, number, number];
  size: [number, number, number];
  material: Mat;
  rot?: [number, number, number];
}) {
  return (
    <mesh position={pos} rotation={rot} material={material} castShadow receiveShadow>
      <boxGeometry args={size} />
    </mesh>
  );
}

function Cyl({ pos, r, rTop, h, material, rot, seg = 24 }: {
  pos: [number, number, number];
  r: number;
  rTop?: number;
  h: number;
  material: Mat;
  rot?: [number, number, number];
  seg?: number;
}) {
  return (
    <mesh position={pos} rotation={rot} material={material} castShadow receiveShadow>
      <cylinderGeometry args={[rTop ?? r, r, h, seg]} />
    </mesh>
  );
}

/* ─────────────────────── MCU boards ─────────────────────── */

export function McuModel(_props: ModelProps & { dark?: boolean }) {
  const w = 4.4, d = 3.0, h = 0.16;
  const bodyMat = mat('#0c4a6e', 0.55, 0.1);
  return (
    <group>
      <Box pos={[0, 0.08, 0]} size={[w, h, d]} material={bodyMat} />
      {/* central MCU chip */}
      <Box pos={[-0.4, 0.26, 0]} size={[1.5, 0.22, 1.3]} material={BLACK_EPOXY} />
      {/* pin-1 dot */}
      <Cyl pos={[-1.05, 0.38, -0.55]} r={0.07} h={0.03} material={mat('#9ca3af', 0.4, 0.6)} />
      {/* crystal can */}
      <Box pos={[1.3, 0.22, -0.8]} size={[0.55, 0.28, 0.3]} material={SILVER} />
      {/* USB port */}
      <Box pos={[-w / 2 + 0.35, 0.26, 0.9]} size={[0.7, 0.3, 0.5]} material={SILVER} />
      {/* pin headers: black plastic with gold cavities */}
      {[-1.1, 1.1].map((x) => (
        <group key={x}>
          <Box pos={[x, 0.24, 0]} size={[0.22, 0.2, 2.2]} material={mat('#111113', 0.7, 0.0)} />
          {Array.from({ length: 8 }).map((_, i) => (
            <Cyl key={i} pos={[x, 0.35, -0.98 + i * 0.28]} r={0.07} h={0.05} material={GOLD} />
          ))}
        </group>
      ))}
      {/* barrel jack */}
      <Box pos={[w / 2 - 0.35, 0.28, -0.9]} size={[0.6, 0.35, 0.5]} material={mat('#0a0a0a', 0.8, 0.0)} />
    </group>
  );
}

/* ─────────────────────── DIP chip ─────────────────────── */

export function ChipModel(_props: ModelProps) {
  const w = 3.0, d = 1.4, h = 0.35;
  return (
    <group>
      <Box pos={[0, h / 2, 0]} size={[w, h, d]} material={BLACK_EPOXY} />
      {/* pin-1 dimple */}
      <Cyl pos={[-w / 2 + 0.3, h, -d / 2 + 0.3]} r={0.1} h={0.02} material={mat('#0d0d10', 0.8, 0.0)} />
      {/* pins both sides */}
      {Array.from({ length: 4 }).map((_, i) => (
        <group key={i}>
          <mesh position={[-w / 2 - 0.35, 0.1, -d / 2 + 0.28 + i * 0.28]} material={PIN_METAL} castShadow>
            <boxGeometry args={[0.7, 0.12, 0.2]} />
          </mesh>
          <mesh position={[w / 2 + 0.35, 0.1, -d / 2 + 0.28 + i * 0.28]} material={PIN_METAL} castShadow>
            <boxGeometry args={[0.7, 0.12, 0.2]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ─────────────────────── LED ─────────────────────── */

export function LedModel(_props: ModelProps) {
  const r = 0.45;
  return (
    <group>
      {/* legs: long anode, short cathode */}
      <Cyl pos={[-0.25, 0.3, 0]} r={0.045} h={0.6} material={SILVER} />
      <Cyl pos={[0.25, 0.2, 0]} r={0.045} h={0.4} material={SILVER} />
      {/* flange */}
      <Cyl pos={[0, 0.62, 0]} r={r * 1.25} h={0.08} material={mat('#fca5a5', 0.4, 0.0)} />
      {/* epoxy dome — translucent red */}
      <mesh position={[0, 0.66, 0]} castShadow>
        <sphereGeometry args={[r, 28, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial
          color="#dc2626" roughness={0.1} metalness={0}
          transmission={0.55} thickness={0.5}
          transparent opacity={0.92}
        />
      </mesh>
      {/* glow die */}
      <mesh position={[0, 0.75, 0]}>
        <sphereGeometry args={[0.14, 16, 12]} />
        <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={2.2} />
      </mesh>
      <pointLight position={[0, 0.9, 0]} color="#fbbf24" intensity={0.5} distance={2} />
    </group>
  );
}

/* ─────────────────────── Resistor ─────────────────────── */

export function ResistorModel(_props: ModelProps) {
  return (
    <group>
      <Cyl pos={[-1.15, 0.28, 0]} r={0.045} h={1.3} material={SILVER} rot={[0, 0, Math.PI / 2]} />
      <Cyl pos={[1.15, 0.28, 0]} r={0.045} h={1.3} material={SILVER} rot={[0, 0, Math.PI / 2]} />
      {/* ceramic body */}
      <mesh position={[0, 0.28, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <capsuleGeometry args={[0.28, 0.9, 8, 16]} />
        <meshStandardMaterial color="#d4b896" roughness={0.5} metalness={0.05} />
      </mesh>
      {/* color bands */}
      {['#7c3a15', '#c0392b', '#e67e22', '#d4a017'].map((color, i) => (
        <mesh key={i} position={[-0.45 + i * 0.3, 0.28, 0]} rotation={[0, 0, Math.PI / 2]} material={mat(color, 0.5, 0.05)} castShadow>
          <cylinderGeometry args={[0.295, 0.295, 0.14, 20]} />
        </mesh>
      ))}
    </group>
  );
}

/* ─────────────────────── Capacitor ─────────────────────── */

export function CapacitorModel(_props: ModelProps) {
  const r = 0.55, h = 1.3;
  return (
    <group>
      <Cyl pos={[-0.28, 0.15, 0]} r={0.045} h={0.3} material={SILVER} />
      <Cyl pos={[0.28, 0.15, 0]} r={0.045} h={0.3} material={SILVER} />
      {/* aluminum can */}
      <Cyl pos={[0, h / 2 + 0.3, 0]} r={r} h={h} material={mat('#1e3a8a', 0.35, 0.4)} />
      {/* top with vent score */}
      <Cyl pos={[0, h + 0.31, 0]} r={r * 0.96} h={0.04} material={mat('#93c5fd', 0.3, 0.5)} />
      {/* cathode stripe */}
      <Box pos={[-r * 0.72, h / 2 + 0.3, 0]} size={[0.16, h * 0.92, r * 2.02]} material={mat('#f8fafc', 0.4, 0.0)} />
    </group>
  );
}

/* ─────────────────────── Crystal ─────────────────────── */

export function CrystalModel(_props: ModelProps) {
  return (
    <group>
      <Cyl pos={[-0.55, 0.2, 0]} r={0.05} h={0.4} material={SILVER} />
      <Cyl pos={[0.55, 0.2, 0]} r={0.05} h={0.4} material={SILVER} />
      {/* HC-49 metal can */}
      <mesh position={[0, 0.45, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <capsuleGeometry args={[0.42, 1.1, 8, 20]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.25} metalness={0.85} />
      </mesh>
    </group>
  );
}

/* ─────────────────────── Tactile switch ─────────────────────── */

export function SwitchModel(_props: ModelProps) {
  return (
    <group>
      {[-0.5, 0.5].map((x) =>
        [-0.4, 0.4].map((z) => (
          <Cyl key={`${x}${z}`} pos={[x, 0.15, z]} r={0.05} h={0.3} material={SILVER} />
        )),
      )}
      <Box pos={[0, 0.45, 0]} size={[1.4, 0.5, 1.2]} material={mat('#22252b', 0.6, 0.05)} />
      <Box pos={[0, 0.78, 0]} size={[0.55, 0.25, 0.5]} material={SILVER} />
      <Cyl pos={[0, 0.95, 0]} r={0.28} h={0.12} material={mat('#e2e8f0', 0.3, 0.6)} />
    </group>
  );
}

/* ─────────────────────── 9V battery ─────────────────────── */

export function BatteryModel(_props: ModelProps) {
  const w = 1.3, d = 0.9, h = 1.8;
  return (
    <group>
      <Box pos={[0, h / 2, 0]} size={[w, h, d]} material={mat('#0e7490', 0.5, 0.2)} />
      <Box pos={[0, h * 0.28, 0]} size={[w * 1.01, 0.06, d * 1.01]} material={mat('#164e63', 0.5, 0.1)} />
      <Cyl pos={[-0.35, h + 0.09, 0]} r={0.16} h={0.18} material={mat('#e5e7eb', 0.3, 0.7)} />
      <Box pos={[0.35, h + 0.06, 0]} size={[0.3, 0.12, 0.3]} material={mat('#9ca3af', 0.35, 0.6)} />
      <Box pos={[0, h * 0.55, d / 2 + 0.005]} size={[w * 0.8, 0.5, 0.01]} material={mat('#f8fafc', 0.5, 0.0)} />
    </group>
  );
}

/* ─────────────────────── Ground symbol ─────────────────────── */

export function GndModel(_props: ModelProps) {
  return (
    <group>
      <Cyl pos={[0, 0.5, 0]} r={0.04} h={1.0} material={PIN_METAL} />
      <Box pos={[0, 0.02, 0]} size={[0.9, 0.08, 0.12]} material={SILVER} />
      <Box pos={[0, -0.1, 0]} size={[0.6, 0.08, 0.12]} material={SILVER} />
      <Box pos={[0, -0.22, 0]} size={[0.3, 0.08, 0.12]} material={SILVER} />
    </group>
  );
}

/* ─────────────────────── Motor / buzzer ─────────────────────── */

export function MotorModel({ variant }: ModelProps & { variant: 'motor' | 'buzzer' }) {
  if (variant === 'buzzer') {
    return (
      <group>
        <Cyl pos={[-0.3, 0.15, 0]} r={0.045} h={0.3} material={SILVER} />
        <Cyl pos={[0.3, 0.15, 0]} r={0.045} h={0.3} material={SILVER} />
        <Cyl pos={[0, 0.65, 0]} r={0.75} h={0.7} material={mat('#18181b', 0.5, 0.05)} />
        <Cyl pos={[0, 1.01, 0]} r={0.76} h={0.06} material={mat('#27272a', 0.4, 0.0)} />
        <Cyl pos={[0, 1.05, 0]} r={0.16} h={0.03} material={mat('#000000', 0.9, 0.0)} />
      </group>
    );
  }
  return (
    <group>
      <mesh position={[0, 0.55, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[0.6, 0.6, 1.6, 28]} />
        <meshStandardMaterial color="#a1a1aa" roughness={0.3} metalness={0.85} />
      </mesh>
      <Cyl pos={[1.0, 0.55, 0]} r={0.09} h={0.5} material={SILVER} rot={[0, 0, Math.PI / 2]} />
      <Cyl pos={[0.3, 0.55, 0]} r={0.615} h={0.06} material={mat('#52525b', 0.4, 0.5)} rot={[0, 0, Math.PI / 2]} />
      <Cyl pos={[-0.3, 0.55, 0]} r={0.615} h={0.06} material={mat('#52525b', 0.4, 0.5)} rot={[0, 0, Math.PI / 2]} />
      <Box pos={[-1.0, 0.3, 0.3]} size={[0.15, 0.3, 0.15]} material={PIN_METAL} />
      <Box pos={[-1.0, 0.3, -0.3]} size={[0.15, 0.3, 0.15]} material={PIN_METAL} />
    </group>
  );
}

/* ─────────────────────── 7-segment display ─────────────────────── */

export function SevenSegModel(_props: ModelProps) {
  const digit = '#ef4444';
  const segs: Array<{ p: [number, number, number]; s: [number, number, number] }> = [
    { p: [0, 0.72, 0.675], s: [0.8, 0.09, 0.01] },
    { p: [-0.42, 0.58, 0.675], s: [0.09, 0.28, 0.01] },
    { p: [0.42, 0.58, 0.675], s: [0.09, 0.28, 0.01] },
    { p: [0, 0.45, 0.675], s: [0.8, 0.09, 0.01] },
    { p: [-0.42, 0.32, 0.675], s: [0.09, 0.28, 0.01] },
    { p: [0.42, 0.32, 0.675], s: [0.09, 0.28, 0.01] },
    { p: [0, 0.2, 0.675], s: [0.8, 0.09, 0.01] },
  ];
  return (
    <group>
      {Array.from({ length: 5 }).map((_, i) => (
        <Cyl key={i} pos={[-0.8 + i * 0.4, 0.12, 0]} r={0.05} h={0.25} material={SILVER} />
      ))}
      <Box pos={[0, 0.5, 0]} size={[2.2, 0.7, 1.3]} material={mat('#111113', 0.4, 0.05)} />
      <Box pos={[0, 0.5, 0.66]} size={[2.0, 0.6, 0.02]} material={mat('#1c1c22', 0.15, 0.2)} />
      {segs.map((seg, i) => (
        <mesh key={i} position={seg.p}>
          <boxGeometry args={seg.s} />
          <meshStandardMaterial color={digit} emissive={digit} emissiveIntensity={1.8} />
        </mesh>
      ))}
      <pointLight position={[0, 0.5, 1.2]} color="#f87171" intensity={0.4} distance={2.5} />
    </group>
  );
}

/* ─────────────────────── TO-220 regulator ─────────────────────── */

export function RegulatorModel(_props: ModelProps) {
  return (
    <group>
      {[-0.35, 0, 0.35].map((x) => (
        <Cyl key={x} pos={[x, 0.25, 0]} r={0.05} h={0.5} material={SILVER} />
      ))}
      <Box pos={[0, 0.75, 0]} size={[0.8, 0.55, 0.35]} material={mat('#0e7490', 0.45, 0.1)} />
      <Box pos={[0, 1.3, 0]} size={[0.8, 0.55, 0.08]} material={SILVER} />
      <Cyl pos={[0, 1.3, 0.05]} r={0.14} h={0.02} material={mat('#334155', 0.6, 0.2)} />
    </group>
  );
}

/* ─────────────────────── TO-92 transistor ─────────────────────── */

export function TransistorModel(_props: ModelProps) {
  return (
    <group>
      {[-0.28, 0, 0.28].map((x) => (
        <Cyl key={x} pos={[x, 0.25, 0]} r={0.045} h={0.5} material={SILVER} />
      ))}
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.45, 0.45, 0.65, 24, 1, false, Math.PI * 0.5, Math.PI]} />
        <meshStandardMaterial color="#1e293b" roughness={0.55} metalness={0.05} />
      </mesh>
      <Box pos={[0, 0.75, 0.44]} size={[0.88, 0.62, 0.02]} material={mat('#1e293b', 0.55, 0.05)} />
    </group>
  );
}

/* ─────────────────────── Breadboard ─────────────────────── */

export function BreadboardModel(_props: ModelProps) {
  const rows = 12;
  const holeR = 0.07;
  return (
    <group>
      <Box pos={[0, 0.08, 0]} size={[8, 0.16, 3.2]} material={mat('#f8fafc', 0.65, 0.0)} />
      <Box pos={[0, 0.17, 0]} size={[7.6, 0.02, 0.3]} material={mat('#cbd5e1', 0.6, 0.0)} />
      <Box pos={[0, 0.17, -1.3]} size={[7.6, 0.02, 0.06]} material={mat('#ef4444', 0.5, 0.0)} />
      <Box pos={[0, 0.17, -1.15]} size={[7.6, 0.02, 0.06]} material={mat('#3b82f6', 0.5, 0.0)} />
      <Box pos={[0, 0.17, 1.15]} size={[7.6, 0.02, 0.06]} material={mat('#ef4444', 0.5, 0.0)} />
      <Box pos={[0, 0.17, 1.3]} size={[7.6, 0.02, 0.06]} material={mat('#3b82f6', 0.5, 0.0)} />
      {Array.from({ length: rows }).map((_, r) =>
        [-0.5, -0.05, 0.4, 0.85].map((zOff) => (
          <Cyl key={`${r}${zOff}`} pos={[-3.6 + r * 0.65, 0.17, zOff]} r={holeR} h={0.02} material={mat('#64748b', 0.7, 0.0)} />
        )),
      )}
    </group>
  );
}

/* ─────────────────────── Logic gates ─────────────────────── */

export function GateModel({ kind }: { kind: 'gate_and' | 'gate_or' | 'gate_not' | 'gate_xor' }) {
  const colors: Record<string, string> = {
    gate_and: '#1e3a8a',
    gate_or: '#166534',
    gate_not: '#991b1b',
    gate_xor: '#78350f',
  };
  const bodyMat = mat(colors[kind], 0.4, 0.1);
  return (
    <group>
      <Cyl pos={[-0.9, 0.35, 0.3]} r={0.04} h={0.7} material={SILVER} rot={[0, 0, Math.PI / 2]} />
      <Cyl pos={[-0.9, 0.35, -0.3]} r={0.04} h={0.7} material={SILVER} rot={[0, 0, Math.PI / 2]} />
      <Cyl pos={[0.9, 0.35, 0]} r={0.04} h={0.7} material={SILVER} rot={[0, 0, Math.PI / 2]} />
      <Box pos={[-0.3, 0.35, 0]} size={[1.2, 0.55, 1.0]} material={bodyMat} />
      {kind === 'gate_or' || kind === 'gate_xor' ? (
        <mesh position={[0.3, 0.35, 0]} rotation={[Math.PI / 2, 0, 0]} material={bodyMat} castShadow receiveShadow>
          <coneGeometry args={[0.5, 1.0, 20]} />
        </mesh>
      ) : (
        <Cyl pos={[0.3, 0.35, 0]} r={0.5} h={1.0} material={bodyMat} rot={[Math.PI / 2, 0, 0]} />
      )}
      {kind === 'gate_xor' && <Box pos={[-0.95, 0.35, 0]} size={[0.08, 0.55, 1.0]} material={bodyMat} />}
    </group>
  );
}

/* ─────────────────────── D flip-flop ─────────────────────── */

export function FlipFlopModel(_props: ModelProps) {
  return (
    <group>
      <Box pos={[0, 0.3, 0]} size={[2.0, 0.4, 1.2]} material={mat('#2e1065', 0.5, 0.1)} />
      {Array.from({ length: 4 }).map((_, i) => (
        <group key={i}>
          <mesh position={[-1.0 - 0.3, 0.1, -0.45 + i * 0.3]} material={PIN_METAL} castShadow>
            <boxGeometry args={[0.6, 0.12, 0.18]} />
          </mesh>
          <mesh position={[1.0 + 0.3, 0.1, -0.45 + i * 0.3]} material={PIN_METAL} castShadow>
            <boxGeometry args={[0.6, 0.12, 0.18]} />
          </mesh>
        </group>
      ))}
      <Cyl pos={[0, 0.51, -0.6]} r={0.15} h={0.06} material={mat('#0d0d10', 0.8, 0.0)} />
    </group>
  );
}
