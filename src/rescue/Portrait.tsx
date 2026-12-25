/** Rostos desenhados, de pessoas que não existem. */
export type Cut = "short" | "bun" | "long" | "curly" | "cap" | "bob" | "bald" | "locs";
export type Face = { skin: string; hair: string; cut: Cut; wear: string; back: string; glasses?: boolean; beard?: boolean; old?: boolean };

const CURLS: [number, number, number][] = [[62, 82, 17], [58, 106, 14], [72, 60, 18], [92, 48, 19], [114, 50, 19], [132, 64, 18], [140, 84, 17], [142, 106, 14]];
const LOCS = [54, 62, 71, 129, 138, 146];

/** O cabelo que fica atrás da cabeça. */
const Behind = ({ cut, hair }: Face) => {
  if (cut === "bun") return <circle cx="100" cy="40" r="18" fill={hair} />;
  if (cut === "long") return <path d="M55 104Q46 44 100 44t45 60l8 66q-24 12-53 11-29 1-53-11z" fill={hair} />;
  if (cut === "bob") return <path d="M57 98Q50 45 100 45t43 53l4 36q-10 9-19-2H72q-9 11-19 2z" fill={hair} />;
  if (cut === "curly") return <g fill={hair}>{CURLS.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>;
  if (cut === "locs") return <g stroke={hair} strokeWidth="11" strokeLinecap="round">{LOCS.map((x, i) => <path key={x} d={`M${100 + (x - 100) * 0.7} 62L${x} ${136 + (i % 2) * 14}`} />)}</g>;
  return null;
};
const Front = ({ cut, hair, wear }: Face) => {
  if (cut === "bun") return <path d="M61 98Q56 51 100 51t39 47q-5-24-39-32-34 8-39 32z" fill={hair} />;
  if (cut === "long") return <path d="M61 98Q58 52 100 51t39 47q-9-20-34-34-17 24-44 34z" fill={hair} />;
  if (cut === "bob") return <path d="M61 94Q60 53 100 52t39 42q-16-20-41-20-23 1-37 20z" fill={hair} />;
  if (cut === "curly") return <path d="M64 86q2-28 36-30 34 2 36 30-14-16-36-16T64 86z" fill={hair} />;
  if (cut === "bald") return <path d="M61 104q-6-20 3-30 3 14 0 30zM139 104q6-20-3-30-3 14 0 30z" fill={hair} />;
  if (cut === "cap")
    return (
      <>
        <path d="M61 102V84h6v18zM139 102V84h-6v18z" fill={hair} />
        <path d="M59 84Q58 46 100 46t41 38q-41-12-82 0z" fill={wear} />
        <path d="M56 86q44-16 88 0 7 6-2 8-42-14-84 0-9-2-2-8z" fill="#2b3b38" />
      </>
    );
  return <path d="M61 96Q55 47 100 46t39 50q-5-24-20-28-24 8-46 0-10 8-12 28z" fill={hair} />;
};

export function Portrait(face: Face) {
  const { skin, hair, wear, back, glasses, beard, old } = face;
  return (
    <svg className="portrait" viewBox="0 0 200 200" aria-hidden="true">
      <path d="M0 0h200v200H0z" fill={back} />
      <circle cx="100" cy="112" r="84" fill="#fff" opacity="0.28" />
      <Behind {...face} />
      <path d="M12 204q3-42 58-48l30-6 30 6q55 6 58 48z" fill={wear} />
      <path d="M83 128h34v24q-17 20-34 0z" fill={skin} />
      <path d="M83 134q17 18 34 0v8q-17 16-34 0z" fill="#000" opacity="0.13" />
      <circle cx="62" cy="102" r="8" fill={skin} />
      <circle cx="138" cy="102" r="8" fill={skin} />
      <path d="M61 92Q61 53 100 53t39 39q0 52-39 54-39-2-39-54z" fill={skin} />
      {beard && <path d="M61 104q0 46 39 48 39-2 39-48-5 20-19 19-20-6-40 0-14 1-19-19z" fill={hair} />}
      <g fill="none" stroke="#2a1d1a" strokeWidth="3" strokeLinecap="round">
        <path d="M78 90q7-4 14 0M108 90q7-4 14 0" stroke={face.cut === "bald" || old ? "#6b625c" : "#2a1d1a"} />
        <path d="M100 100q-5 12 1 13" opacity="0.4" />
        <path d="M90 127q10 6 20 0" stroke={beard ? "#f3d9c8" : "#2a1d1a"} opacity={beard ? 0.9 : 0.75} />
        {old && <path d="M78 113q4 3 9 2M122 113q-4 3-9 2M80 120q-2 5 0 9M120 120q2 5 0 9M88 72h24" opacity="0.22" strokeWidth="2.4" />}
      </g>
      <circle cx="85" cy="101" r="3.9" fill="#2a1d1a" />
      <circle cx="115" cy="101" r="3.9" fill="#2a1d1a" />
      {glasses && <path d="M72 101a13 13 0 1 0 26 0 13 13 0 1 0-26 0zM102 101a13 13 0 1 0 26 0 13 13 0 1 0-26 0zM98 100h4M72 99l-9-2M128 99l9-2" fill="none" stroke="#3a4a50" strokeWidth="3" />}
      <Front {...face} />
    </svg>
  );
}
