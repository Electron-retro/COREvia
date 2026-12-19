import type { ComponentDef } from '@/lib/corelab-components';

/**
 * Renders a recognizable SVG representation of an electronic component
 * inside the workspace. Each shape fills the component's width/height.
 */
export function ComponentShape({ def }: { def: ComponentDef }) {
  switch (def.shape) {
    case 'arduino':
      return <ArduinoShape def={def} />;
    case 'led':
      return <LedShape def={def} />;
    case 'resistor':
      return <ResistorShape def={def} />;
    case 'button':
      return <ButtonShape def={def} />;
    case 'buzzer':
      return <BuzzerShape def={def} />;
    case 'battery':
      return <BatteryShape def={def} />;
    case 'sensor_3pin':
      return <Sensor3PinShape def={def} />;
    case 'sensor_2pin':
      return <Sensor2PinShape def={def} />;
    default:
      return null;
  }
}

function ArduinoShape({ def }: { def: ComponentDef }) {
  return (
    <svg viewBox="0 0 200 110" className="h-full w-full" style={{ overflow: 'visible' }}>
      {/* Board body */}
      <rect x="5" y="5" width="190" height="100" rx="6" fill="#0d6e6e" stroke="#064e4e" strokeWidth="1.5" />
      {/* USB port */}
      <rect x="0" y="35" width="20" height="18" rx="2" fill="#9ca3af" stroke="#6b7280" strokeWidth="1" />
      {/* Power jack */}
      <rect x="0" y="60" width="16" height="14" rx="2" fill="#1f2937" stroke="#111827" strokeWidth="1" />
      {/* ATmega chip */}
      <rect x="60" y="25" width="40" height="50" rx="2" fill="#1a1a1a" stroke="#000" strokeWidth="1" />
      {/* Chip dot */}
      <circle cx="68" cy="33" r="2" fill="#4b5563" />
      {/* Pin headers (left) */}
      <rect x="2" y="14" width="6" height="82" rx="1" fill="#1a1a1a" />
      {/* Pin headers (right) */}
      <rect x="192" y="6" width="6" height="82" rx="1" fill="#1a1a1a" />
      {/* Reset button */}
      <rect x="145" y="20" width="12" height="12" rx="2" fill="#374151" stroke="#1f2937" strokeWidth="1" />
      {/* Crystal oscillator */}
      <rect x="115" y="60" width="20" height="10" rx="3" fill="#c0c0c0" stroke="#909090" strokeWidth="0.5" />
      {/* LEDs on board */}
      <circle cx="155" cy="50" r="3" fill="#ef4444" />
      <circle cx="155" cy="60" r="3" fill="#10b981" />
      {/* Label */}
      <text x="100" y="98" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#fff" fontFamily="monospace">ARDUINO UNO</text>
    </svg>
  );
}

function LedShape({ def }: { def: ComponentDef }) {
  const lit = false;
  return (
    <svg viewBox="0 0 50 90" className="h-full w-full" style={{ overflow: 'visible' }}>
      {/* LED bulb (semicircle + body) */}
      <ellipse cx="25" cy="28" rx="20" ry="20" fill={lit ? '#fde047' : '#fef3c7'} stroke="#f59e0b" strokeWidth="1.5" />
      <rect x="12" y="25" width="26" height="8" rx="3" fill={lit ? '#fde047' : '#fef3c7'} stroke="#f59e0b" strokeWidth="1" />
      {/* Flat side indicator (cathode side) */}
      <line x1="12" y1="28" x2="12" y2="33" stroke="#92400e" strokeWidth="1.5" />
      {/* Inner glow lines */}
      <line x1="19" y1="18" x2="22" y2="14" stroke="#f59e0b" strokeWidth="0.8" opacity="0.5" />
      <line x1="25" y1="15" x2="25" y2="11" stroke="#f59e0b" strokeWidth="0.8" opacity="0.5" />
      <line x1="31" y1="18" x2="28" y2="14" stroke="#f59e0b" strokeWidth="0.8" opacity="0.5" />
      {/* Legs */}
      <line x1="19" y1="33" x2="19" y2="50" stroke="#6b7280" strokeWidth="2" />
      <line x1="31" y1="33" x2="31" y2="40" stroke="#6b7280" strokeWidth="2" />
      {/* Anode leg (longer) */}
      <line x1="31" y1="33" x2="31" y2="40" stroke="#6b7280" strokeWidth="2" />
      {/* Cathode leg (shorter) */}
      <line x1="19" y1="33" x2="19" y2="50" stroke="#6b7280" strokeWidth="2" />
      {/* Labels */}
      <text x="33" y="38" fontSize="7" fontWeight="bold" fill="#dc2626" fontFamily="monospace">+</text>
      <text x="12" y="48" fontSize="7" fontWeight="bold" fill="#1f2937" fontFamily="monospace">-</text>
      {/* LED name */}
      <text x="25" y="84" textAnchor="middle" fontSize="7" fontWeight="bold" fill="#92400e" fontFamily="monospace">LED</text>
    </svg>
  );
}

function ResistorShape({ def }: { def: ComponentDef }) {
  return (
    <svg viewBox="0 0 110 30" className="h-full w-full" style={{ overflow: 'visible' }}>
      {/* Lead wires */}
      <line x1="0" y1="15" x2="15" y2="15" stroke="#9ca3af" strokeWidth="2" />
      <line x1="95" y1="15" x2="110" y2="15" stroke="#9ca3af" strokeWidth="2" />
      {/* Resistor body */}
      <rect x="15" y="6" width="80" height="18" rx="4" fill="#d4a86a" stroke="#a87d3f" strokeWidth="1" />
      {/* Color bands */}
      <rect x="25" y="6" width="5" height="18" fill="#dc2626" />
      <rect x="35" y="6" width="5" height="18" fill="#dc2626" />
      <rect x="50" y="6" width="5" height="18" fill="#7c2d12" />
      <rect x="70" y="6" width="5" height="18" fill="#fbbf24" />
      {/* Label */}
      <text x="55" y="28" textAnchor="middle" fontSize="6" fontWeight="bold" fill="#1f2937" fontFamily="monospace">220Ω</text>
    </svg>
  );
}

function ButtonShape({ def }: { def: ComponentDef }) {
  return (
    <svg viewBox="0 0 72 72" className="h-full w-full" style={{ overflow: 'visible' }}>
      {/* Base square */}
      <rect x="8" y="8" width="56" height="56" rx="4" fill="#6b8aad" stroke="#4a6a8a" strokeWidth="1.5" />
      {/* Button cap (circle) */}
      <circle cx="36" cy="36" r="20" fill="#90b4d4" stroke="#5b7c99" strokeWidth="2" />
      <circle cx="36" cy="36" r="14" fill="#a8c8e4" stroke="#7ba0c0" strokeWidth="1" />
      {/* Cross marks on button (tactile switch style) */}
      <line x1="28" y1="36" x2="44" y2="36" stroke="#5b7c99" strokeWidth="1" opacity="0.5" />
      <line x1="36" y1="28" x2="36" y2="44" stroke="#5b7c99" strokeWidth="1" opacity="0.5" />
      {/* Corner legs */}
      <line x1="14" y1="14" x2="14" y2="6" stroke="#6b7280" strokeWidth="2" />
      <line x1="58" y1="14" x2="58" y2="6" stroke="#6b7280" strokeWidth="2" />
      <line x1="14" y1="58" x2="14" y2="66" stroke="#6b7280" strokeWidth="2" />
      <line x1="58" y1="58" x2="58" y2="66" stroke="#6b7280" strokeWidth="2" />
      {/* Label */}
      <text x="36" y="39" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#fff" fontFamily="monospace">SW</text>
    </svg>
  );
}

function BuzzerShape({ def }: { def: ComponentDef }) {
  return (
    <svg viewBox="0 0 72 72" className="h-full w-full" style={{ overflow: 'visible' }}>
      {/* Buzzer body (cylinder top view) */}
      <circle cx="36" cy="36" r="28" fill="#8b5cf6" stroke="#6d28d9" strokeWidth="1.5" />
      <circle cx="36" cy="36" r="22" fill="#a78bfa" stroke="#7c3aed" strokeWidth="1" />
      {/* Sound hole pattern */}
      <circle cx="36" cy="36" r="6" fill="#5b21b6" />
      {/* Sound waves */}
      <path d="M 30 28 Q 36 22 42 28" fill="none" stroke="#c4b5fd" strokeWidth="1" opacity="0.6" />
      <path d="M 28 24 Q 36 16 44 24" fill="none" stroke="#c4b5fd" strokeWidth="1" opacity="0.4" />
      {/* + and - labels */}
      <text x="20" y="40" fontSize="8" fontWeight="bold" fill="#fff" fontFamily="monospace">+</text>
      <text x="48" y="40" fontSize="8" fontWeight="bold" fill="#fff" fontFamily="monospace">-</text>
      {/* Label */}
      <text x="36" y="52" textAnchor="middle" fontSize="6" fontWeight="bold" fill="#fff" fontFamily="monospace">BUZZER</text>
    </svg>
  );
}

function BatteryShape({ def }: { def: ComponentDef }) {
  return (
    <svg viewBox="0 0 55 95" className="h-full w-full" style={{ overflow: 'visible' }}>
      {/* Battery body */}
      <rect x="8" y="12" width="39" height="73" rx="4" fill="#1e40af" stroke="#1e3a8a" strokeWidth="1.5" />
      {/* Positive terminal */}
      <rect x="20" y="5" width="15" height="8" rx="2" fill="#9ca3af" stroke="#6b7280" strokeWidth="1" />
      {/* Label band */}
      <rect x="8" y="35" width="39" height="25" fill="#2563eb" />
      {/* + label */}
      <text x="27" y="28" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#fff" fontFamily="monospace">+</text>
      {/* 9V label */}
      <text x="27" y="52" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#fff" fontFamily="monospace">9V</text>
      {/* - label */}
      <text x="27" y="78" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#fff" fontFamily="monospace">-</text>
    </svg>
  );
}

function Sensor3PinShape({ def }: { def: ComponentDef }) {
  return (
    <svg viewBox="0 0 72 80" className="h-full w-full" style={{ overflow: 'visible' }}>
      {/* TO-92 package (D-shape, flat front) */}
      <path d="M 36 12 L 56 12 A 20 20 0 1 1 16 12 Z" fill="#dc2626" stroke="#991b1b" strokeWidth="1.5" transform="rotate(180 36 36)" />
      {/* LM35 text */}
      <text x="36" y="38" textAnchor="middle" fontSize="7" fontWeight="bold" fill="#fff" fontFamily="monospace">LM35</text>
      {/* 3 pins */}
      <line x1="24" y1="48" x2="24" y2="68" stroke="#9ca3af" strokeWidth="2" />
      <line x1="36" y1="48" x2="36" y2="68" stroke="#9ca3af" strokeWidth="2" />
      <line x1="48" y1="48" x2="48" y2="68" stroke="#9ca3af" strokeWidth="2" />
      {/* Pin labels */}
      <text x="24" y="76" textAnchor="middle" fontSize="6" fontWeight="bold" fill="#dc2626" fontFamily="monospace">V</text>
      <text x="36" y="76" textAnchor="middle" fontSize="6" fontWeight="bold" fill="#7c3aed" fontFamily="monospace">O</text>
      <text x="48" y="76" textAnchor="middle" fontSize="6" fontWeight="bold" fill="#1f2937" fontFamily="monospace">G</text>
    </svg>
  );
}

function Sensor2PinShape({ def }: { def: ComponentDef }) {
  return (
    <svg viewBox="0 0 72 72" className="h-full w-full" style={{ overflow: 'visible' }}>
      {/* LDR body (round sensor face) */}
      <circle cx="36" cy="30" r="22" fill="#f59e0b" stroke="#d97706" strokeWidth="1.5" />
      {/* Zigzag pattern (photoresistor surface) */}
      <path d="M 20 30 L 24 24 L 28 36 L 32 24 L 36 36 L 40 24 L 44 36 L 48 30" fill="none" stroke="#92400e" strokeWidth="1.5" opacity="0.6" />
      {/* 2 legs */}
      <line x1="28" y1="48" x2="28" y2="64" stroke="#9ca3af" strokeWidth="2" />
      <line x1="44" y1="48" x2="44" y2="64" stroke="#9ca3af" strokeWidth="2" />
      {/* Label */}
      <text x="36" y="69" textAnchor="middle" fontSize="6" fontWeight="bold" fill="#92400e" fontFamily="monospace">LDR</text>
    </svg>
  );
}
