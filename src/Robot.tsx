/** O # inclinado da marca, com os traços do arquivo original (bots-channel-logo.svg). */
export function Hash({ color = "#fff" }: { color?: string }) {
  return (
    <g stroke={color} strokeWidth="37" strokeLinecap="round">
      <path d="M113.96 246.93 279.47 190.9M115.33 113.76l56.18 165.37M87.25 170.98l165.36-56.18M196.8 87.6l56.17 165.36" />
    </g>
  );
}

export function Logo({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 366.73 366.73" aria-hidden="true">
      <circle cx="183.36" cy="183.36" r="183.36" fill="#1e191b" />
      <Hash />
    </svg>
  );
}

/** O robô da página. Os olhos seguem o ponteiro pelas variáveis --ex e --ey. */
export function Robot({ asleep = false, wave = false, className = "" }: { asleep?: boolean; wave?: boolean; className?: string }) {
  return (
    <svg className={`robot ${asleep ? "robot--asleep" : ""} ${wave ? "robot--wave" : ""} ${className}`} viewBox="0 0 200 250" aria-hidden="true">
      <g stroke="#1e191b" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
        <path className="robot-arm-l" d="M62 180Q34 184 32 208" fill="none" strokeWidth="24" />
        <path className="robot-arm-l" d="M62 180Q34 184 32 208" fill="none" stroke="#00b4eb" strokeWidth="11" />
        <g className="robot-arm-r">
          <path d="M138 180Q168 182 172 154" fill="none" strokeWidth="24" />
          <path d="M138 180Q168 182 172 154" fill="none" stroke="#00b4eb" strokeWidth="11" />
        </g>
        <path d="M78 232v8M122 232v8" strokeWidth="26" />
        <path d="M78 232v8M122 232v8" stroke="#ea7c7c" strokeWidth="13" />
        <rect x="56" y="152" width="88" height="80" rx="28" fill="#00b4eb" />
        <g transform="translate(72 163) scale(.153)" strokeWidth="37">
          <Hash />
        </g>
        <g className="robot-head">
          <path d="M100 46V26" fill="none" />
          <circle className="robot-bulb" cx="100" cy="17" r="12" fill="#fff761" />
          <rect x="22" y="80" width="26" height="40" rx="13" fill="#ea7c7c" />
          <rect x="152" y="80" width="26" height="40" rx="13" fill="#ea7c7c" />
          <rect x="36" y="44" width="128" height="106" rx="42" fill="#fff1d6" />
          <rect x="53" y="62" width="94" height="56" rx="27" fill="#1e191b" stroke="none" />
          <path d="M88 132q12 9 24 0" fill="none" strokeWidth="5" />
          {asleep ? (
            <path d="M70 92q9 7 18 0M112 92q9 7 18 0" fill="none" stroke="#7fe3ff" strokeWidth="6" />
          ) : (
            <g className="robot-eyes" stroke="none" fill="#7fe3ff">
              <rect className="robot-eye" x="71" y="77" width="17" height="27" rx="8.5" />
              <rect className="robot-eye" x="112" y="77" width="17" height="27" rx="8.5" />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}
