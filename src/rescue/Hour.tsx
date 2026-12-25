/** O céu em cada horário da lista: cores, posição do sol ou da lua e cor da água. */
type Sky = { top: string; low: string; orb: string; x: number; y: number; moon?: boolean; water: string; roof: string; lamp?: boolean };
const SKIES: Sky[] = [
  { top: "#0d1c2b", low: "#28465c", orb: "#f3ead0", x: 226, y: 42, moon: true, water: "#1f3c4b", roof: "#0a151f", lamp: true },
  { top: "#35566b", low: "#f0a873", orb: "#ffd9a0", x: 84, y: 98, water: "#6f7f80", roof: "#2b2a35", lamp: true },
  { top: "#4b4a6c", low: "#ef8a5b", orb: "#ffc27d", x: 220, y: 92, water: "#8a6a68", roof: "#33283a", lamp: true },
  { top: "#7fb0c0", low: "#dfe8dc", orb: "#fff6d8", x: 168, y: 40, water: "#7f9a92", roof: "#6d4a45" },
  { top: "#42647a", low: "#f4c08c", orb: "#ffe3b0", x: 98, y: 92, water: "#7c8a86", roof: "#38323f", lamp: true }
];

export function Hour({ at }: { at: number }) {
  const s = SKIES[at];
  const frame = { viewBox: "0 0 300 180", preserveAspectRatio: "xMidYMid slice" };
  return (
    <div className="hour" aria-hidden="true">
      <svg {...frame}>
        <defs>
          <linearGradient id={`sky-${at}`} x2="0" y2="1">
            <stop stopColor={s.top} />
            <stop offset="0.75" stopColor={s.low} />
          </linearGradient>
        </defs>
        <path d="M0 0h300v180H0z" fill={`url(#sky-${at})`} />
        {s.moon && <path d="M60 34h.1M112 62h.1M150 24h.1M34 78h.1M270 82h.1" stroke="#f3ead0" strokeWidth="4" strokeLinecap="round" opacity="0.8" />}
        <circle cx={s.x} cy={s.y} r="40" fill={s.orb} opacity="0.18" />
        <circle cx={s.x} cy={s.y} r={s.moon ? 17 : 22} fill={s.orb} />
        {s.moon && <circle cx={s.x + 8} cy={s.y - 5} r="15" fill="#152a3a" />}
        <g fill={s.roof}>
          <path d="M-6 134l28-38h62l28 38v40H-6zM196 140l22-30h70l26 30v34H196z" />
          <path d="M148 134V96h8v38z" />
          <circle cx="140" cy="92" r="17" />
          <circle cx="162" cy="86" r="19" />
          <circle cx="152" cy="74" r="15" />
        </g>
        <path d="M0 130q38-7 75 0t75 0 75 0 75 0v50H0z" fill={s.water} />
        <path d="M0 156q38-6 75 0t75 0 75 0 75 0v24H0z" fill="#12323b" opacity="0.55" />
      </svg>
      {/* O barco é outra camada, para balançar sem redesenhar o céu. */}
      <svg {...frame} className="hour-boat">
        {s.lamp && <path d="M184 128l-86-22v40z" fill="#ffe9b0" opacity="0.45" />}
        <path d="M176 134h66q-6 18-16 18h-38q-9-2-12-18z" fill="#c4573f" />
        <path d="M176 134h66l-2 6h-62z" fill="#f1e7d6" />
        <g fill={at === 0 ? "#40576a" : "#26323c"}>
          <path d="M194 134v-12q0-7 7-7t7 7v12zM216 134v-12q0-7 7-7t7 7v12z" />
          <circle cx="201" cy="108" r="6" />
          <circle cx="223" cy="108" r="6" />
        </g>
        {s.lamp && <circle cx="184" cy="128" r="4" fill="#fff3cd" />}
      </svg>
    </div>
  );
}
