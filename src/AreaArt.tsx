import type { Area } from "./lib/copy";

const INK = "#1e191b";

/** Um desenho por área, no lugar da imagem que o fluxo original pedia ao banco. */
export function AreaArt({ area }: { area: Area }) {
  return (
    <svg className="area-art" viewBox="0 0 200 96" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g stroke={INK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        {area === "astronomy" && (
          <>
            <rect x="-4" y="-4" width="208" height="104" fill="#3a2bb8" stroke="none" />
            <g className="spin" style={{ transformOrigin: "100px 48px" }}>
              <path d="M100 48c10-22 44-24 58-4M100 48c-10 22-44 24-58 4" fill="none" stroke="#ff9f43" strokeWidth="13" />
              <path d="M100 48c22 8 26 30 8 40M100 48C78 40 74 18 92 8" fill="none" stroke="#ff4f9a" strokeWidth="11" />
            </g>
            <circle cx="100" cy="48" r="13" fill="#fff761" />
            <path d="M22 18v.1M178 76v.1M30 74v.1M168 16v.1M58 12v.1M146 86v.1" stroke="#fff" strokeWidth="6" />
          </>
        )}
        {area === "physics" && (
          <>
            <rect x="-4" y="-4" width="208" height="104" fill="#00b4eb" stroke="none" />
            <g fill="none" strokeWidth="6">
              <ellipse cx="100" cy="48" rx="66" ry="20" />
              <ellipse cx="100" cy="48" rx="66" ry="20" transform="rotate(38 100 48)" />
              <ellipse cx="100" cy="48" rx="66" ry="20" transform="rotate(-38 100 48)" />
            </g>
            <circle cx="100" cy="48" r="14" fill="#ff8c00" />
            <circle cx="40" cy="40" r="8" fill="#fff761" />
            <circle cx="152" cy="88" r="8" fill="#fff761" />
          </>
        )}
        {area === "chemistry" && (
          <>
            <rect x="-4" y="-4" width="208" height="104" fill="#22c07a" stroke="none" />
            <path d="M88 10h24M92 10v26L64 84q-3 8 6 8h60q9 0 6-8L108 36V10" fill="#fff1d6" />
            <path d="M80 60h40l12 22q2 6-4 6H72q-6 0-4-6z" fill="#ff4f9a" />
            <circle cx="92" cy="74" r="4" fill="#fff" />
            <circle cx="108" cy="68" r="5" fill="#fff" />
            <circle cx="146" cy="30" r="9" fill="#fff761" />
            <circle cx="50" cy="38" r="7" fill="#fff761" />
          </>
        )}
        {area === "biology" && (
          <>
            <rect x="-4" y="-4" width="208" height="104" fill="#ffd84a" stroke="none" />
            <path d="M44 88q-6-26 18-26M156 88q6-26-18-26" fill="none" strokeWidth="14" />
            <path d="M44 88q-6-26 18-26M156 88q6-26-18-26" fill="none" stroke="#2bb673" strokeWidth="7" />
            <path d="M52 78c0-34 20-46 48-46s48 12 48 46-96 34-96 0z" fill="#2bb673" />
            <circle cx="74" cy="30" r="15" fill="#fff" />
            <circle cx="126" cy="30" r="15" fill="#fff" />
            <path d="M76 31v.1M124 31v.1" strokeWidth="12" />
            <path d="M74 64q26 18 52 0" fill="none" strokeWidth="5" />
          </>
        )}
        {area === "math" && (
          <>
            <rect x="-4" y="-4" width="208" height="104" fill="#9460fb" stroke="none" />
            <path d="M30 22q70 34 140 0v52q-70-34-140 0z" fill="#fff1d6" />
            <path d="M58 32v32M86 38v20M114 38v20M142 32v32M30 48h140" fill="none" strokeWidth="3.5" />
            <circle cx="100" cy="48" r="8" fill="#ff8c00" />
          </>
        )}
      </g>
    </svg>
  );
}
