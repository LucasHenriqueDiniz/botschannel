import type { Area, Copy } from "./copy";
import { AREAS } from "./copy";

export type NodeId = "start" | "welcome" | "women" | "about" | "social" | "send" | "end";
export type BlockType = "message" | "choice" | "menu" | "link" | "media";
export type P = [number, number];
export type Seg = [P, P, P, P];

/** Cores dos blocos no editor original (studio/components/CustomNodes/node.css). */
export const BLOCK_COLOR: Record<BlockType, string> = {
  menu: "#fff761",
  choice: "#ea7c7c",
  message: "#9460fb",
  link: "#00b4eb",
  media: "#ff9f43"
};

export const CHANNELS = [
  { id: "wa", name: "WhatsApp", color: "#22c07a" },
  { id: "tg", name: "Telegram", color: "#38a9f5" },
  { id: "ig", name: "Instagram", color: "#ff4f9a" }
] as const;
export type Ch = 0 | 1 | 2;

type Row = { type: BlockType; label: keyof Copy["flow"]; compact?: false };
export type NodeSpec = { rows: Row[]; options?: BlockType };

export const NODES: Record<Exclude<NodeId, "start" | "end">, NodeSpec> = {
  welcome: { rows: [{ type: "message", label: "rowHello", compact: false }, { type: "choice", label: "rowChoice", compact: false }], options: "choice" },
  women: { rows: [{ type: "message", label: "rowPick", compact: false }, { type: "menu", label: "rowMenu", compact: false }], options: "menu" },
  about: { rows: [{ type: "message", label: "rowAbout" }, { type: "link", label: "rowSite", compact: false }] },
  social: { rows: [{ type: "link", label: "rowFb" }, { type: "link", label: "rowIg", compact: false }] },
  send: { rows: [{ type: "media", label: "rowMedia", compact: false }, { type: "message", label: "rowName" }, { type: "message", label: "rowDesc", compact: false }] }
};

export const optionLabels = (id: NodeId, c: Copy): string[] =>
  id === "welcome" ? [c.flow.women, c.flow.about, c.flow.social] : id === "women" ? AREAS.map((a) => c.areas[a]) : [];

type Port = "left" | "right" | "top" | "bottom" | number;
export type Edge = { id: string; from: NodeId; out: Port; to: NodeId; in: Port };

export type Layout = {
  name: "wide" | "tall";
  W: number;
  H: number;
  compact: boolean;
  row: number;
  opt: number;
  head: number;
  nodes: Record<NodeId, { x: number; y: number; w: number }>;
  edges: Edge[];
  /** Cabo de cada celular até o START. */
  cable: (ch: Ch, start: P) => Seg[];
  /** Onde a mensagem nasce, no celular. */
  phones: { x: number; y: number }[];
};

const optionEdges = (from: NodeId, to: NodeId[]): Edge[] => to.map((t, i) => ({ id: `${from}-${i}`, from, out: i, to: t, in: "left" as Port }));

export const WIDE: Layout = {
  name: "wide",
  W: 1400,
  H: 600,
  compact: false,
  row: 27,
  opt: 22,
  head: 32,
  nodes: {
    start: { x: 372, y: 74, w: 96 },
    welcome: { x: 372, y: 236, w: 196 },
    women: { x: 824, y: 158, w: 190 },
    about: { x: 824, y: 366, w: 190 },
    social: { x: 824, y: 508, w: 190 },
    send: { x: 1058, y: 222, w: 172 },
    end: { x: 1058, y: 452, w: 84 }
  },
  edges: [
    { id: "start", from: "start", out: "bottom", to: "welcome", in: "top" },
    ...optionEdges("welcome", ["women", "about", "social"]),
    ...optionEdges("women", ["send", "send", "send", "send", "send"]),
    { id: "about-end", from: "about", out: "right", to: "end", in: "left" },
    { id: "social-end", from: "social", out: "right", to: "end", in: "bottom" },
    { id: "send-end", from: "send", out: "bottom", to: "end", in: "top" }
  ],
  phones: [{ x: 236, y: 120 }, { x: 604, y: 64 }, { x: 1266, y: 46 }],
  cable: (ch, [x, y]) =>
    ch === 0
      ? [[[236, 120], [290, 120], [x - 110, y], [x - 48, y]]]
      : ch === 1
        ? [[[604, 70], [604, 24], [x + 130, y], [x + 48, y]]]
        : [
            [[1266, 50], [1266, 2], [1200, 4], [1130, 4]],
            [[1130, 4], [900, 4], [700, 4], [x + 120, 4]],
            [[x + 120, 4], [x + 40, 4], [x, 8], [x, y - 18]]
          ]
};

export const TALL: Layout = {
  name: "tall",
  W: 390,
  H: 934,
  compact: true,
  row: 24,
  opt: 20,
  head: 28,
  nodes: {
    start: { x: 88, y: 568, w: 84 },
    welcome: { x: 88, y: 672, w: 154 },
    women: { x: 292, y: 608, w: 164 },
    about: { x: 202, y: 766, w: 124 },
    social: { x: 330, y: 766, w: 104 },
    send: { x: 270, y: 880, w: 196 },
    end: { x: 66, y: 880, w: 74 }
  },
  edges: [
    { id: "start", from: "start", out: "bottom", to: "welcome", in: "top" },
    { id: "welcome-0", from: "welcome", out: 0, to: "women", in: "left" },
    { id: "welcome-1", from: "welcome", out: 1, to: "about", in: "top" },
    { id: "welcome-2", from: "welcome", out: 2, to: "social", in: "top" },
    { id: "women-all", from: "women", out: "bottom", to: "send", in: "top" },
    { id: "about-end", from: "about", out: "bottom", to: "end", in: "top" },
    { id: "social-end", from: "social", out: "bottom", to: "end", in: "right" },
    { id: "send-end", from: "send", out: "left", to: "end", in: "right" }
  ],
  phones: [{ x: 70, y: 480 }, { x: 195, y: 490 }, { x: 320, y: 480 }],
  cable: (ch, [x, y]) =>
    ch === 0
      ? [[[62, 470], [62, 520], [x - 10, y - 50], [x - 10, y - 17]]]
      : ch === 1
        ? [[[195, 480], [195, 540], [x + 110, y - 8], [x + 42, y - 6]]]
        : [[[326, 470], [326, 550], [x + 170, y + 8], [x + 42, y + 7]]]
};

export const nodeHeight = (id: NodeId, l: Layout): number => {
  if (id === "start" || id === "end") return 36;
  const n = NODES[id];
  const rows = n.rows.filter((r) => !l.compact || r.compact !== false).length;
  return l.head + rows * (l.row + 5) + (n.options ? (id === "welcome" ? 3 : 5) * l.opt : 0) + 9;
};

/** Altura do centro da opção i, medida do centro do bloco. */
export const optionY = (id: NodeId, i: number, l: Layout): number => nodeHeight(id, l) / 2 - 9 - (((id === "welcome" ? 3 : 5) - i - 0.5) * l.opt);

const NORMAL = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] } as const;

const port = (id: NodeId, p: Port, at: P, l: Layout): { at: P; n: readonly [number, number] } => {
  const w = l.nodes[id].w / 2;
  const h = nodeHeight(id, l) / 2;
  if (typeof p === "number") return { at: [at[0] + w, at[1] + optionY(id, p, l)], n: NORMAL.right };
  const n = NORMAL[p];
  return { at: [at[0] + n[0] * w, at[1] + n[1] * h], n };
};

export const edgeSegs = (e: Edge, pos: Record<NodeId, P>, l: Layout): Seg[] => {
  const a = port(e.from, e.out, pos[e.from], l);
  const b = port(e.to, e.in, pos[e.to], l);
  const d = Math.max(l.compact ? 26 : 40, Math.hypot(b.at[0] - a.at[0], b.at[1] - a.at[1]) * 0.42);
  return [[a.at, [a.at[0] + a.n[0] * d, a.at[1] + a.n[1] * d], [b.at[0] + b.n[0] * d, b.at[1] + b.n[1] * d], b.at]];
};

const f = (n: number) => n.toFixed(1);
export const toPath = (segs: Seg[]): string =>
  `M${f(segs[0][0][0])} ${f(segs[0][0][1])}` + segs.map((s) => `C${f(s[1][0])} ${f(s[1][1])} ${f(s[2][0])} ${f(s[2][1])} ${f(s[3][0])} ${f(s[3][1])}`).join("");

export const along = (segs: Seg[], t: number): P => {
  const size = segs.map((s) => Math.hypot(s[3][0] - s[0][0], s[3][1] - s[0][1]) || 1);
  let left = t * size.reduce((a, b) => a + b, 0);
  let i = 0;
  while (i < segs.length - 1 && left > size[i]) left -= size[i++];
  const u = Math.min(1, left / size[i]);
  const v = 1 - u;
  const [a, b, c, d] = segs[i];
  const k = (n: 0 | 1) => v * v * v * a[n] + 3 * v * v * u * b[n] + 3 * v * u * u * c[n] + u * u * u * d[n];
  return [k(0), k(1)];
};

/** O caminho que a escolha `i` do bloco `from` percorre neste desenho. */
export const edgeFor = (from: NodeId, i: number, l: Layout): string => (from === "women" && l.compact ? "women-all" : `${from}-${i}`);

export type Choice = { node: NodeId; area?: Area };
