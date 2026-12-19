/**
 * WebGL stage that renders a component model in real 3D.
 * Same footprint contract as the old CSS renderer: a width×height box the
 * workspace positions on the canvas — the internals are now true WebGL.
 */
import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment } from '@react-three/drei';
import type { SandboxSymbol } from '@/lib/corelab-sandbox/types';
import {
  McuModel, ChipModel, LedModel, ResistorModel, CapacitorModel, CrystalModel,
  SwitchModel, BatteryModel, GndModel, MotorModel, SevenSegModel, RegulatorModel,
  TransistorModel, BreadboardModel, GateModel, FlipFlopModel,
} from './parts';

function ModelForSymbol({ symbol }: { symbol: SandboxSymbol }) {
  switch (symbol) {
    case 'mcu': return <McuModel width={0} height={0} />;
    case 'mcu_8051': return <McuModel width={0} height={0} dark />;
    case 'chip': return <ChipModel width={0} height={0} />;
    case 'led': return <LedModel width={0} height={0} />;
    case 'resistor': return <ResistorModel width={0} height={0} />;
    case 'capacitor': return <CapacitorModel width={0} height={0} />;
    case 'crystal': return <CrystalModel width={0} height={0} />;
    case 'switch': return <SwitchModel width={0} height={0} />;
    case 'battery': return <BatteryModel width={0} height={0} />;
    case 'gnd': return <GndModel width={0} height={0} />;
    case 'motor': return <MotorModel width={0} height={0} variant="motor" />;
    case 'buzzer': return <MotorModel width={0} height={0} variant="buzzer" />;
    case 'display_7seg': return <SevenSegModel width={0} height={0} />;
    case 'regulator': return <RegulatorModel width={0} height={0} />;
    case 'transistor': return <TransistorModel width={0} height={0} />;
    case 'breadboard': return <BreadboardModel width={0} height={0} />;
    case 'gate_and': return <GateModel kind="gate_and" />;
    case 'gate_or': return <GateModel kind="gate_or" />;
    case 'gate_not': return <GateModel kind="gate_not" />;
    case 'gate_xor': return <GateModel kind="gate_xor" />;
    case 'flipflop': return <FlipFlopModel width={0} height={0} />;
    default: return <ChipModel width={0} height={0} />;
  }
}

export function Component3DStage({
  symbol,
  width,
  height,
  spinning = false,
}: {
  symbol: SandboxSymbol;
  width: number;
  height: number;
  spinning?: boolean;
}) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      frameloop={spinning ? 'always' : 'demand'}
      camera={{ position: [6, 5.5, 7], fov: 36 }}
      style={{ width, height }}
      gl={{ antialias: true, powerPreference: 'high-performance', alpha: true }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight
        position={[5, 8, 5]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-4, 3, -5]} intensity={0.35} />
      <Suspense fallback={null}>
        <group position={[0, -0.4, 0]}>
          <SpinningGroup spin={spinning}>
            <ModelForSymbol symbol={symbol} />
          </SpinningGroup>
          <ContactShadows opacity={0.4} scale={12} blur={2.2} far={4} />
        </group>
        <Environment preset="city" />
      </Suspense>
    </Canvas>
  );
}

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';

function SpinningGroup({ children, spin }: { children: React.ReactNode; spin: boolean }) {
  const ref = useRef<Group>(null);
  useFrame((_, delta) => {
    if (spin && ref.current) {
      ref.current.rotation.y += delta * 0.8;
    }
  });
  return <group ref={ref}>{children}</group>;
}
