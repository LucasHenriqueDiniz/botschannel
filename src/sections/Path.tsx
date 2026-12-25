import { useEffect, useRef } from "react";
import type { Copy } from "../lib/copy";
import { ease, isCalm, loopWhileVisible } from "../lib/env";
import type { P } from "../lib/flow";
import { CHANNELS } from "../lib/flow";

type Scene = {
  W: number;
  H: number;
  apps: P[];
  hook: P;
  pods: P[];
  db: P;
  toHook: (i: number) => P[];
  toPod: (j: number) => P[];
  toDb: (j: number) => P[];
  back: (i: number) => P[];
  tubes: P[][];
};

const WIDE_PODS: P[] = [[540, 92], [712, 92], [884, 92], [540, 360], [712, 360], [884, 360]];
const wideScene: Scene = {
  W: 1360,
  H: 500,
  apps: [[84, 96], [84, 226], [84, 356]],
  hook: [326, 226],
  pods: WIDE_PODS,
  db: [1172, 226],
  toHook: (i) => [[84, [96, 226, 356][i]], [200, [96, 226, 356][i]], [200, 226], [326, 226]],
  toPod: (j) => [[326, 226], [WIDE_PODS[j][0], 226], WIDE_PODS[j]],
  toDb: (j) => [WIDE_PODS[j], [WIDE_PODS[j][0], 226], [1172, 226]],
  back: (i) => [[1172, 226], [1172, 474], [28, 474], [28, [96, 226, 356][i]], [84, [96, 226, 356][i]]],
  tubes: [
    [[1172, 226], [1172, 474], [28, 474], [28, 96], [84, 96]],
    [[28, 226], [84, 226]],
    [[28, 356], [84, 356]],
    [[84, 96], [200, 96], [200, 226]],
    [[84, 356], [200, 356], [200, 226]],
    ...[0, 1, 2].map((j): P[] => [WIDE_PODS[j], WIDE_PODS[j + 3]]),
    [[84, 226], [1172, 226]]
  ]
};

const TALL_PODS: P[] = [[92, 300], [298, 300], [92, 420], [298, 420], [92, 540], [298, 540]];
const TALL_X = [86, 195, 304];
const tallScene: Scene = {
  W: 390,
  H: 832,
  apps: TALL_X.map((x): P => [x, 62]),
  hook: [195, 190],
  pods: TALL_PODS,
  db: [195, 716],
  toHook: (i) => [[TALL_X[i], 62], [TALL_X[i], 128], [195, 128], [195, 190]],
  toPod: (j) => [[195, 190], [195, TALL_PODS[j][1]], TALL_PODS[j]],
  toDb: (j) => [TALL_PODS[j], [195, TALL_PODS[j][1]], [195, 716]],
  back: (i) => [[195, 716], [18, 716], [18, 14], [TALL_X[i], 14], [TALL_X[i], 62]],
  tubes: [
    [[195, 716], [18, 716], [18, 14], [304, 14], [304, 62]],
    [[86, 14], [86, 62]],
    [[195, 14], [195, 62]],
    [[86, 62], [86, 128], [304, 128], [304, 62]],
    ...[0, 2, 4].map((j): P[] => [TALL_PODS[j], TALL_PODS[j + 1]]),
    [[195, 62], [195, 716]]
  ]
};

/** Traço reto com cantos redondos. */
const pipe = (pts: P[], r = 26): string => {
  let d = `M${pts[0].join(" ")}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
    const cut = (from: P): P => {
      const len = Math.hypot(from[0] - b[0], from[1] - b[1]) || 1;
      const k = Math.min(r, len / 2) / len;
      return [b[0] + (from[0] - b[0]) * k, b[1] + (from[1] - b[1]) * k];
    };
    d += `L${cut(a).join(" ")}Q${b.join(" ")} ${cut(c).join(" ")}`;
  }
  return `${d}L${pts[pts.length - 1].join(" ")}`;
};

const pointOn = (pts: P[], t: number): P => {
  const size = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let left = t * size.reduce((a, b) => a + b, 0);
  let i = 0;
  while (i < size.length - 1 && left > size[i]) left -= size[i++];
  const k = size[i] ? Math.min(1, left / size[i]) : 1;
  return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
};

type Packet = { app: number; pod: number; leg: 0 | 1 | 2 | 3; t: number; hold: number };
const SPEED = 0.62; // unidades por milissegundo
const MAX = 12;

export function Path({ c, wide }: { c: Copy; wide: boolean }) {
  const s = wide ? wideScene : tallScene;
  const root = useRef<HTMLElement>(null);
  const send = useRef<() => void>(() => {});

  useEffect(() => {
    const el = root.current!;
    const calm = isCalm();
    const all = (sel: string) => [...el.querySelectorAll<SVGGElement>(sel)];
    const pods = all("[data-pod]");
    const apps = all("[data-app]");
    const hook = all("[data-hook]")[0];
    const drawers = all("[data-drawer]");
    const dots = all("[data-packet]");
    const steps = [...el.querySelectorAll<HTMLElement>("[data-step]")];
    const packets: (Packet | null)[] = dots.map(() => null);
    const awake = pods.map(() => 0);
    let turn = 0;
    let quiet = 0;

    const legs = (p: Packet) => [s.toHook(p.app), s.toPod(p.pod), s.toDb(p.pod), s.back(p.app)][p.leg];
    const hit = (g: Element | undefined, ms = 520) => {
      if (!g || calm) return;
      g.classList.add("hit");
      window.setTimeout(() => g.classList.remove("hit"), ms);
    };
    const mark = (i: number) => steps.forEach((x, n) => x.classList.toggle("on", n === i));

    const start = () => {
      const slot = packets.indexOf(null);
      if (slot < 0) return;
      // Acorda primeiro quem está dormindo; com todos acordados, divide o trabalho.
      const pod = awake.map((n, i) => [n, (i + 6 - (turn % 6)) % 6, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0][2];
      awake[pod]++;
      packets[slot] = { app: turn % 3, pod, leg: 0, t: 0, hold: 0 };
      const dot = dots[slot];
      dot.style.setProperty("--c", CHANNELS[turn % 3].color);
      dot.style.visibility = "visible";
      hit(apps[turn % 3]);
      mark(0);
      turn++;
      quiet = 0;
      if (calm) {
        // Sem movimento: mostra o resultado parado, um robô acordado e a gaveta aberta.
        pods.forEach((g, i) => g.classList.toggle("awake", i === pod));
        drawers.forEach((g, i) => g.classList.toggle("open", i === pod % 3));
        steps.forEach((x) => x.classList.add("on"));
        awake.fill(0);
        dot.setAttribute("transform", `translate(${s.pods[pod][0]} ${s.pods[pod][1] - 58})`);
        dots.forEach((d) => (d.style.visibility = d === dot ? "visible" : "hidden"));
        packets[slot] = null;
      }
    };
    send.current = start;
    if (calm) {
      start();
      return;
    }

    return loopWhileVisible(el.querySelector(".scene")!, (_, dt) => {
      quiet += dt;
      if (quiet > 3600 || (turn === 0 && quiet > 500)) start();
      packets.forEach((p, i) => {
        if (!p) return;
        if (p.hold > 0) {
          p.hold -= dt;
          return;
        }
        const pts = legs(p);
        const size = pts.slice(1).reduce((n, q, k) => n + Math.hypot(q[0] - pts[k][0], q[1] - pts[k][1]), 0);
        p.t = Math.min(1, p.t + (dt * SPEED * (p.leg === 3 ? 1.5 : 1)) / size);
        const [x, y] = pointOn(pts, ease(p.t));
        dots[i].setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
        if (p.t < 1) return;
        p.t = 0;
        if (p.leg === 0) hit(hook);
        if (p.leg === 1) {
          pods[p.pod].classList.add("awake");
          mark(1);
          p.hold = 620;
        }
        if (p.leg === 2) {
          const d = drawers[p.pod % 3];
          d.classList.add("open");
          window.setTimeout(() => d.classList.remove("open"), 700);
          mark(2);
          p.hold = 480;
          const pod = p.pod;
          window.setTimeout(() => {
            if (--awake[pod] <= 0) pods[pod].classList.remove("awake");
          }, 900);
        }
        if (p.leg === 3) {
          hit(apps[p.app]);
          mark(3);
          dots[i].style.visibility = "hidden";
          packets[i] = null;
          return;
        }
        p.leg++;
      });
    });
  }, [s]);

  return (
    <section className="path" id="caminho" ref={root} aria-labelledby="path-title">
      <div className="wrap path-top">
        <div>
          <h2 id="path-title">{c.path.title}</h2>
          <p>{c.path.lead}</p>
        </div>
        <button type="button" className="big-button" onClick={() => send.current()}>
          <svg viewBox="-22 -20 44 44" width="34" height="34" aria-hidden="true">
            <Bubble color="#1e191b" ink="#1e191b" dots="#ffa500" />
          </svg>
          {c.path.button}
        </button>
      </div>
      <svg className="scene" viewBox={`0 0 ${s.W} ${s.H}`} aria-hidden="true">
        {s.tubes.map((t, i) => (
          <path key={`o${i}`} d={pipe(t)} fill="none" stroke="#02080c" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" />
        ))}
        {s.tubes.map((t, i) => (
          <path key={`i${i}`} d={pipe(t)} fill="none" stroke="#4a5c6a" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
        ))}
        {Array.from({ length: MAX }, (_, i) => (
          <g key={i} data-packet={i} style={{ visibility: "hidden" }}>
            <Bubble color="var(--c)" ink="#02080c" dots="#fff" />
          </g>
        ))}
        {s.apps.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <g data-app={i} className="pop">
              <rect x="-33" y="-45" width="66" height="90" rx="17" fill={CHANNELS[i].color} stroke="#02080c" strokeWidth="6" />
              <rect x="-23" y="-33" width="46" height="62" rx="9" fill="#fff1d6" />
              <path d="M-14-20H6M-14-6H0M14 10H-4" stroke={CHANNELS[i].color} strokeWidth="8" strokeLinecap="round" />
            </g>
          </g>
        ))}
        <g transform={`translate(${s.hook[0]} ${s.hook[1]})`}>
          <g data-hook="" className="pop hook">
            <rect x="-66" y={wide ? -72 : -44} width="132" height={wide ? 144 : 88} rx="26" fill="#ffa500" stroke="#02080c" strokeWidth="6" />
            <rect x="-42" y={wide ? 6 : 2} width="84" height="26" rx="13" fill="#02080c" />
            <rect className="flap" x="-42" y={wide ? 6 : 2} width="84" height="15" rx="7" fill="#fff761" stroke="#02080c" strokeWidth="4" />
            <text y={wide ? -14 : -13} textAnchor="middle" fontSize="23" fontWeight="800" fill="#1e191b">
              webhook
            </text>
          </g>
        </g>
        {s.pods.map(([x, y], j) => (
          <g key={j} transform={`translate(${x} ${y}) scale(${wide ? 1 : 0.8})`}>
            <Pod j={j} />
          </g>
        ))}
        <g transform={`translate(${s.db[0]} ${s.db[1]})`}>
          <Cabinet c={c} />
        </g>
      </svg>
      <ol className="wrap steps">
        {c.path.steps.map(([title, text], i) => (
          <li key={i} data-step={i}>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

const Bubble = ({ color, ink, dots }: { color: string; ink: string; dots: string }) => (
  <>
    <path d="M-12-14h24a7 7 0 0 1 7 7v10a7 7 0 0 1-7 7h-13l-9 8v-8h-2a7 7 0 0 1-7-7V-7a7 7 0 0 1 7-7z" fill={color} stroke={ink} strokeWidth="5" strokeLinejoin="round" />
    <path d="M-9-2v.1M0-2v.1M9-2v.1" stroke={dots} strokeWidth="5" strokeLinecap="round" />
  </>
);

/** Uma função da AWS Lambda: dorme na cápsula e acorda quando chega trabalho. */
function Pod({ j }: { j: number }) {
  return (
    <g data-pod={j} className="pod">
      <rect className="pod-shell" x="-66" y="-72" width="132" height="144" rx="42" stroke="#02080c" strokeWidth="6" />
      <g className="pod-bot" stroke="#02080c" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M0-30v-12" />
        <circle className="pod-bulb" cx="0" cy="-47" r="7" />
        <rect x="-30" y="22" width="60" height="38" rx="15" fill="#ff8c00" />
        <text y="51" textAnchor="middle" fontSize="27" fontWeight="900" fill="#fff" stroke="none">
          λ
        </text>
        <rect x="-41" y="-32" width="82" height="60" rx="25" fill="#fff1d6" />
        <rect x="-30" y="-20" width="60" height="33" rx="16" fill="#02080c" stroke="none" />
        <path className="pod-shut" d="M-19-4q6 5 12 0M7-4q6 5 12 0" fill="none" stroke="#7fe3ff" strokeWidth="4.5" />
        <path className="pod-open" d="M-13-8v8M13-8v8" stroke="#7fe3ff" strokeWidth="9" />
      </g>
      <g className="pod-zz" fill="#9ba8ab" fontWeight="900" aria-hidden="true">
        <text x="40" y="-52" fontSize="24" style={{ animationDelay: `${j * -0.5}s` }}>
          z
        </text>
        <text x="55" y="-72" fontSize="17" style={{ animationDelay: `${j * -0.5 - 0.6}s` }}>
          z
        </text>
      </g>
    </g>
  );
}

function Cabinet({ c }: { c: Copy }) {
  const wideFill = ["#9460fb", "#00b4eb", "#ea7c7c"];
  return (
    <g stroke="#02080c" strokeWidth="6" strokeLinejoin="round">
      <path d="M-70 100v14M70 100v14" strokeWidth="18" strokeLinecap="round" />
      <rect x="-100" y="-104" width="200" height="208" rx="26" fill="#253745" />
      <text y="-74" textAnchor="middle" fontSize="23" fontWeight="800" fill="#fff" stroke="none">
        PostgreSQL
      </text>
      {c.path.drawers.map((d, i) => (
        <g key={i} transform={`translate(0 ${-60 + i * 52})`}>
          <rect x="-84" y="0" width="168" height="44" rx="12" fill="#02080c" />
          <g data-drawer={i} className="drawer">
            <rect x="-84" y="0" width="168" height="44" rx="12" fill={wideFill[i]} />
            <text x="-68" y="29" fontSize="20" fontWeight="800" fill="#1e191b" stroke="none">
              {d}
            </text>
            <path d="M46 22h20" strokeWidth="8" strokeLinecap="round" />
          </g>
        </g>
      ))}
    </g>
  );
}
