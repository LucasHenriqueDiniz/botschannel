// O emulador por dentro: percorre o fluxo que está na tela, lendo cada passo na hora.
// Mudou um bloco no meio da conversa, a próxima fala já sai diferente.
import type { Card, Choice, Flow, MediaKind, Option } from "./flow.ts";
import { blockOf, edgeFrom, edgeKey, END, fill, isChoice, optionsOf, OUT, START } from "./flow.ts";

export type Tick = "sent" | "delivered" | "read";
type Body =
  | { kind: "text"; text: string; tick?: Tick }
  | { kind: "media"; media: MediaKind; src: string; text: string }
  | { kind: "link"; text: string; url: string }
  | { kind: "ask"; block: string; card: Choice; open: boolean; picked?: string }
  | { kind: "stop"; block: string; text: string };
export type Entry = Body & { id: number; who: "me" | "bot" | "note"; at: number };
export type TalkState = {
  status: "idle" | "running" | "ended";
  log: Entry[];
  typing: false | "text" | "media";
  /** Bloco e card que estão falando ou esperando resposta. */
  here: { block: string; card?: string } | null;
  /** Fios já percorridos nesta conversa. */
  trail: string[];
  vars: Record<string, string>;
};
export type TalkWords = {
  unknown: string;
  number: string;
  boolean: string;
  yes: string;
  no: string;
  ended: string;
  loop: string;
  gone: string;
  skipped: (name: string) => string;
  stopped: (name: string) => string;
  stoppedOption: (name: string) => string;
};
type Heard = { text: string; option?: string };

export const EMPTY: TalkState = { status: "idle", log: [], typing: false, here: null, trail: [], vars: {} };
const MOST_HOPS = 25;

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
/** Entende a opção escrita de cabeça: o número dela, o começo do nome, ou o nome no meio de uma frase. */
export const match = (said: string, options: Option[]): Option | undefined => {
  const s = plain(said);
  if (!s) return;
  const all = options.map((o) => ({ o, t: plain(o.text) })).filter((x) => x.t);
  const same = all.find((x) => x.t === s);
  if (same) return same.o;
  if (/^\d{1,2}$/.test(s) && options[Number(s) - 1]) return options[Number(s) - 1];
  if (s.length < 3) return;
  const near = all.filter((x) => x.t.startsWith(s) || ` ${s} `.includes(` ${x.t} `));
  return near.length === 1 ? near[0].o : undefined;
};

const pause = (ms: number) => new Promise<void>((go) => setTimeout(go, ms));

export class Talk {
  state = EMPTY;
  private turn = 0;
  private count = 0;
  private heard: ((h: Heard) => void) | null = null;
  private flow: () => Flow;
  private words: () => TalkWords;
  private show: (s: TalkState) => void;
  private wait: (ms: number) => Promise<void>;

  constructor(flow: () => Flow, words: () => TalkWords, show: (s: TalkState) => void, wait = pause) {
    this.flow = flow;
    this.words = words;
    this.show = show;
    this.wait = wait;
  }

  /** Apaga a conversa e esquece as respostas. */
  reset() {
    this.turn++;
    this.heard = null;
    const { yes, no } = this.words();
    const start = this.flow().vars.filter((v) => v.start).map((v) => [v.name, v.type === "boolean" ? (v.start === "true" ? yes : no) : v.start]);
    this.set({ ...EMPTY, vars: Object.fromEntries(start) });
  }
  start(hello: string) {
    this.reset();
    void this.run(hello);
  }
  /** O que a pessoa digitou. Com a conversa parada, começa outra e o bot ainda lembra das respostas. */
  send(text: string) {
    if (this.state.status !== "running") void this.run(text);
    else if (this.heard) this.heard({ text });
    else void this.mine(text, this.turn);
  }
  choose(option: Option) {
    this.heard?.({ text: option.text || "…", option: option.id });
  }
  /** Quem sai da tela no meio da conversa não deixa nada rodando. */
  stop() {
    this.turn++;
    this.heard = null;
  }

  private set(patch: Partial<TalkState>) {
    this.state = { ...this.state, ...patch };
    this.show(this.state);
  }
  private add(who: Entry["who"], body: Body) {
    const id = ++this.count;
    this.set({ log: [...this.state.log, { ...body, id, who, at: Date.now() } as Entry] });
    return id;
  }
  private patch(id: number, patch: object) {
    this.set({ log: this.state.log.map((e) => (e.id === id ? ({ ...e, ...patch } as Entry) : e)) });
  }

  private async mine(text: string, turn: number) {
    const id = this.add("me", { kind: "text", text, tick: "sent" });
    for (const [ms, tick] of [[260, "delivered"], [380, "read"]] as const) {
      await this.wait(ms);
      if (turn !== this.turn) return false;
      this.patch(id, { tick });
    }
    return true;
  }
  private async type(ms: number, turn: number, what: "text" | "media" = "text") {
    this.set({ typing: what });
    await this.wait(ms);
    if (turn !== this.turn) return false;
    this.set({ typing: false });
    return true;
  }
  private async tell(text: string, turn: number) {
    const said = fill(text, this.state.vars).trim();
    if (!said) return true;
    if (!(await this.type(Math.min(1500, 480 + said.length * 13), turn))) return false;
    this.add("bot", { kind: "text", text: said });
    return true;
  }
  private listen = () => new Promise<Heard>((go) => (this.heard = go));
  /** Espera a pessoa. Devolve null se a conversa foi reiniciada no meio. */
  private async hear(turn: number, first?: (h: Heard) => void): Promise<Heard | null> {
    const h = await this.listen();
    if (turn !== this.turn) return null;
    this.heard = null;
    first?.(h);
    return (await this.mine(h.text, turn)) ? h : null;
  }

  private async run(hello: string) {
    const turn = ++this.turn;
    this.heard = null;
    this.set({ status: "running", trail: [], here: { block: START }, typing: false });
    if (!(await this.mine(hello, turn))) return;
    let from = START;
    let out = OUT;
    for (let hops = 0; ; hops++) {
      const f = this.flow();
      const edge = edgeFrom(f, from, out) ?? edgeFrom(f, from, OUT);
      const w = this.words();
      if (!edge) {
        const b = blockOf(f, from);
        if (!b) return this.halt({ kind: "text", text: w.gone });
        const option = b.cards.flatMap(optionsOf).find((o) => o.id === out);
        return this.halt({ kind: "stop", block: from, text: option ? w.stoppedOption(option.text) : w.stopped(b.title) });
      }
      if (hops >= MOST_HOPS) return this.halt({ kind: "stop", block: from, text: w.loop });
      this.set({ trail: [...this.state.trail, edgeKey(edge)] });
      if (edge.to === END) {
        await this.wait(420);
        if (turn !== this.turn) return;
        this.set({ here: { block: END } });
        return this.halt({ kind: "text", text: w.ended });
      }
      const heardBefore = this.state.log.filter((e) => e.who === "me").length;
      const next = await this.speak(edge.to, turn);
      if (next === null) return;
      // Voltar ao começo depois de uma resposta é conversa normal, não é volta sem fim.
      if (this.state.log.filter((e) => e.who === "me").length > heardBefore) hops = 0;
      from = edge.to;
      out = next;
    }
  }
  private halt(body: Body) {
    this.add("note", body);
    this.heard = null;
    this.set({ status: "ended", typing: false });
  }

  /** Fala os cards do bloco em ordem e devolve a saída por onde a conversa segue. */
  private async speak(block: string, turn: number): Promise<string | null> {
    const done = new Set<string>();
    let out = OUT;
    this.set({ here: { block } });
    for (;;) {
      const card = blockOf(this.flow(), block)?.cards.find((c) => !done.has(c.id));
      if (!card) return out;
      done.add(card.id);
      this.set({ here: { block, card: card.id } });
      if (isChoice(card) && card.options.length) {
        const picked = await this.ask(block, card, turn);
        if (!picked) return null;
        if (edgeFrom(this.flow(), block, picked)) return picked;
        out = picked;
      } else if (!(await this.play(block, card, turn))) return null;
    }
  }

  private async play(block: string, card: Card, turn: number): Promise<boolean> {
    const { vars } = this.state;
    switch (card.type) {
      case "message":
      case "singleChoice":
        return this.tell(card.message, turn);
      case "menu":
        return this.tell([card.title, card.description].filter(Boolean).join("\n"), turn);
      case "wait":
        await this.wait(card.seconds * 1000);
        return turn === this.turn;
      case "link":
        if (!(await this.type(600, turn))) return false;
        this.add("bot", { kind: "link", text: fill(card.text, vars) || card.url, url: card.url });
        return true;
      case "media":
        if (!card.src) return this.tell(card.message, turn);
        if (!(await this.type(1100, turn, "media"))) return false;
        this.add("bot", { kind: "media", media: card.kind, src: card.src, text: fill(card.message, vars) });
        return true;
      case "capture":
        return this.capture(block, card, turn);
    }
  }

  private async capture(block: string, first: Extract<Card, { type: "capture" }>, turn: number): Promise<boolean> {
    let card = first;
    if (Object.hasOwn(this.state.vars, card.save) && this.state.vars[card.save]) {
      this.add("note", { kind: "text", text: this.words().skipped(card.save) });
      return true;
    }
    if (!(await this.tell(card.message, turn))) return false;
    for (;;) {
      const h = await this.hear(turn);
      if (!h) return false;
      // A variável pode ter sido trocada enquanto a pessoa respondia.
      const now = blockOf(this.flow(), block)?.cards.find((c) => c.id === first.id);
      if (now?.type === "capture") card = now;
      const w = this.words();
      const kind = this.flow().vars.find((v) => v.name === card.save)?.type;
      let value = h.text.trim();
      if (kind === "number") {
        const n = value.match(/\d+(?:[.,]\d+)?/)?.[0];
        if (!n) {
          if (!(await this.tell(w.number, turn))) return false;
          continue;
        }
        value = n;
      }
      if (kind === "boolean") {
        const s = plain(value);
        if (!/^(s|sim|y|yes|true|n|nao|no|false)$/.test(s)) {
          if (!(await this.tell(w.boolean, turn))) return false;
          continue;
        }
        value = /^(s|y|t)/.test(s) ? w.yes : w.no;
      }
      this.keep(card.save, value);
      return true;
    }
  }
  private keep(name: string, value: string) {
    if (name) this.set({ vars: { ...this.state.vars, [name]: value } });
  }

  private async ask(block: string, first: Choice, turn: number): Promise<string | null> {
    const filled = (c: Choice): Choice => (c.type === "menu" ? { ...c, title: fill(c.title, this.state.vars), description: fill(c.description, this.state.vars), footer: fill(c.footer, this.state.vars) } : { ...c, message: fill(c.message, this.state.vars) });
    /** O card como está agora na tela de montar. */
    const live = () => {
      const c = blockOf(this.flow(), block)?.cards.find((x) => x.id === first.id);
      return c && isChoice(c) ? c : first;
    };
    for (;;) {
      if (!(await this.type(800, turn))) return null;
      const id = this.add("bot", { kind: "ask", block, card: filled(live()), open: true });
      let picked: Option | undefined;
      const close = (h: Heard) => {
        const now = live();
        picked = h.option ? now.options.find((o) => o.id === h.option) : match(h.text, now.options);
        this.patch(id, { open: false, picked: picked?.id, card: filled(now) });
        if (picked) this.keep(now.save, picked.text);
      };
      if (!(await this.hear(turn, close))) return null;
      if (picked) return picked.id;
      if (!(await this.tell(this.words().unknown, turn))) return null;
    }
  }
}
