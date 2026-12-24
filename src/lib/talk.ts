import type { Area } from "./copy";
import { AREAS } from "./copy";
import type { Ch, NodeId } from "./flow";

export type Msg =
  | { id: number; who: "me"; say: "hi" | "restart" | NodeId | Area }
  | { id: number; who: "bot"; say: "hello" | "help" | "pick" | "about" | "aboutLink" | "social" | "links" }
  | { id: number; who: "bot"; say: "card"; area: Area }
  | { id: number; who: "note"; say: "ended" };

export type Options = { of: "welcome" | "women" | "leaf"; picks: string[] };
export type Talk = { msgs: Msg[]; typing: boolean; options: Options | null };
export const EMPTY: Talk = { msgs: [], typing: false, options: null };

export type Mover = {
  /** Leva o balão da pessoa pelo trecho; resolve quando ele chega. */
  travel: (ch: Ch, part: { cable: true } | { from: NodeId; pick?: number }) => Promise<void>;
  arrive: (ch: Ch, node: NodeId) => void;
};

type Draft = Msg extends infer M ? (M extends Msg ? Omit<M, "id"> : never) : never;

const WELCOME: NodeId[] = ["women", "about", "social"];
// O que cada pessoa escolhe quando ninguém mexe: três ramos diferentes ao mesmo tempo.
const PLANS: Record<Ch, string[][]> = {
  0: [["women", "astronomy"], ["social"], ["women", "biology"]],
  1: [["about"], ["women", "math"], ["social"]],
  2: [["women", "physics"], ["about"], ["women", "chemistry"]]
};
const FIRST_WAIT: Record<Ch, number> = { 0: 300, 1: 1100, 2: 2100 };

let nextId = 1;

/** Uma pessoa conversando com o robô, em laço. Para sozinha quando a cena sai da tela. */
export class Person {
  private talk: Talk = EMPTY;
  private alive = true;
  private touched = false;
  private pick: ((v: string) => void) | null = null;
  private waits = new Set<{ left: number; go: () => void }>();

  constructor(private ch: Ch, private mover: Mover, private calm: boolean, private show: (t: Talk) => void) {}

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

  choose(v: string) {
    this.touched = true;
    this.pick?.(v);
  }

  private set(patch: Partial<Talk>) {
    if (!this.alive) return;
    this.talk = { ...this.talk, ...patch };
    this.show(this.talk);
  }

  private wait(ms: number): Promise<void> {
    if (this.calm) return Promise.resolve();
    return new Promise((go) => this.waits.add({ left: ms, go }));
  }

  private add(m: Draft) {
    this.set({ msgs: [...this.talk.msgs, { ...m, id: nextId++ } as Msg].slice(-9), typing: false });
  }

  private async bot(...list: Draft[]) {
    for (const m of list) {
      this.set({ typing: !this.calm });
      await this.wait(620);
      this.add(m);
      await this.wait(260);
    }
  }

  private async ask(options: Options, auto: string, ms: number): Promise<string> {
    this.set({ options });
    const answer = await new Promise<string>((done) => {
      this.pick = done;
      if (!this.calm) this.waits.add({ left: this.touched ? 16000 : ms, go: () => { this.touched = false; done(auto); } });
    });
    this.pick = null;
    this.waits.clear();
    this.set({ options: null });
    return answer;
  }

  async run() {
    await this.wait(FIRST_WAIT[this.ch]);
    for (let turn = 0; this.alive; turn++) {
      const plan = PLANS[this.ch][turn % 3];
      this.set({ msgs: [], typing: false, options: null });
      this.add({ who: "me", say: "hi" });
      await this.mover.travel(this.ch, { cable: true });
      await this.mover.travel(this.ch, { from: "start" });

      this.mover.arrive(this.ch, "welcome");
      await this.bot({ who: "bot", say: "hello" }, { who: "bot", say: "help" });
      // Sem movimento, a cena abre já montada, cada pessoa num ponto do fluxo.
      const jump = this.calm && turn === 0;
      let leaf = (jump ? plan[0] : await this.ask({ of: "welcome", picks: WELCOME }, plan[0], 2600)) as NodeId;
      this.add({ who: "me", say: leaf });
      await this.mover.travel(this.ch, { from: "welcome", pick: WELCOME.indexOf(leaf) });
      this.mover.arrive(this.ch, leaf);

      if (leaf === "women") {
        await this.bot({ who: "bot", say: "pick" });
        const area = (jump && this.ch === 0 ? plan[1] : await this.ask({ of: "women", picks: AREAS }, plan[1] ?? "astronomy", 2600)) as Area;
        this.add({ who: "me", say: area });
        await this.mover.travel(this.ch, { from: "women", pick: AREAS.indexOf(area) });
        leaf = "send";
        this.mover.arrive(this.ch, leaf);
        await this.bot({ who: "bot", say: "card", area });
      } else if (leaf === "about") {
        await this.bot({ who: "bot", say: "about" }, { who: "bot", say: "aboutLink" });
      } else {
        await this.bot({ who: "bot", say: "social" }, { who: "bot", say: "links" });
      }

      await this.wait(this.touched ? 3200 : 2200);
      await this.mover.travel(this.ch, { from: leaf });
      this.mover.arrive(this.ch, "end");
      this.add({ who: "note", say: "ended" });
      await this.ask({ of: "leaf", picks: ["restart"] }, "restart", 3400);
    }
  }
}
