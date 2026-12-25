// O mesmo bairro duas vezes: alagado ao amanhecer, no alto da página, e seco de dia, no fim.
// A água e os barcos são camadas soltas, que o navegador move sem redesenhar a cena.
import { useEffect, useRef } from "react";
import { isCalm, loopWhileVisible } from "../lib/env";
import { Canoe, Dog, Person, RescueBoat } from "./Boat";

type Look = { walls: string[]; roofs: string[]; pane: string; frame: string; pole: string; far: string; near: string; tree: string; tower: string };
const DAWN: Look = { walls: ["#77706f", "#4f6672", "#7f6c62", "#5f5c6c", "#6c7168"], roofs: ["#472c34", "#5a3330", "#38323f"], pane: "#20333d", frame: "#8f8a86", pole: "#1c2a33", far: "#5d6a77", near: "#46565f", tree: "#2b4146", tower: "#56616d" };
const DAY: Look = { walls: ["#ead2ab", "#a9c6c1", "#e2b899", "#d9d4c5", "#c2cfa9"], roofs: ["#a4523d", "#b96a4c", "#874a3f"], pane: "#41626b", frame: "#fff7e8", pole: "#5b5348", far: "#a9c2b4", near: "#86a78f", tree: "#5d8562", tower: "#efe3cb" };

/** Chão e altura da água, na escala do desenho (1600 por 520). */
const GROUND = 500;
const WATER = 300;

/** x, largura, altura, cor da parede, cor do telhado, dois andares. */
const HOUSES: [number, number, number, number, number, boolean?][] = [
  [-30, 190, 256, 0, 0],
  [205, 165, 288, 1, 2],
  [408, 205, 262, 2, 1],
  [650, 176, 372, 3, 0, true],
  [866, 172, 266, 4, 2],
  [1076, 226, 284, 0, 1],
  [1344, 160, 258, 1, 0],
  [1536, 170, 286, 2, 2]
];

function House({ look, at }: { look: Look; at: (typeof HOUSES)[number] }) {
  const [x, w, h, wall, roof, tall] = at;
  const top = GROUND - h;
  const pane = (px: number, py: number) => (
    <g key={`${px}-${py}`}>
      <path d={`M${px} ${py}h46v54h-46z`} fill={look.frame} />
      <path d={`M${px + 5} ${py + 5}h16v44h-16zM${px + 25} ${py + 5}h16v44h-16z`} fill={look.pane} />
    </g>
  );
  return (
    <g>
      <path d={`M${x} ${top}h${w}v${h}h${-w}z`} fill={look.walls[wall]} />
      <path d={`M${x + w * 0.74} ${top}h${w * 0.26}v${h}h${-w * 0.26}z`} fill="#000" opacity="0.08" />
      <path d={`M${x - 16} ${top + 8}l${w * 0.2 + 6} -72h${w * 0.6 + 20}l${w * 0.2 + 6} 72z`} fill={look.roofs[roof]} />
      <path d={`M${x - 16} ${top + 8}h${w + 32}v9h${-(w + 32)}z`} fill="#000" opacity="0.2" />
      {pane(x + 22, top + 34)}
      {pane(x + w - 68, top + 34)}
      {tall && [pane(x + 22, top + 150), pane(x + w - 68, top + 150)]}
      <path d={`M${x + w / 2 - 21} ${GROUND - 104}h42v104h-42z`} fill={look.roofs[roof]} />
    </g>
  );
}

const Row = ({ look }: { look: Look }) => (
  <>
    {HOUSES.map((h) => (
      <House key={h[0]} look={look} at={h} />
    ))}
  </>
);

/** Morros, torre, árvores e fios. */
const Behind = ({ look }: { look: Look }) => (
  <>
    <path d="M0 292q150-96 330-70 160-86 330-8 190-88 390-2 180-78 330 4 120-40 220-4v288H0z" fill={look.far} />
    <path d="M0 330q220-74 460-30 260-70 520-6 300-64 620 0v206H0z" fill={look.near} />
    <path d="M908 500V152h64v348z" fill={look.tower} />
    <path d="M900 156l40-92 40 92z" fill={look.roofs[2]} />
    <path d="M940 64V34M930 45h20" stroke={look.roofs[2]} strokeWidth="6" />
    <path d="M928 186a12 12 0 0 1 24 0v26h-24z" fill={look.pane} />
    <g fill={look.tree}>
      <path d="M182 500V300h14v200zM846 500V290h12v210zM1318 500V290h14v210z" />
      <circle cx="170" cy="262" r="44" /><circle cx="208" cy="240" r="40" /><circle cx="196" cy="282" r="38" />
      <circle cx="838" cy="262" r="32" /><circle cx="862" cy="244" r="30" />
      <circle cx="1306" cy="250" r="42" /><circle cx="1342" cy="234" r="38" /><circle cx="1330" cy="276" r="36" />
    </g>
  </>
);
/** Postes em T, com os isoladores em cima, para não parecerem cruzes. */
const POLES = [[384, 130], [628, 112], [1058, 124], [1524, 132]];
const Wires = ({ look }: { look: Look }) => (
  <g fill="none" stroke={look.pole} strokeLinecap="round">
    {POLES.map(([x, y]) => (
      <path key={x} d={`M${x} 500V${y}M${x - 30} ${y}h60M${x - 20} ${y + 22}h40`} strokeWidth="8" />
    ))}
    {POLES.map(([x, y]) => (
      <path key={x} d={`M${x - 26} ${y - 5}v-8M${x} ${y - 5}v-8M${x + 26} ${y - 5}v-8`} strokeWidth="6" />
    ))}
    <path d="M-20 140q200 60 378 -23M410 117q100 46 192 -18M654 99q190 86 378 12M1084 111q220 84 414 8M1550 119q40 16 70 8M-20 172q200 56 384 -20M404 152q110 46 204 -18M648 134q200 82 390 12M1078 146q220 84 426 8" strokeWidth="2.4" opacity="0.7" />
  </g>
);

export function Flood({ label }: { label: string }) {
  const box = useRef<HTMLDivElement>(null);
  // Só mede os quadros: em aparelho lento, a água para. A regra é a mesma do site.
  useEffect(() => (isCalm() ? undefined : loopWhileVisible(box.current!, () => {})), []);
  return (
    <div ref={box} className="flood" role="img" aria-label={label}>
      <div className="flood-in">
        <i className="flood-sun" />
        <svg className="flood-street" viewBox="0 0 1600 520" aria-hidden="true">
          <Behind look={DAWN} />
          <Wires look={DAWN} />
          <g id="row">
            <Row look={DAWN} />
          </g>
          <path d={`M0 ${WATER}h1600v220H0z`} fill="#4d6b72" />
          {/* O reflexo é a própria rua, de cabeça para baixo a partir da água. */}
          <g transform={`translate(0 ${WATER * 2}) scale(1 -1)`} opacity="0.2">
            <svg viewBox={`0 0 1600 ${WATER}`} width="1600" height={WATER}>
              <use href="#row" />
            </svg>
          </g>
        </svg>
        <i className="swell swell--far" />
        <span className="glints">
          <i /><i /><i /><i />
        </span>
        <span className="boat boat--far">
          <Canoe />
        </span>
        <i className="swell swell--mid" />
        <span className="boat boat--near">
          <RescueBoat />
        </span>
        <i className="swell swell--front" />
      </div>
    </div>
  );
}

export function Dry({ label }: { label: string }) {
  return (
    <div className="dry" role="img" aria-label={label}>
      <svg viewBox="0 0 1600 560" aria-hidden="true">
        <Behind look={DAY} />
        <Wires look={DAY} />
        <Row look={DAY} />
        {/* A marca da água: barro até onde ela chegou. */}
        <defs>
          <linearGradient id="mud" x2="0" y2="1">
            <stop stopColor="#6b4a2f" stopOpacity="0.62" />
            <stop offset="0.12" stopColor="#7a5638" stopOpacity="0.4" />
            <stop offset="1" stopColor="#7a5638" stopOpacity="0.3" />
          </linearGradient>
        </defs>
        {HOUSES.map(([x, w]) => (
          <path key={x} d={`M${x} ${WATER}q${w / 4} -9 ${w / 2} 0t${w / 2} 0V${GROUND}h${-w}z`} fill="url(#mud)" />
        ))}
        <path d="M0 496h1600v64H0z" fill="#b99f7c" />
        <path d="M0 496h1600v8H0z" fill="#8d7353" />
        <path d="M80 532h120M420 540h90M760 530h150M1120 541h100M1400 532h120" stroke="#a0855f" strokeWidth="7" strokeLinecap="round" />
        {/* Varal */}
        <path d="M1096 356q104 26 200 0" fill="none" stroke="#5b5348" strokeWidth="3" />
        <path d="M1120 361h36v46h-36zM1236 361h30v54h-30z" fill="#fff7e8" />
        <path d="M1172 367h46v40h-46z" fill="#c4573f" />
        {/* O barco, parado na rua */}
        <g transform="translate(700 478) scale(0.62)">
          <path d="M14 14l280 6q-4 56-34 58H76q-44-4-62-64z" fill="#aeb9b8" />
          <path d="M20 32q92 10 272 6l-3 14q-150 6-262-2z" fill="#c4573f" />
          <path d="M14 14l280 6-1 8-276-6z" fill="#dfe5e2" />
        </g>
        <g transform="translate(600 384)">
          <path d="M-13 116l3 44M9 116l5 44" stroke="#3f4b57" strokeWidth="13" strokeLinecap="round" />
          <Person x={0} skin="#b9805a" hair="#3a2a25" shirt="#a8534a" vest={false} />
          <path d="M6 78l26 14M-4 82l34 26" stroke="#a8534a" strokeWidth="11" strokeLinecap="round" />
          <path d="M26 72l28 78" stroke="#a87b4a" strokeWidth="6" strokeLinecap="round" />
          <path d="M44 146l22-8 12 24-28 8z" fill="#d9a441" />
        </g>
        <g transform="translate(1008 384)">
          <path d="M-9 116l-6 44M11 116l1 44" stroke="#4a4038" strokeWidth="13" strokeLinecap="round" />
          <Person x={0} skin="#8d5a3c" hair="#241c1b" shirt="#3f6f73" vest={false} />
          <path d="M-46 76h46v38h-46z" fill="#c79d68" />
          <path d="M-46 76h46v9h-46z" fill="#a87b4a" />
          <path d="M6 80l-20 22" stroke="#3f6f73" strokeWidth="11" strokeLinecap="round" />
        </g>
        <Dog x={880} y={510} coat="#c89a62" />
      </svg>
    </div>
  );
}
