import type { Copy } from "./copy.ts";
import { AREAS } from "./copy.ts";

export type NodeId = "start" | "welcome" | "women" | "about" | "social" | "send" | "db" | "end";
/** Os blocos que falam. START, END e o banco têm desenho próprio. */
export type BlockId = Exclude<NodeId, "start" | "db" | "end">;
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

export const NODES: Record<BlockId, NodeSpec> = {
  welcome: { rows: [{ type: "message", label: "rowHello", compact: false }, { type: "choice", label: "rowChoice", compact: false }], options: "choice" },
  women: { rows: [{ type: "message", label: "rowPick", compact: false }, { type: "menu", label: "rowMenu", compact: false }], options: "menu" },
  about: { rows: [{ type: "message", label: "rowAbout" }, { type: "link", label: "rowSite", compact: false }] },
  social: { rows: [{ type: "link", label: "rowFb", compact: false }, { type: "link", label: "rowIg" }] },
  send: { rows: [{ type: "media", label: "rowMedia" }, { type: "message", label: "rowName" }, { type: "message", label: "rowDesc" }] }
};

export const optionLabels = (id: NodeId, c: Copy): string[] =>
  id === "welcome" ? [c.flow.women, c.flow.about, c.flow.social] : id === "women" ? AREAS.map((a) => c.areas[a]) : [];

type Port = "left" | "right" | "top" | "bottom" | number;
/** `dx` afasta do meio a boca de cima ou de baixo de cada bloco. */
export type Edge = { id: string; from: NodeId; out: Port; to: NodeId; in: Port; dx?: number };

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
  /** Onde a mensagem nasce, no celular da frente. */
  phone: (start: P) => P;
  /** Cabo do celular da frente até o START. */
  cable: (start: P) => Seg[];
};

const optionEdges = (from: NodeId, to: NodeId[]): Edge[] => to.map((t, i) => ({ id: `${from}-${i}`, from, out: i, to: t, in: "left" as Port }));

const LINKS = [...optionEdges("welcome", ["women", "about", "social"]), ...optionEdges("women", ["send", "send", "send", "send", "send"]), { id: "about-end", from: "about", out: "right", to: "end", in: "left" }] satisfies Edge[];

export const WIDE: Layout = {
  name: "wide",
  W: 1400,
  H: 600,
  compact: false,
  row: 28,
  opt: 24,
  head: 34,
  nodes: {
    start: { x: 672, y: 84, w: 100 },
    welcome: { x: 672, y: 260, w: 214 },
    women: { x: 958, y: 146, w: 206 },
    about: { x: 958, y: 356, w: 206 },
    social: { x: 958, y: 506, w: 206 },
    send: { x: 1270, y: 322, w: 206 },
    db: { x: 1270, y: 94, w: 240 },
    end: { x: 1270, y: 490, w: 90 }
  },
  edges: [
    { id: "start", from: "start", out: "bottom", to: "welcome", in: "top" },
    ...LINKS,
    { id: "social-end", from: "social", out: "right", to: "end", in: "bottom" },
    { id: "send-end", from: "send", out: "bottom", to: "end", in: "top" },
    { id: "send-db", from: "send", out: "top", to: "db", in: "bottom", dx: -68 }
  ],
  phone: () => [270, 70],
  cable: ([x, y]) => [
    [[270, 50], [270, -8], [330, 6], [420, 6]],
    [[420, 6], [540, 6], [530, y], [x - 50, y]]
  ]
};

/** No celular a janela mostra um pedaço do fluxo por vez, e a câmera segue o bloco que fala. */
export const TALL: Layout = {
  name: "tall",
  W: 390,
  H: 150,
  compact: true,
  row: 24,
  opt: 18,
  head: 28,
  nodes: {
    start: { x: 0, y: 0, w: 84 },
    welcome: { x: 196, y: 0, w: 172 },
    women: { x: 500, y: -64, w: 176 },
    about: { x: 500, y: 112, w: 176 },
    social: { x: 500, y: 252, w: 176 },
    send: { x: 820, y: -64, w: 176 },
    db: { x: 1016, y: -64, w: 156 },
    end: { x: 820, y: 110, w: 74 }
  },
  edges: [
    { id: "start", from: "start", out: "right", to: "welcome", in: "left" },
    ...LINKS,
    { id: "social-end", from: "social", out: "right", to: "end", in: "bottom" },
    { id: "send-end", from: "send", out: "bottom", to: "end", in: "top" },
    { id: "send-db", from: "send", out: "right", to: "db", in: "left" }
  ],
  phone: ([x, y]) => [x, y - 130],
  cable: ([x, y]) => [[[x, y - 130], [x, y - 90], [x, y - 50], [x, y - 18]]]
};

export const nodeHeight = (id: NodeId, l: Layout): number => {
  if (id === "start" || id === "end") return 36;
  if (id === "db") return l.head + AREAS.length * l.opt + 9;
  const n = NODES[id];
  const rows = n.rows.filter((r) => !l.compact || r.compact !== false).length;
  return l.head + rows * (l.row + 5) + (n.options ? (id === "welcome" ? 3 : 5) * l.opt : 0) + 9;
};

/** Altura do centro da opção i, medida do centro do bloco. */
export const optionY = (id: NodeId, i: number, l: Layout): number => nodeHeight(id, l) / 2 - 9 - (((id === "welcome" ? 3 : 5) - i - 0.5) * l.opt);

const NORMAL = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] } as const;

const port = (id: NodeId, p: Port, at: P, l: Layout, dx = 0): { at: P; n: readonly [number, number] } => {
  const w = l.nodes[id].w / 2;
  const h = nodeHeight(id, l) / 2;
  if (typeof p === "number") return { at: [at[0] + w, at[1] + optionY(id, p, l)], n: NORMAL.right };
  const n = NORMAL[p];
  return { at: [at[0] + n[0] * w + dx, at[1] + n[1] * h], n };
};

export const edgeSegs = (e: Edge, pos: Record<NodeId, P>, l: Layout): Seg[] => {
  const a = port(e.from, e.out, pos[e.from], l, e.dx);
  const b = port(e.to, e.in, pos[e.to], l, e.dx);
  const d = Math.max(l.compact ? 26 : 40, Math.hypot(b.at[0] - a.at[0], b.at[1] - a.at[1]) * 0.42);
  return [[a.at, [a.at[0] + a.n[0] * d, a.at[1] + a.n[1] * d], [b.at[0] + b.n[0] * d, b.at[1] + b.n[1] * d], b.at]];
};

/** Para onde a câmera do celular olha: na ficha da cientista, o banco aparece junto. */
export const viewOf = (id: NodeId, pos: Record<NodeId, P>): P => (id === "send" ? [(pos.send[0] + pos.db[0]) / 2, (pos.send[1] + pos.db[1]) / 2] : pos[id]);

/** A resposta volta ao aparelho: pelos mesmos tubos da ida ou, na janela do celular, direto para cima. */
export const replySegs = (pick: number, segs: Map<string, Seg[]>, pos: Record<NodeId, P>, l: Layout): Seg[] => {
  if (l.compact) {
    const [x, y] = pos.send;
    const [cx, cy] = viewOf("send", pos);
    return [[[x, y], [x, y - 60], [cx, cy - 20], [cx, cy - l.H / 2 - 24]]];
  }
  const way: Seg[] = [];
  for (const key of ["cable", "start", "welcome-0", `women-${pick}`])
    for (const s of segs.get(key)!) {
      const last = way.at(-1)?.[3];
      if (last && Math.hypot(last[0] - s[0][0], last[1] - s[0][1]) > 1) way.push([last, last, s[0], s[0]]);
      way.push(s);
    }
  return way.reverse().map(([a, b, d, e]) => [e, d, b, a]);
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
