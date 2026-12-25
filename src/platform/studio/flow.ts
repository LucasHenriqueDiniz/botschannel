// O fluxo por dentro: blocos com cards, ligações e variáveis, como no Bot Studio de 2024.
// Aqui só há contas, sem tela: cada mudança recebe um fluxo e devolve outro.

export type Option = { id: string; text: string };
export type MediaKind = "image" | "video" | "file";
type Of<T extends string, F> = { id: string; type: T } & F;
/** `save` é o nome da variável que guarda a resposta, ou vazio. */
export type Choice = Of<"singleChoice", { message: string; options: Option[]; save: string }> | Of<"menu", { title: string; description: string; footer: string; button: string; options: Option[]; save: string }>;
export type Card = Choice | Of<"message", { message: string }> | Of<"link", { text: string; url: string }> | Of<"media", { kind: MediaKind; message: string; src: string }> | Of<"capture", { message: string; save: string }> | Of<"wait", { seconds: number }>;
export type CardType = Card["type"];
export type VarType = "string" | "number" | "boolean";
/** `linked` vem de Configurações: aqui só se lê. */
export type Var = { name: string; type: VarType; description: string; start: string; linked?: boolean };
export type Block = { id: string; kind: "start" | "block" | "end"; x: number; y: number; title: string; description: string; cards: Card[] };
/** `out` é "output", a saída de baixo, ou o id da opção de onde o fio sai. */
export type Edge = { from: string; out: string; to: string };
export type Flow = { name: string; blocks: Block[]; edges: Edge[]; vars: Var[] };

export const START = "start";
export const END = "end";
export const OUT = "output";
export const WIDTH = 300;
export const MOST_OPTIONS = 10;

let made = 0;
export const newId = () => `n${(++made).toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export const isChoice = (c: Card): c is Choice => c.type === "singleChoice" || c.type === "menu";
export const optionsOf = (c: Card) => (isChoice(c) ? c.options : []);
export const blockOf = (f: Flow, id: string) => f.blocks.find((b) => b.id === id);
export const edgeFrom = (f: Flow, from: string, out: string) => f.edges.find((e) => e.from === from && e.out === out);
export const edgeKey = (e: Edge) => `${e.from}:${e.out}`;

/** Todas as saídas de um bloco, na ordem em que aparecem nele. */
export const outsOf = (b: Block) => (b.kind === "end" ? [] : [...b.cards.flatMap(optionsOf).map((o) => o.id), OUT]);

export const emptyFlow = (name: string): Flow => ({
  name,
  blocks: [
    { id: START, kind: "start", x: 100, y: 0, title: "START", description: "", cards: [] },
    { id: END, kind: "end", x: 112, y: 330, title: "END", description: "", cards: [] }
  ],
  edges: [{ from: START, out: OUT, to: END }],
  vars: []
});

const onBlock = (f: Flow, id: string, change: (b: Block) => Block): Flow => ({ ...f, blocks: f.blocks.map((b) => (b.id === id ? change(b) : b)) });
const onCard = (f: Flow, block: string, card: string, change: (c: Card) => Card): Flow => onBlock(f, block, (b) => ({ ...b, cards: b.cards.map((c) => (c.id === card ? change(c) : c)) }));
/** Tira os fios que saíam de uma opção que não existe mais. */
const trim = (f: Flow): Flow => {
  const alive = new Set(f.blocks.flatMap((b) => outsOf(b).map((out) => `${b.id}:${out}`)));
  return { ...f, edges: f.edges.filter((e) => alive.has(edgeKey(e)) && blockOf(f, e.to)) };
};
const swap = <T,>(all: T[], i: number, by: number): T[] => {
  const next = [...all];
  if (i < 0 || i + by < 0 || i + by >= all.length) return all;
  [next[i], next[i + by]] = [next[i + by], next[i]];
  return next;
};

// ---- Fios
export const link = (f: Flow, from: string, out: string, to: string | null): Flow => {
  const edges = f.edges.filter((e) => e.from !== from || e.out !== out);
  const a = blockOf(f, from);
  // Quem estava ligando pode ter apagado uma das pontas no meio do caminho.
  const both = to && a && outsOf(a).includes(out) && blockOf(f, to) && canLink(from, to);
  return { ...f, edges: both ? [...edges, { from, out, to }] : edges };
};
export const canLink = (from: string, to: string) => to !== START && from !== END && from !== to;
export const disconnect = (f: Flow, id: string): Flow => ({ ...f, edges: f.edges.filter((e) => e.from !== id && e.to !== id) });

// ---- Blocos
/** Altura aproximada na tela, só para achar lugar livre. */
export const tall = (b: Block) => (b.kind === "block" ? 116 + b.cards.reduce((n, c) => n + 42 + optionsOf(c).length * 32, 0) : 52);
const free = (f: Flow, x: number, y: number, h: number) => {
  let at = y;
  for (let tries = 0; tries < 40; tries++) {
    const hit = f.blocks.find((b) => Math.abs(b.x - x) < WIDTH + 24 && at < b.y + tall(b) + 24 && b.y < at + h + 24);
    if (!hit) break;
    at = hit.y + tall(hit) + 48;
  }
  return at;
};

type NewBlock = { title: string; cards: Card[] };
/** Bloco novo solto, no ponto pedido ou no primeiro lugar livre abaixo dele. */
export const addBlock = (f: Flow, made: NewBlock, x: number, y: number, exact = false): [Flow, string] => {
  const b: Block = { id: newId(), kind: "block", x: Math.round(x), y: Math.round(y), description: "", ...made };
  if (!exact) b.y = Math.round(free(f, b.x, b.y, tall(b)));
  return [{ ...f, blocks: [...f.blocks, b] }, b.id];
};
/** Bloco novo na saída de outro. O que vinha depois continua vindo depois. */
export const addAfter = (f: Flow, made: NewBlock, from: string, out = OUT): [Flow, string] => {
  const a = blockOf(f, from)!;
  const next = edgeFrom(f, from, out)?.to;
  const down = out === OUT;
  let room = f;
  const x = down ? (a.kind === "start" ? a.x - 100 : a.x) : a.x + WIDTH + 100;
  // No meio de uma fila de cima para baixo, quem está embaixo desce para abrir lugar.
  if (down && next) {
    const need = tall({ ...a, kind: "block", cards: made.cards }) + 60;
    const floor = a.y + tall(a);
    room = { ...f, blocks: f.blocks.map((b) => (b.y > floor && Math.abs(b.x - x) < WIDTH ? { ...b, y: b.y + need } : b)) };
  }
  const [g, id] = addBlock(room, made, x, down ? a.y + tall(a) + 60 : a.y);
  const linked = link(g, from, out, id);
  return [next ? link(linked, id, OUT, next) : linked, id];
};
export const duplicateBlock = (f: Flow, id: string): [Flow, string] => {
  const b = blockOf(f, id)!;
  const ids = new Map<string, string>([[OUT, OUT]]);
  const fresh = (old: string) => ids.set(old, newId()).get(old)!;
  const cards = b.cards.map((c): Card => (isChoice(c) ? { ...c, id: newId(), options: c.options.map((o) => ({ ...o, id: fresh(o.id) })) } : { ...c, id: newId() }));
  const [g, copy] = addBlock(f, { title: b.title, cards }, b.x + 40, b.y + 40);
  return [{ ...g, edges: [...g.edges, ...f.edges.filter((e) => e.from === id).map((e) => ({ from: copy, out: ids.get(e.out)!, to: e.to }))] }, copy];
};
export const removeBlock = (f: Flow, id: string): Flow => (blockOf(f, id)?.kind === "block" ? trim({ ...f, blocks: f.blocks.filter((b) => b.id !== id) }) : f);
export const patchBlock = (f: Flow, id: string, patch: Partial<Block>): Flow => onBlock(f, id, (b) => ({ ...b, ...patch }));

// ---- Cards e opções
export const addCard = (f: Flow, block: string, c: Card): Flow => onBlock(f, block, (b) => ({ ...b, cards: [...b.cards, c] }));
export const patchCard = (f: Flow, block: string, card: string, patch: object): Flow => onCard(f, block, card, (c) => ({ ...c, ...patch }) as Card);
export const removeCard = (f: Flow, block: string, card: string): Flow => trim(onBlock(f, block, (b) => ({ ...b, cards: b.cards.filter((c) => c.id !== card) })));
export const moveCard = (f: Flow, block: string, card: string, by: number): Flow => onBlock(f, block, (b) => ({ ...b, cards: swap(b.cards, b.cards.findIndex((c) => c.id === card), by) }));
const onOptions = (f: Flow, block: string, card: string, change: (o: Option[]) => Option[]) => onCard(f, block, card, (c) => (isChoice(c) ? { ...c, options: change(c.options) } : c));
export const addOption = (f: Flow, block: string, card: string, text: string): Flow => onOptions(f, block, card, (all) => (all.length < MOST_OPTIONS ? [...all, { id: newId(), text }] : all));
export const patchOption = (f: Flow, block: string, card: string, id: string, text: string): Flow => onOptions(f, block, card, (all) => all.map((o) => (o.id === id ? { ...o, text } : o)));
export const removeOption = (f: Flow, block: string, card: string, id: string): Flow => trim(onOptions(f, block, card, (all) => all.filter((o) => o.id !== id)));

// ---- Variáveis
const TOKEN = /\{\{\s*([^{}]+?)\s*\}\}/g;
export const fill = (text: string, vars: Record<string, string>) => text.replace(TOKEN, (raw, name: string) => (Object.hasOwn(vars, name) && vars[name]) || raw);
const everyText = (c: Card, change: (s: string) => string): Card => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, typeof v === "string" && k !== "id" && k !== "type" && k !== "kind" && k !== "save" ? change(v) : v])) as Card;
export const setVar = (f: Flow, v: Var, old?: string): Flow => {
  if (old === undefined) return { ...f, vars: [...f.vars, v] };
  const renamed = (s: string) => s.replace(TOKEN, (raw, name: string) => (name === old ? `{{${v.name}}}` : raw));
  return {
    ...f,
    vars: f.vars.map((x) => (x.name === old ? v : x)),
    blocks: old === v.name ? f.blocks : f.blocks.map((b) => ({ ...b, cards: b.cards.map((c) => { const d = everyText(c, renamed); return "save" in d && d.save === old ? { ...d, save: v.name } : d; }) }))
  };
};
export const removeVar = (f: Flow, name: string): Flow => ({ ...f, vars: f.vars.filter((v) => v.name !== name), blocks: f.blocks.map((b) => ({ ...b, cards: b.cards.map((c) => ("save" in c && c.save === name ? { ...c, save: "" } : c)) })) });
export type VarFault = "short" | "taken" | "braces" | "number" | "boolean";
/** As regras do formulário de 2024: nome de 3 a 30 letras e valor inicial que combine com o tipo. */
export const faultOf = (f: Flow, v: Var, old?: string): VarFault | null => {
  if (v.name.length < 3 || v.name.length > 30) return "short";
  if (/[{}]/.test(v.name)) return "braces";
  if (v.name !== old && f.vars.some((x) => x.name === v.name)) return "taken";
  if (v.start && v.type === "number" && Number.isNaN(Number(v.start.replace(",", ".")))) return "number";
  if (v.start && v.type === "boolean" && !/^(true|false)$/.test(v.start)) return "boolean";
  return null;
};
