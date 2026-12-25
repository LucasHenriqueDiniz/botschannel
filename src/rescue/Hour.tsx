/** O céu em cada horário da lista. Às 2h15 a lua, quase nova, ainda não tinha nascido. */
type Sky = { top: string; low: string; sun?: [number, number, string]; moon?: boolean; night?: boolean; water: string; roof: string; crew: string };
const SKIES: Sky[] = [
  { top: "#0a1622", low: "#1f3a4e", night: true, water: "#1c3745", roof: "#070f17", crew: "#64819b" },
  { top: "#14243f", low: "#5a5f80", moon: true, night: true, water: "#33485e", roof: "#101a2b", crew: "#0e1626" },
  { top: "#4b4a6c", low: "#ef8a5b", sun: [84, 100, "#ffc27d"], water: "#8a6a68", roof: "#33283a", crew: "#26232f" },
  { top: "#7fb0c0", low: "#dfe8dc", sun: [96, 40, "#fff6d8"], water: "#7f9a92", roof: "#6d4a45", crew: "#26323c" },
  { top: "#173042", low: "#8d7484", night: true, water: "#3f5563", roof: "#0f1d29", crew: "#0f1d29" }
];

export function Hour({ at }: { at: number }) {
  const s = SKIES[at];
  const lamp = s.night || at === 2;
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
        {s.night && <path d="M66 34h.1M112 58h.1M150 24h.1M88 76h.1M252 26h.1M186 56h.1M262 70h.1M30 50h.1" stroke="#f3ead0" strokeWidth="4" strokeLinecap="round" opacity="0.8" />}
        {s.moon && <path d="M212 28A16 16 0 1 1 212 58 15 15 0 0 0 212 28z" fill="#f3ead0" />}
        {s.sun && <circle cx={s.sun[0]} cy={s.sun[1]} r="40" fill={s.sun[2]} opacity="0.18" />}
        {s.sun && <circle cx={s.sun[0]} cy={s.sun[1]} r="22" fill={s.sun[2]} />}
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
        {lamp && <path d="M184 128l-86-22v40z" fill="#ffe9b0" opacity="0.45" />}
        <path d="M176 134h66q-6 18-16 18h-38q-9-2-12-18z" fill="#c4573f" />
        <path d="M176 134h66l-2 6h-62z" fill="#f1e7d6" />
        <g fill={s.crew}>
          <path d="M194 134v-12q0-7 7-7t7 7v12zM216 134v-12q0-7 7-7t7 7v12z" />
          <circle cx="201" cy="108" r="6" />
          <circle cx="223" cy="108" r="6" />
        </g>
        {lamp && <circle cx="184" cy="128" r="4" fill="#fff3cd" />}
      </svg>
    </div>
  );
}
