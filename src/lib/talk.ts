import type { Area } from "./copy.ts";
import { AREAS } from "./copy.ts";
import type { NodeId } from "./flow.ts";

type Talker = "welcome" | "women" | "about" | "social" | "send";
export type Pick = "women" | "about" | "social" | Area | "menu" | "another" | "close" | "restart";

export type Msg =
  | { id: number; who: "me"; say: "hi" | Pick }
  /** `from` marca a primeira fala de um bloco: o celular mostra qual bloco respondeu. */
  | { id: number; who: "bot"; from?: Talker; say: "hello" | "help" | "pick" | "about" | "aboutLink" | "social" | "links" }
  | { id: number; who: "bot"; from?: Talker; say: "card"; area: Area }
  | { id: number; who: "note"; say: "ended" };

/** A consulta ao banco: o pedido saiu, a linha acendeu, os dados chegaram à ficha. */
export type Query = { area: Area; step: "asked" | "found" | "filled" };
export type Talk = { msgs: Msg[]; typing: boolean; picks: Pick[]; pressing: Pick | null; query: Query | null };
export const EMPTY: Talk = { msgs: [], typing: false, picks: [], pressing: null, query: null };

/** `load` é o que corre entre a ficha, o banco e o celular enquanto o balão espera em cima do bloco. */
export type Trip = { cable: true } | { from: NodeId; pick?: number; back?: boolean } | { load: "ask" | "data" | "reply"; pick: number };
export type Mover = {
  /** Leva o balão ou a carga pelo trecho; resolve quando chega. */
  travel: (trip: Trip) => Promise<void>;
  /** `jump`: já aparece no bloco, sem animação. */
  arrive: (node: NodeId, jump: boolean) => void;
};

type Draft = Msg extends infer M ? (M extends Msg ? Omit<M, "id"> : never) : never;

const MENU = ["women", "about", "social"] as const;
const PICKS: Record<Talker, readonly Pick[]> = {
  welcome: MENU,
  women: AREAS,
  about: ["menu", "close"],
  social: ["menu", "close"],
  send: ["another", "close"]
};
/** O que a página toca sozinha até alguém mexer. */
const SHOW: Pick[] = ["women", "astronomy", "close", "restart", "about", "menu", "social", "close", "restart"];

/** A conversa de um aplicativo. Só anda enquanto recebe `tick`: a dos celulares de trás fica parada. */
export class Conversation {
  private mover: Mover;
  private calm: boolean;
  private ahead: boolean;
  private show: (t: Talk) => void;
  private talk: Talk = EMPTY;
  private alive = true;
  private touched = false;
  private turn = 0;
  private nextId = 1;
  private pick: ((v: Pick) => void) | null = null;
  private waits = new Set<{ left: number; go: () => void }>();
  private auto: { left: number; go: () => void } | null = null;

  /** `ahead`: a conversa já nasce na primeira pergunta, pronta para quem trouxer o celular para a frente. */
  constructor(mover: Mover, calm: boolean, ahead: boolean, show: (t: Talk) => void) {
    this.mover = mover;
    this.calm = calm;
    this.ahead = ahead;
    this.show = show;
  }

  private get still() {
    return this.calm || this.ahead;
  }

  tick(dt: number) {
    for (const w of [...this.waits]) {
      w.left -= dt;
      if (w.left <= 0) {
        this.waits.delete(w);
        w.go();
      }
    }
  }

  stop() {
    this.alive = false;
    this.waits.clear();
  }

  /** Alguém chegou perto: a demonstração para e a vez passa a ser da pessoa. */
  touch() {
    if (this.touched) return;
    this.touched = true;
    if (this.auto) this.waits.delete(this.auto);
    this.auto = null;
    if (this.talk.pressing) this.set({ pressing: null });
  }

  choose(v: Pick) {
    this.touch();
    this.pick?.(v);
  }

  private set(patch: Partial<Talk>) {
    if (!this.alive) return;
    this.talk = { ...this.talk, ...patch };
    this.show(this.talk);
  }

  private later(ms: number, go: () => void) {
    const w = { left: ms, go };
    this.waits.add(w);
    return w;
  }

  private wait(ms: number): Promise<void> {
    return this.still ? Promise.resolve() : new Promise((go) => this.later(ms, go));
  }

  private go(trip: Trip): Promise<void> {
    return this.still ? Promise.resolve() : this.mover.travel(trip);
  }

  private add(m: Draft, typing = false) {
    this.set({ msgs: [...this.talk.msgs, { ...m, id: this.nextId++ } as Msg], typing: typing && !this.still });
  }

  private async bot(...list: Draft[]) {
    for (const m of list) {
      this.set({ typing: !this.still });
      await this.wait(320);
      this.add(m);
      await this.wait(160);
    }
  }

  private speak(at: Talker, area: Area, again: boolean): Promise<void> {
    if (at === "women") return this.bot({ who: "bot", from: at, say: "pick" });
    if (at === "send") return this.lookUp(area);
    if (at === "about") return this.bot({ who: "bot", from: at, say: "about" }, { who: "bot", say: "aboutLink" });
    if (at === "social") return this.bot({ who: "bot", from: at, say: "social" }, { who: "bot", say: "links" });
    return again ? this.bot({ who: "bot", from: at, say: "help" }) : this.bot({ who: "bot", from: at, say: "hello" }, { who: "bot", say: "help" });
  }

  /** A ficha não sabe de cor quem é a cientista: pergunta ao banco pela área e só então responde. */
  private async lookUp(area: Area) {
    const pick = AREAS.indexOf(area);
    this.set({ query: { area, step: "asked" } });
    await this.wait(180);
    await this.go({ load: "ask", pick });
    this.set({ query: { area, step: "found" } });
    await this.wait(620);
    await this.go({ load: "data", pick });
    this.set({ query: { area, step: "filled" } });
    await this.wait(200);
    await this.go({ load: "reply", pick });
    this.add({ who: "bot", from: "send", say: "card", area });
    await this.wait(160);
  }

  private async ask(picks: readonly Pick[]): Promise<Pick> {
    this.set({ picks: [...picks] });
    this.ahead = false;
    const v = await new Promise<Pick>((done) => {
      this.pick = done;
      if (this.calm || this.touched) return;
      const next = SHOW[this.turn % SHOW.length];
      this.auto = this.later(this.turn ? 3400 : 5000, () => {
        // A mão aparece em cima da opção antes do toque, para mostrar como se faz.
        this.set({ pressing: next });
        this.auto = this.later(900, () => done(next));
      });
    });
    this.turn++;
    this.pick = null;
    this.auto = null;
    this.set({ picks: [], pressing: null });
    return v;
  }

  async run() {
    await this.wait(300);
    while (this.alive) {
      this.set({ ...EMPTY });
      this.add({ who: "me", say: "hi" }, true);
      await this.go({ cable: true });
      await this.go({ from: "start" });
      await this.walk();
      await this.ask(["restart"]);
    }
  }

  private async walk() {
    let at: Talker = "welcome";
    let area: Area = "astronomy";
    for (let again = false; this.alive; ) {
      this.mover.arrive(at, this.still);
      await this.speak(at, area, again);
      const v = await this.ask(PICKS[at]);
      this.set({ query: null });
      this.add({ who: "me", say: v }, v !== "close");

      if (v === "close") {
        await this.go({ from: at });
        this.mover.arrive("end", this.still);
        return this.add({ who: "note", say: "ended" });
      }
      if (v === "menu") {
        await this.go({ from: "welcome", pick: MENU.indexOf(at as (typeof MENU)[number]), back: true });
        at = "welcome";
        again = true;
      } else if (v === "another") {
        await this.go({ from: "women", pick: AREAS.indexOf(area), back: true });
        at = "women";
      } else if (at === "women") {
        area = v as Area;
        await this.go({ from: "women", pick: AREAS.indexOf(area) });
        at = "send";
      } else {
        await this.go({ from: "welcome", pick: MENU.indexOf(v as (typeof MENU)[number]) });
        at = v as Talker;
      }
    }
  }
}
