export type IllustrationKind =
  | 'c'
  | 'verilog'
  | 'pcb'
  | 'concept'
  | 'outro'
  | 'resistor'
  | 'capacitor'
  | 'led'
  | 'transistor'
  | 'gate_and'
  | 'gate_or'
  | 'gate_not'
  | 'gate_xor'
  | 'flipflop'
  | 'serial'
  | 'binary'
  | 'power'
  | 'fsm'
  | 'waveform';

const KEYFRAMES = `
@keyframes svp-dash { to { stroke-dashoffset: -24; } }
@keyframes svp-pulse { 0%,100% { opacity:.35; transform: scale(.85); } 50% { opacity:1; transform: scale(1.1); } }
@keyframes svp-flow { to { stroke-dashoffset: -40; } }
@keyframes svp-glow { 0%,100% { opacity:.2; } 50% { opacity:.55; } }
@keyframes svp-trace { to { stroke-dashoffset: -32; } }
@keyframes svp-orbit { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes svp-ray { 0%,100% { opacity:.15; } 50% { opacity:.9; } }
@keyframes svp-charge { 0% { stroke-dashoffset: 24; } 100% { stroke-dashoffset: 0; } }
`;

const MONO = 'monospace';

/* ── Resistor: symbol, labels, V=I×R ─────────────────────────────────── */
function ResistorIllustration() {
  return (
    <svg viewBox="0 0 200 120" className="h-28 w-auto sm:h-32" role="img" aria-label="Resistor symbol with Ohm's law labels">
      <style>{KEYFRAMES}</style>
      <line x1="20" y1="60" x2="60" y2="60" stroke="#34d399" strokeWidth="2" strokeLinecap="round" />
      <path d="M60 60 l5 -9 l9 18 l9 -18 l9 18 l9 -18 l9 18 l5 -9" fill="none" stroke="#fbbf24" strokeWidth="2.2" strokeLinejoin="round" />
      <line x1="116" y1="60" x2="160" y2="60" stroke="#34d399" strokeWidth="2" strokeLinecap="round" />
      <text x="88" y="42" textAnchor="middle" fontSize="10" fill="#fcd34d" fontFamily={MONO} fontWeight="bold">R</text>
      <text x="88" y="84" textAnchor="middle" fontSize="9" fill="#64748b" fontFamily={MONO}>220 Ω</text>
      <path d="M30 44 L52 44" stroke="#2dd4bf" strokeWidth="1.4" markerEnd="url(#arr)" strokeDasharray="4 3" style={{ animation: 'svp-flow 1.6s linear infinite' }} />
      <text x="40" y="36" textAnchor="middle" fontSize="8" fill="#5eead4" fontFamily={MONO}>I</text>
      <text x="100" y="108" textAnchor="middle" fontSize="10" fill="#7dd3fc" fontFamily={MONO}>V = I × R</text>
      <defs>
        <marker id="arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0 0 L6 3 L0 6 Z" fill="#2dd4bf" />
        </marker>
      </defs>
    </svg>
  );
}

/* ── Capacitor: plates on a charge/discharge loop ────────────────────── */
function CapacitorIllustration() {
  return (
    <svg viewBox="0 0 200 120" className="h-28 w-auto sm:h-32" role="img" aria-label="Capacitor charging circuit">
      <style>{KEYFRAMES}</style>
      <line x1="24" y1="60" x2="86" y2="60" stroke="#34d399" strokeWidth="2" strokeLinecap="round" />
      <line x1="96" y1="34" x2="96" y2="86" stroke="#6ee7b7" strokeWidth="2.4" />
      <line x1="106" y1="34" x2="106" y2="86" stroke="#6ee7b7" strokeWidth="2.4" />
      <line x1="106" y1="60" x2="168" y2="60" stroke="#34d399" strokeWidth="2" strokeLinecap="round" />
      <text x="101" y="26" textAnchor="middle" fontSize="10" fill="#fcd34d" fontFamily={MONO} fontWeight="bold">C</text>
      <text x="101" y="102" textAnchor="middle" fontSize="8" fill="#64748b" fontFamily={MONO}>100 nF</text>
      <path d="M40 60 L64 60" stroke="#2dd4bf" strokeWidth="1.4" strokeDasharray="4 3" style={{ animation: 'svp-charge 1.2s linear infinite' }} />
      <path d="M64 60 L64 24 L96 24" fill="none" stroke="#475569" strokeWidth="1.4" />
      <path d="M106 24 L140 24 L140 60" fill="none" stroke="#475569" strokeWidth="1.4" />
      <text x="60" y="18" textAnchor="middle" fontSize="8" fill="#7dd3fc" fontFamily={MONO}>+ charge</text>
      <text x="141" y="18" textAnchor="middle" fontSize="8" fill="#7dd3fc" fontFamily={MONO}>V rises</text>
      <circle cx="140" cy="60" r="4" fill="#14b8a6" style={{ animation: 'svp-pulse 1.6s ease-in-out infinite', transformOrigin: '140px 60px' }} />
    </svg>
  );
}

/* ── LED: anode/cathode, series resistor, light rays ─────────────────── */
function LedIllustration() {
  return (
    <svg viewBox="0 0 200 120" className="h-28 w-auto sm:h-32" role="img" aria-label="LED circuit with anode and cathode">
      <style>{KEYFRAMES}</style>
      <line x1="20" y1="70" x2="52" y2="70" stroke="#34d399" strokeWidth="2" />
      <path d="M52 70 l5 -9 l9 18 l9 -18 l9 18 l5 -9" fill="none" stroke="#fbbf24" strokeWidth="2" strokeLinejoin="round" />
      <line x1="88" y1="70" x2="116" y2="70" stroke="#34d399" strokeWidth="2" />
      {/* LED symbol: triangle (anode) + bar (cathode) */}
      <path d="M116 56 L116 84 L140 70 Z" fill="#f87171" stroke="#f87171" strokeWidth="1.4" />
      <line x1="141" y1="54" x2="141" y2="86" stroke="#f87171" strokeWidth="2.4" />
      <line x1="141" y1="70" x2="176" y2="70" stroke="#34d399" strokeWidth="2" />
      <text x="108" y="98" textAnchor="middle" fontSize="8" fill="#fca5a5" fontFamily={MONO}>A</text>
      <text x="148" y="98" textAnchor="middle" fontSize="8" fill="#fca5a5" fontFamily={MONO}>K</text>
      {[0, 1, 2].map((i) => (
        <line key={i} x1={124 + i * 9} y1={46 - i * 4} x2={130 + i * 9} y2={54 - i * 4} stroke="#fde047" strokeWidth="1.6" strokeLinecap="round" style={{ animation: `svp-ray 1.4s ease-in-out ${i * 0.2}s infinite` }} />
      ))}
      <text x="70" y="52" textAnchor="middle" fontSize="8" fill="#fcd34d" fontFamily={MONO}>R</text>
      <text x="96" y="112" textAnchor="middle" fontSize="9" fill="#7dd3fc" fontFamily={MONO}>current → light</text>
    </svg>
  );
}

/* ── Transistor: NPN with terminals labeled ──────────────────────────── */
function TransistorIllustration() {
  return (
    <svg viewBox="0 0 200 120" className="h-28 w-auto sm:h-32" role="img" aria-label="NPN transistor with base collector emitter">
      <style>{KEYFRAMES}</style>
      <circle cx="100" cy="60" r="34" fill="#0f1d24" stroke="#38bdf8" strokeWidth="1.6" />
      <line x1="52" y1="60" x2="86" y2="60" stroke="#38bdf8" strokeWidth="1.8" />
      <line x1="86" y1="40" x2="86" y2="80" stroke="#38bdf8" strokeWidth="2" />
      <line x1="86" y1="52" x2="116" y2="34" stroke="#7dd3fc" strokeWidth="1.8" />
      <line x1="86" y1="68" x2="116" y2="86" stroke="#7dd3fc" strokeWidth="1.8" />
      <path d="M116 86 l-8 -2 l4 -6 Z" fill="#7dd3fc" />
      <line x1="116" y1="34" x2="116" y2="18" stroke="#7dd3fc" strokeWidth="1.8" />
      <line x1="116" y1="86" x2="116" y2="102" stroke="#7dd3fc" strokeWidth="1.8" />
      <text x="44" y="52" textAnchor="end" fontSize="9" fill="#fcd34d" fontFamily={MONO} fontWeight="bold">B</text>
      <text x="122" y="16" fontSize="9" fill="#fcd34d" fontFamily={MONO} fontWeight="bold">C</text>
      <text x="122" y="112" fontSize="9" fill="#fcd34d" fontFamily={MONO} fontWeight="bold">E</text>
      <circle cx="69" cy="60" r="3" fill="#2dd4bf" style={{ animation: 'svp-pulse 1.6s ease-in-out infinite', transformOrigin: '69px 60px' }} />
      <text x="100" y="114" textAnchor="middle" fontSize="8" fill="#64748b" fontFamily={MONO}>small base current → large collector current</text>
    </svg>
  );
}

/* ── Logic gates with truth tables ───────────────────────────────────── */
type GateSpec = {
  body: React.ReactNode;
  inLabels: string[];
  outY: number;
  truth: [string, string][];
};

function GateIllustration({ spec }: { spec: GateSpec }) {
  return (
    <svg viewBox="0 0 200 120" className="h-28 w-auto sm:h-32" role="img" aria-label="Logic gate with truth table">
      <style>{KEYFRAMES}</style>
      {spec.body}
      {spec.inLabels.map((l, i) => (
        <text key={l} x="40" y={spec.outY + i * 20 - 4} textAnchor="end" fontSize="8" fill="#7dd3fc" fontFamily={MONO}>{l}</text>
      ))}
      {/* truth table */}
      <g transform="translate(136, 30)">
        <rect width="56" height={18 + spec.truth.length * 13} rx="4" fill="#0f1d24" stroke="#38bdf8" strokeWidth="1" opacity="0.92" />
        {spec.truth.map(([inp, out], i) => (
          <g key={i}>
            <text x="8" y={13 + i * 13} fontSize="8" fill="#7dd3fc" fontFamily={MONO}>{inp}</text>
            <text x="42" y={13 + i * 13} fontSize="8" fill={out === '1' ? '#fcd34d' : '#64748b'} fontFamily={MONO} fontWeight="bold">{out}</text>
          </g>
        ))}
      </g>
    </svg>
  );
}

function AndGate() {
  const spec: GateSpec = {
    body: (
      <g>
        <path d="M55 50 L75 50 A18 18 0 0 1 75 86 L55 86 Z" fill="#0f1d24" stroke="#38bdf8" strokeWidth="1.6" />
        <line x1="40" y1="58" x2="55" y2="58" stroke="#38bdf8" strokeWidth="1.5" />
        <line x1="40" y1="78" x2="55" y2="78" stroke="#38bdf8" strokeWidth="1.5" />
        <line x1="93" y1="68" x2="118" y2="68" stroke="#38bdf8" strokeWidth="1.5" />
        <circle cx="121" cy="68" r="3" fill="#fcd34d" style={{ animation: 'svp-pulse 1.8s ease-in-out infinite', transformOrigin: '121px 68px' }} />
        <text x="30" y="72" fontSize="10" fill="#7dd3fc" fontFamily={MONO} fontWeight="bold">AND</text>
      </g>
    ),
    inLabels: ['A', 'B'],
    outY: 62,
    truth: [['00', '0'], ['01', '0'], ['10', '0'], ['11', '1']],
  };
  return <GateIllustration spec={spec} />;
}

function OrGate() {
  const spec: GateSpec = {
    body: (
      <g>
        <path d="M55 48 Q92 68 55 88 Q62 68 55 48 Z M55 48 Q80 68 93 68 Q80 68 55 88" fill="#0f1d24" stroke="#34d399" strokeWidth="1.6" strokeLinejoin="round" />
        <line x1="40" y1="58" x2="58" y2="58" stroke="#34d399" strokeWidth="1.5" />
        <line x1="40" y1="78" x2="58" y2="78" stroke="#34d399" strokeWidth="1.5" />
        <line x1="93" y1="68" x2="118" y2="68" stroke="#34d399" strokeWidth="1.5" />
        <circle cx="121" cy="68" r="3" fill="#fcd34d" style={{ animation: 'svp-pulse 1.8s ease-in-out infinite', transformOrigin: '121px 68px' }} />
        <text x="26" y="72" fontSize="10" fill="#34d399" fontFamily={MONO} fontWeight="bold">OR</text>
      </g>
    ),
    inLabels: ['A', 'B'],
    outY: 62,
    truth: [['00', '0'], ['01', '1'], ['10', '1'], ['11', '1']],
  };
  return <GateIllustration spec={spec} />;
}

function NotGate() {
  const spec: GateSpec = {
    body: (
      <g>
        <path d="M58 48 L58 88 L90 68 Z" fill="#0f1d24" stroke="#f87171" strokeWidth="1.6" />
        <circle cx="94" cy="68" r="4" fill="none" stroke="#f87171" strokeWidth="1.6" />
        <line x1="42" y1="68" x2="58" y2="68" stroke="#f87171" strokeWidth="1.5" />
        <line x1="98" y1="68" x2="118" y2="68" stroke="#f87171" strokeWidth="1.5" />
        <circle cx="121" cy="68" r="3" fill="#fcd34d" style={{ animation: 'svp-pulse 1.8s ease-in-out infinite', transformOrigin: '121px 68px' }} />
        <text x="28" y="72" fontSize="10" fill="#f87171" fontFamily={MONO} fontWeight="bold">NOT</text>
      </g>
    ),
    inLabels: ['A'],
    outY: 72,
    truth: [['0', '1'], ['1', '0']],
  };
  return <GateIllustration spec={spec} />;
}

function XorGate() {
  const spec: GateSpec = {
    body: (
      <g>
        <path d="M50 48 Q87 68 50 88 Q57 68 50 48 Z" fill="none" stroke="#d97706" strokeWidth="1.6" />
        <path d="M58 48 Q95 68 58 88 Q65 68 58 48 Z M58 48 Q83 68 95 68 Q83 68 58 88" fill="#0f1d24" stroke="#d97706" strokeWidth="1.6" strokeLinejoin="round" />
        <line x1="40" y1="58" x2="61" y2="58" stroke="#d97706" strokeWidth="1.5" />
        <line x1="40" y1="78" x2="61" y2="78" stroke="#d97706" strokeWidth="1.5" />
        <line x1="95" y1="68" x2="118" y2="68" stroke="#d97706" strokeWidth="1.5" />
        <circle cx="121" cy="68" r="3" fill="#fcd34d" style={{ animation: 'svp-pulse 1.8s ease-in-out infinite', transformOrigin: '121px 68px' }} />
        <text x="24" y="72" fontSize="10" fill="#d97706" fontFamily={MONO} fontWeight="bold">XOR</text>
      </g>
    ),
    inLabels: ['A', 'B'],
    outY: 62,
    truth: [['00', '0'], ['01', '1'], ['10', '1'], ['11', '0']],
  };
  return <GateIllustration spec={spec} />;
}

/* ── D flip-flop: block + clock edge ─────────────────────────────────── */
function FlipflopIllustration() {
  return (
    <svg viewBox="0 0 200 120" className="h-28 w-auto sm:h-32" role="img" aria-label="D flip-flop block with clock input">
      <style>{KEYFRAMES}</style>
      <rect x="70" y="30" width="60" height="60" rx="6" fill="#0f1d24" stroke="#a78bfa" strokeWidth="1.6" />
      <text x="100" y="65" textAnchor="middle" fontSize="12" fill="#c4b5fd" fontFamily={MONO} fontWeight="bold">D&nbsp;&nbsp;Q</text>
      <text x="100" y="80" textAnchor="middle" fontSize="8" fill="#64748b" fontFamily={MONO}>74HC74</text>
      <line x1="46" y1="48" x2="70" y2="48" stroke="#a78bfa" strokeWidth="1.5" />
      <line x1="46" y1="76" x2="62" y2="76" stroke="#a78bfa" strokeWidth="1.5" />
      <path d="M62 71 L62 81 L70 76 Z" fill="none" stroke="#a78bfa" strokeWidth="1.3" />
      <line x1="130" y1="48" x2="154" y2="48" stroke="#a78bfa" strokeWidth="1.5" />
      <text x="40" y="52" textAnchor="end" fontSize="8" fill="#c4b5fd" fontFamily={MONO}>D</text>
      <text x="40" y="80" textAnchor="end" fontSize="8" fill="#c4b5fd" fontFamily={MONO}>CLK</text>
      <text x="158" y="52" fontSize="8" fill="#c4b5fd" fontFamily={MONO}>Q</text>
      {/* clock waveform under block */}
      <path d="M40 108 L56 108 L56 98 L72 98 L72 108 L88 108 L88 98 L104 98 L104 108 L120 108" fill="none" stroke="#5eead4" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="72" cy="98" r="3" fill="#14b8a6" style={{ animation: 'svp-pulse 1.4s ease-in-out infinite', transformOrigin: '72px 98px' }} />
      <text x="132" y="107" fontSize="8" fill="#64748b" fontFamily={MONO}>Q updates on ↑</text>
    </svg>
  );
}

/* ── Serial link (UART / SPI / I2C) ──────────────────────────────────── */
function SerialIllustration() {
  return (
    <svg viewBox="0 0 200 120" className="h-28 w-auto sm:h-32" role="img" aria-label="Serial data waveform between transmitter and receiver">
      <style>{KEYFRAMES}</style>
      <rect x="18" y="44" width="40" height="28" rx="5" fill="#0f1d24" stroke="#38bdf8" strokeWidth="1.4" />
      <text x="38" y="62" textAnchor="middle" fontSize="9" fill="#7dd3fc" fontFamily={MONO}>TX</text>
      <rect x="142" y="44" width="40" height="28" rx="5" fill="#0f1d24" stroke="#34d399" strokeWidth="1.4" />
      <text x="162" y="62" textAnchor="middle" fontSize="9" fill="#6ee7b7" fontFamily={MONO}>RX</text>
      <line x1="58" y1="58" x2="142" y2="58" stroke="#2dd4bf" strokeWidth="1.6" />
      {/* data waveform */}
      <path d="M58 96 L66 96 L66 86 L84 86 L84 96 L100 96 L100 86 L114 86 L114 96 L130 96 L130 86 L142 86" fill="none" stroke="#fbbf24" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="66" cy="86" r="3" fill="#fbbf24" style={{ animation: 'svp-pulse 1.5s ease-in-out infinite', transformOrigin: '66px 86px' }} />
      <text x="52" y="106" textAnchor="end" fontSize="7" fill="#64748b" fontFamily={MONO}>start</text>
      <text x="100" y="112" textAnchor="middle" fontSize="8" fill="#7dd3fc" fontFamily={MONO}>data bits · baud rate</text>
      <text x="100" y="30" textAnchor="middle" fontSize="8" fill="#64748b" fontFamily={MONO}>TX ↔ RX, one bit at a time</text>
    </svg>
  );
}

/* ── Binary / hex nibble view ────────────────────────────────────────── */
function BinaryIllustration() {
  const bits = ['1', '1', '1', '1', '0', '0', '0', '0'];
  return (
    <svg viewBox="0 0 200 120" className="h-28 w-auto sm:h-32" role="img" aria-label="Byte split into nibbles with hex values">
      <style>{KEYFRAMES}</style>
      {bits.map((b, i) => (
        <g key={i} transform={`translate(${28 + i * 18}, 40)`}>
          <rect width="15" height="22" rx="3" fill="#0f1d24" stroke={i < 4 ? '#38bdf8' : '#34d399'} strokeWidth="1.3" opacity={b === '1' ? 1 : 0.55} />
          <text x="7.5" y="16" textAnchor="middle" fontSize="10" fill={b === '1' ? '#fcd34d' : '#64748b'} fontFamily={MONO}>{b}</text>
        </g>
      ))}
      <text x="66" y="82" textAnchor="middle" fontSize="10" fill="#7dd3fc" fontFamily={MONO}>0xF = 1111</text>
      <text x="134" y="82" textAnchor="middle" fontSize="10" fill="#6ee7b7" fontFamily={MONO}>0x0 = 0000</text>
      <text x="100" y="104" textAnchor="middle" fontSize="9" fill="#7dd3fc" fontFamily={MONO}>0xFF = 1111 1111</text>
      <text x="100" y="28" textAnchor="middle" fontSize="8" fill="#64748b" fontFamily={MONO}>1 hex digit = 4 bits</text>
    </svg>
  );
}

/* ── Power: source → regulator → load ────────────────────────────────── */
function PowerIllustration() {
  return (
    <svg viewBox="0 0 200 120" className="h-28 w-auto sm:h-32" role="img" aria-label="Power supply with voltage regulator">
      <style>{KEYFRAMES}</style>
      <rect x="16" y="40" width="42" height="40" rx="5" fill="#0f1d24" stroke="#3b82f6" strokeWidth="1.5" />
      <text x="37" y="64" textAnchor="middle" fontSize="9" fill="#93c5fd" fontFamily={MONO}>9V</text>
      <rect x="82" y="34" width="52" height="52" rx="6" fill="#0f1d24" stroke="#06b6d4" strokeWidth="1.6" />
      <text x="108" y="58" textAnchor="middle" fontSize="8" fill="#67e8f9" fontFamily={MONO}>LM7805</text>
      <text x="108" y="72" textAnchor="middle" fontSize="7" fill="#64748b" fontFamily={MONO}>regulator</text>
      <rect x="158" y="40" width="34" height="40" rx="5" fill="#0f1d24" stroke="#a78bfa" strokeWidth="1.5" />
      <text x="175" y="64" textAnchor="middle" fontSize="9" fill="#c4b5fd" fontFamily={MONO}>MCU</text>
      <line x1="58" y1="60" x2="82" y2="60" stroke="#2dd4bf" strokeWidth="2" />
      <line x1="134" y1="60" x2="158" y2="60" stroke="#2dd4bf" strokeWidth="2" />
      <circle cx="70" cy="60" r="3" fill="#2dd4bf" style={{ animation: 'svp-pulse 1.5s ease-in-out infinite', transformOrigin: '70px 60px' }} />
      <text x="108" y="104" textAnchor="middle" fontSize="9" fill="#7dd3fc" fontFamily={MONO}>9 V → 5 V stable</text>
    </svg>
  );
}

/* ── FSM: three states with transitions ──────────────────────────────── */
function FsmIllustration() {
  const states = [
    { x: 44, y: 60, label: 'S0' },
    { x: 100, y: 34, label: 'S1' },
    { x: 156, y: 60, label: 'S2' },
  ];
  return (
    <svg viewBox="0 0 200 120" className="h-28 w-auto sm:h-32" role="img" aria-label="Finite state machine diagram">
      <style>{KEYFRAMES}</style>
      <path d="M54 54 Q76 30 90 40" fill="none" stroke="#5eead4" strokeWidth="1.5" markerEnd="url(#farr)" />
      <path d="M112 44 Q134 42 148 54" fill="none" stroke="#5eead4" strokeWidth="1.5" markerEnd="url(#farr)" />
      <path d="M148 70 Q100 106 52 70" fill="none" stroke="#2dd4bf" strokeWidth="1.5" strokeDasharray="5 4" markerEnd="url(#farr)" style={{ animation: 'svp-flow 2s linear infinite' }} />
      {states.map((s, i) => (
        <g key={s.label}>
          <circle cx={s.x} cy={s.y} r="14" fill="#0f1d24" stroke="#2dd4bf" strokeWidth="1.6" />
          <text x={s.x} y={s.y + 4} textAnchor="middle" fontSize="10" fill="#5eead4" fontFamily={MONO}>{s.label}</text>
          {i === 0 && <circle cx={s.x} cy={s.y} r="18" fill="none" stroke="#fbbf24" strokeWidth="1.2" opacity="0.6" style={{ animation: 'svp-glow 2s ease-in-out infinite', transformOrigin: `${s.x}px ${s.y}px` }} />}
        </g>
      ))}
      <text x="100" y="116" textAnchor="middle" fontSize="8" fill="#64748b" fontFamily={MONO}>state changes on each clock / event</text>
      <defs>
        <marker id="farr" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0 0 L7 3.5 L0 7 Z" fill="#5eead4" />
        </marker>
      </defs>
    </svg>
  );
}

/* ── Memory map / pointer (existing C visual, kept) ──────────────────── */
function EmbeddedCIllustration() {
  return (
    <svg viewBox="0 0 200 120" className="h-28 w-auto sm:h-32" role="img" aria-label="Memory map and pointer diagram">
      <style>{KEYFRAMES}</style>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${20 + i * 38}, 70)`}>
          <rect width="34" height="30" rx="4" fill="#0f1d24" stroke="#2dd4bf" strokeWidth="1.5" opacity={i === 2 ? 1 : 0.5} />
          <text x="17" y="19" textAnchor="middle" fontSize="9" fill="#5eead4" fontFamily={MONO}>
            {`0x${(i * 4).toString(16).toUpperCase().padStart(2, '0')}`}
          </text>
        </g>
      ))}
      <rect x="96" y="70" width="34" height="30" rx="4" fill="#14b8a6" opacity="0.18" style={{ animation: 'svp-glow 2.4s ease-in-out infinite' }} />
      <g transform="translate(78, 18)">
        <rect width="44" height="22" rx="4" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="22" y="15" textAnchor="middle" fontSize="10" fill="#fcd34d" fontFamily={MONO}>ptr</text>
      </g>
      <path d="M100 42 C 100 55, 113 58, 113 68" fill="none" stroke="#fbbf24" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="113" cy="70" r="3.5" fill="#fbbf24" style={{ animation: 'svp-pulse 1.8s ease-in-out infinite', transformOrigin: '113px 70px' }} />
      <text x="113" y="120" textAnchor="middle" fontSize="8" fill="#64748b" fontFamily={MONO}>0xFF</text>
    </svg>
  );
}

/* ── Clock / timing waveform ─────────────────────────────────────────── */
function WaveformIllustration() {
  return (
    <svg viewBox="0 0 200 120" className="h-28 w-auto sm:h-32" role="img" aria-label="Clock and data timing waveform">
      <style>{KEYFRAMES}</style>
      <path d="M30 62 L46 62 L46 46 L62 46 L62 62 L78 62 L78 46 L94 46 L94 62 L110 62 L110 46 L126 46 L126 62 L142 62 L142 46 L158 46 L158 62 L172 62" fill="none" stroke="#5eead4" strokeWidth="1.7" strokeLinejoin="round" />
      <text x="24" y="58" textAnchor="end" fontSize="8" fill="#5eead4" fontFamily={MONO}>clk</text>
      <path d="M30 96 L62 96 L62 84 L94 84 L94 96 L142 96 L142 84 L172 84" fill="none" stroke="#fbbf24" strokeWidth="1.7" strokeLinejoin="round" />
      <text x="24" y="92" textAnchor="end" fontSize="8" fill="#fbbf24" fontFamily={MONO}>data</text>
      <line x1="46" y1="52" x2="46" y2="100" stroke="#f87171" strokeWidth="1" strokeDasharray="3 3" />
      <text x="46" y="112" textAnchor="middle" fontSize="8" fill="#fca5a5" fontFamily={MONO}>sampling edge</text>
      <text x="160" y="40" fontSize="8" fill="#64748b" fontFamily={MONO}>1 period</text>
    </svg>
  );
}

/* ── PCB trace (kept) ────────────────────────────────────────────────── */
function PcbIllustration() {
  return (
    <svg viewBox="0 0 200 120" className="h-28 w-auto sm:h-32" role="img" aria-label="Circuit traces with resistor and capacitor">
      <style>{KEYFRAMES}</style>
      <path d="M24 60 L60 60 L60 40 L120 40 L120 60 L176 60" fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="6 6" style={{ animation: 'svp-trace 1.6s linear infinite' }} />
      <path d="M64 60 l4 -6 l6 12 l6 -12 l6 12 l6 -12 l4 6" fill="none" stroke="#6ee7b7" strokeWidth="1.6" strokeLinejoin="round" />
      <text x="82" y="80" textAnchor="middle" fontSize="8" fill="#a7f3d0" fontFamily={MONO}>R1</text>
      <g transform="translate(128, 50)">
        <line x1="0" y1="0" x2="0" y2="20" stroke="#6ee7b7" strokeWidth="2" />
        <line x1="7" y1="0" x2="7" y2="20" stroke="#6ee7b7" strokeWidth="2" />
      </g>
      <text x="131" y="80" textAnchor="middle" fontSize="8" fill="#a7f3d0" fontFamily={MONO}>C1</text>
      <circle cx="176" cy="60" r="4" fill="#0f1d24" stroke="#34d399" strokeWidth="1.6" />
      <circle cx="176" cy="60" r="7" fill="none" stroke="#34d399" strokeWidth="1" opacity="0.6" style={{ animation: 'svp-pulse 2s ease-out infinite', transformOrigin: '176px 60px' }} />
      <circle cx="24" cy="60" r="3.5" fill="#0f1d24" stroke="#34d399" strokeWidth="1.4" />
      <text x="24" y="82" textAnchor="middle" fontSize="7" fill="#64748b" fontFamily={MONO}>IN</text>
      <text x="176" y="82" textAnchor="middle" fontSize="7" fill="#64748b" fontFamily={MONO}>GND</text>
    </svg>
  );
}

/* ── Generic concept (kept) ──────────────────────────────────────────── */
function ConceptIllustration() {
  const nodes = [
    { x: 40, y: 40 },
    { x: 160, y: 36 },
    { x: 100, y: 96 },
    { x: 100, y: 22 },
  ];
  const center = { x: 100, y: 60 };
  return (
    <svg viewBox="0 0 200 120" className="h-28 w-auto sm:h-32" role="img" aria-label="Connected concept nodes">
      <style>{KEYFRAMES}</style>
      {nodes.map((n, i) => (
        <line key={i} x1={center.x} y1={center.y} x2={n.x} y2={n.y} stroke="#2dd4bf" strokeWidth="1.2" opacity="0.4" />
      ))}
      {nodes.map((n, i) => (
        <circle key={i} cx={n.x} cy={n.y} r="6" fill="#0f1d24" stroke="#5eead4" strokeWidth="1.4" />
      ))}
      <circle cx={center.x} cy={center.y} r="10" fill="#14b8a6" opacity="0.25" style={{ animation: 'svp-glow 2.2s ease-in-out infinite' }} />
      <circle cx={center.x} cy={center.y} r="7" fill="#2dd4bf" style={{ animation: 'svp-pulse 2s ease-in-out infinite', transformOrigin: '100px 60px' }} />
    </svg>
  );
}

/* ── Outro (kept) ────────────────────────────────────────────────────── */
function OutroIllustration() {
  return (
    <svg viewBox="0 0 200 120" className="h-24 w-auto sm:h-28" role="img" aria-label="COREvia brand mark">
      <style>{KEYFRAMES}</style>
      <circle cx="100" cy="60" r="34" fill="none" stroke="#2dd4bf" strokeWidth="1" opacity="0.25" />
      <circle cx="100" cy="60" r="24" fill="none" stroke="#2dd4bf" strokeWidth="1" opacity="0.35" style={{ animation: 'svp-glow 3s ease-in-out infinite' }} />
      <rect x="84" y="44" width="32" height="32" rx="6" fill="#0f1d24" stroke="#2dd4bf" strokeWidth="1.8" />
      <rect x="90" y="50" width="20" height="20" rx="3" fill="#14b8a6" opacity="0.3" style={{ animation: 'svp-glow 2.4s ease-in-out infinite' }} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <line x1={90 + i * 10} y1="44" x2={90 + i * 10} y2="38" stroke="#5eead4" strokeWidth="1.4" />
          <line x1={90 + i * 10} y1="76" x2={90 + i * 10} y2="82" stroke="#5eead4" strokeWidth="1.4" />
        </g>
      ))}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <line x1="84" y1={50 + i * 10} x2="78" y2={50 + i * 10} stroke="#5eead4" strokeWidth="1.4" />
          <line x1="116" y1={50 + i * 10} x2="122" y2={50 + i * 10} stroke="#5eead4" strokeWidth="1.4" />
        </g>
      ))}
      <g style={{ animation: 'svp-orbit 6s linear infinite', transformOrigin: '100px 60px' }}>
        <circle cx="100" cy="26" r="3" fill="#2dd4bf" />
      </g>
    </svg>
  );
}

/* ── Old generic buckets, kept for compatibility ─────────────────────── */
function VlsiIllustration() {
  return <AndGate />;
}

const MAP: Record<IllustrationKind, () => JSX.Element> = {
  c: EmbeddedCIllustration,
  verilog: VlsiIllustration,
  pcb: PcbIllustration,
  concept: ConceptIllustration,
  outro: OutroIllustration,
  resistor: ResistorIllustration,
  capacitor: CapacitorIllustration,
  led: LedIllustration,
  transistor: TransistorIllustration,
  gate_and: AndGate,
  gate_or: OrGate,
  gate_not: NotGate,
  gate_xor: XorGate,
  flipflop: FlipflopIllustration,
  serial: SerialIllustration,
  binary: BinaryIllustration,
  power: PowerIllustration,
  fsm: FsmIllustration,
  waveform: WaveformIllustration,
};

export function SlideIllustration({ kind }: { kind: IllustrationKind }) {
  const Cmp = MAP[kind] ?? ConceptIllustration;
  return <Cmp />;
}

/**
 * Picks the most specific, content-accurate diagram for a passage of lesson
 * text. Ordered from most specific to most general so a slide about "LED and
 * resistor" shows the LED circuit, not a generic concept graph.
 */
export function pickIllustration(text: string): IllustrationKind {
  const t = text;
  if (/\bLED\b/.test(t)) return 'led';
  if (/\btransistor\b|\bMOSFET\b|\bNMOS\b|\bPMOS\b|\bCMOS\b/i.test(t)) return 'transistor';
  if (/\bresistor(s)?\b/i.test(t)) return 'resistor';
  if (/\bcapacitor(s)?\b|\bdecoupling\b|\bbypass\b/i.test(t)) return 'capacitor';
  if (/\bregulator\b|\bLDO\b|\bbuck\b|\bboost\b|\b9\s*V\b|\b5\s*V\b|\b3\.3\s*V\b|\bVDD\b|\bVCC\b|\bpower\s+(supply|budget|section)\b/i.test(t)) return 'power';
  if (/\bAND\s+gate\b|\bNAND\b/i.test(t)) return 'gate_and';
  if (/\bOR\s+gate\b|\bNOR\b/i.test(t)) return 'gate_or';
  if (/\bXOR\b/i.test(t)) return 'gate_xor';
  if (/\bNOT\s+gate\b|\binverter\b/i.test(t)) return 'gate_not';
  if (/\bgate\b|\btruth\s+table\b/i.test(t)) return 'gate_and';
  if (/\bflip-?flop\b|\blatch\b/i.test(t)) return 'flipflop';
  if (/\bFSM\b|\bstate\s+machine\b|\bstate\s+diagram\b/i.test(t)) return 'fsm';
  if (/\bUART\b|\bSPI\b|\bI2C\b|\bI²C\b|\bbaud\b|\bserial\b|\bTX\b|\bRX\b/i.test(t)) return 'serial';
  if (/\bsetup\s+time\b|\bhold\s+time\b|\bclock\b|\bwaveform\b|\bfrequency\b|\bduty\s+cycle\b|\btiming\b/i.test(t)) return 'waveform';
  if (/\bbinary\b|\bhex(adecimal)?\b|\bnibble\b|\b0x[0-9A-Fa-f]|\bmask\b|\bbit\s*field\b/i.test(t)) return 'binary';
  if (/\bpointer\b|\bmemory\b|\baddress\b|\bvolatile\b|\bFlash\b|\bRAM\b|\bstack\b|\bheap\b|\bregister\b/i.test(t)) return 'c';
  if (/\bPCB\b|\btrace\b|\bvia\b|\bsolder\b|\bGerber\b|\bfootprint\b|\bnetlist\b|\bground\s+plane\b|\bimpedance\b|\blayout\b/i.test(t)) return 'pcb';
  if (/\b(module|always|posedge|negedge|assign|wire|reg|testbench|synthesis)\b/i.test(t)) return 'verilog';
  if (/\b(printf|scanf|variable|function|array|loop|compiler|syntax|operator)\b/i.test(t)) return 'concept';
  return 'concept';
}

export type { IllustrationKind };
