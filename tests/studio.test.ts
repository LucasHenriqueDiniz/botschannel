// Regras do editor e do emulador, sem navegador: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Card, Flow } from "../src/platform/studio/flow.ts";
import * as F from "../src/platform/studio/flow.ts";
import { SAMPLES } from "../src/platform/studio/samples.ts";
import type { TalkWords } from "../src/platform/studio/talk.ts";
import { match, Talk } from "../src/platform/studio/talk.ts";

const words: TalkWords = {
  unknown: "NAO ENTENDI",
  number: "SO NUMERO",
  boolean: "SIM OU NAO",
  yes: "sim",
  no: "não",
  ended: "FIM",
  loop: "VOLTAS",
  gone: "SUMIU",
  skipped: (n) => `PULOU ${n}`,
  stopped: (n) => `PAROU ${n}`,
  stoppedOption: (n) => `SOLTA ${n}`
};
/** Conversa de verdade, sem as pausas: `box.flow` pode mudar no meio, como na tela. */
const open = (flow: Flow) => {
  const box = { flow };
  const waited: number[] = [];
  const talk = new Talk(() => box.flow, () => words, () => {}, async (ms) => void waited.push(ms));
  const rest = async () => {
    for (let i = 0; i < 400; i++) await Promise.resolve();
  };
  return {
    box,
    talk,
    waited,
    start: async () => (talk.start("oi"), rest()),
    send: async (s: string) => (talk.send(s), rest()),
    pick: async (text: string) => {
      const e = talk.state.log.findLast((x) => x.kind === "ask" && x.open);
      assert.ok(e?.kind === "ask", `sem pergunta aberta para "${text}"`);
      const live = F.optionsOf(F.blockOf(box.flow, e.block)!.cards.find((c) => c.id === e.card.id)!);
      const o = live.find((x) => x.text === text);
      assert.ok(o, `"${text}" não está em ${live.map((x) => x.text)}`);
      talk.choose(o);
      await rest();
    },
    said: () => talk.state.log.filter((e) => e.who !== "me").map((e) => (e.kind === "ask" ? `? ${e.card.options.map((o) => o.text).join("/")}` : `${e.text}`))
  };
};
const block = (f: Flow, title: string) => f.blocks.find((b) => b.title === title)!;

test("os três fluxos prontos chegam ao fim por todos os caminhos, nos dois idiomas", async () => {
  for (const flow of [...SAMPLES.pt, ...SAMPLES.en]) {
    const loose = flow.blocks.flatMap((b) => F.outsOf(b).filter((out) => out !== F.OUT && !F.edgeFrom(flow, b.id, out)));
    for (const e of flow.edges) assert.ok(F.blockOf(flow, e.from) && F.blockOf(flow, e.to), `fio perdido em ${flow.name}: ${F.edgeKey(e)}`);
    for (const c of flow.blocks.flatMap((b) => b.cards)) {
      if ("save" in c && c.save) assert.ok(flow.vars.some((v) => v.name === c.save), `${flow.name}: variável ${c.save}`);
      for (const [, name] of JSON.stringify(c).matchAll(/\{\{(.+?)\}\}/g)) assert.ok(flow.vars.some((v) => v.name === name), `${flow.name}: {{${name}}}`);
    }
    // Caminha por todas as opções, sempre pela menos usada.
    const used = new Map<string, number>();
    for (let round = 0; round < 18; round++) {
      const t = open(flow);
      await t.start();
      for (let step = 0; step < 60 && t.talk.state.status === "running"; step++) {
        const ask = t.talk.state.log.findLast((x) => x.kind === "ask" && x.open);
        if (ask?.kind === "ask") {
          const times = (id: string) => used.get(id) ?? 0;
          const o = ask.card.options.reduce((a, b) => (times(b.id) < times(a.id) ? b : a));
          used.set(o.id, times(o.id) + 1);
          await t.pick(o.text);
        } else await t.send("4815");
      }
      assert.equal(t.said().at(-1), "FIM", `${flow.name}: ${t.said().join(" | ")}`);
      assert.ok(!t.said().join().includes("{{"), `${flow.name}: variável vazia em ${t.said()}`);
    }
    const options = flow.blocks.flatMap((b) => b.cards.flatMap(F.optionsOf)).map((o) => o.id);
    assert.deepEqual(options.filter((o) => !used.has(o)), [], `${flow.name}: opção nunca visitada`);
    // A única pergunta sem fios segue pela saída de baixo.
    assert.ok(loose.length === 0 || loose.length === 3, `${flow.name}: ${loose}`);
  }
});

test("montar do zero, conversar, mudar uma opção no meio e ver a conversa mudar", async () => {
  let f = F.emptyFlow("Meu fluxo");
  let hi: string, yes: string;
  [f, hi] = F.addAfter(f, { title: "Oi", cards: [{ id: "a", type: "message", message: "Olá, {{nome}}!" }] }, F.START);
  assert.equal(F.edgeFrom(f, F.START, F.OUT)?.to, hi);
  assert.equal(F.edgeFrom(f, hi, F.OUT)?.to, F.END, "o que vinha depois continua depois");
  f = F.setVar(f, { name: "nome", type: "string", description: "", start: "" });
  f = F.patchBlock(f, hi, { cards: [{ id: "n", type: "capture", message: "Seu nome?", save: "nome" }, ...F.blockOf(f, hi)!.cards] });
  f = F.addCard(f, hi, { id: "q", type: "singleChoice", message: "Quer?", options: [], save: "" });
  f = F.addOption(f, hi, "q", "Sim");
  f = F.addOption(f, hi, "q", "Não");
  const [sim] = F.optionsOf(F.blockOf(f, hi)!.cards[2]);
  [f, yes] = F.addAfter(f, { title: "Aceitou", cards: [{ id: "b", type: "message", message: "Oba!" }] }, hi, sim.id);
  const t = open(f);
  await t.start();
  assert.deepEqual(t.said(), ["Seu nome?"]);
  await t.send("Bia");
  assert.deepEqual(t.said().slice(1), ["Olá, Bia!", "? Sim/Não"]);
  // Com a pergunta aberta, a pessoa muda a opção e a resposta do bloco seguinte.
  t.box.flow = F.patchOption(t.box.flow, hi, "q", sim.id, "Quero");
  t.box.flow = F.patchCard(t.box.flow, yes, "b", { message: "Fechado, {{nome}}!" });
  await t.pick("Quero");
  assert.equal(t.said().at(-1), "PAROU Aceitou", "bloco novo ainda está solto");
  assert.equal(t.said().at(-2), "Fechado, Bia!");
  assert.equal(t.talk.state.here?.block, yes);
  t.box.flow = F.link(t.box.flow, yes, F.OUT, F.END);
  await t.send("oi de novo");
  assert.ok(t.said().includes("PULOU nome"), "não pergunta de novo o que já sabe");
  await t.send("quero sim");
  assert.equal(t.said().at(-1), "FIM");
  await t.start();
  assert.deepEqual(t.said(), ["Seu nome?"], "recomeçar esquece as respostas");
});

test("resposta fora do esperado", async () => {
  const t = open(SAMPLES.pt[1]);
  await t.start();
  await t.send("quero uma pizza");
  assert.deepEqual(t.said().slice(-2), ["NAO ENTENDI", "? Meu pedido/Troca/Medidas"]);
  await t.send("PEDIDO");
  assert.equal(t.said().at(-2), "NAO ENTENDI", "palavra do meio da opção não basta");
  await t.send("1");
  assert.equal(t.said().at(-1), "Qual é o número do pedido?");
  await t.send("não sei");
  assert.equal(t.said().at(-1), "SO NUMERO");
  await t.send("é o 4815, acho");
  assert.ok(t.said().includes("Vou procurar o 4815. Um instante…"));
  assert.ok(t.waited.includes(2000), "o card de espera espera");
  assert.equal(t.talk.state.vars.pedido, "4815");
});

test("escolher escrevendo", () => {
  const o = ["Banho", "Banho e tosa", "Vacina", "Sábado, 10h"].map((text, i) => ({ id: `${i}`, text }));
  assert.equal(match("banho", o)?.id, "0");
  assert.equal(match("BANHO E TOSA!", o)?.id, "1");
  assert.equal(match("sabado", o)?.id, "3");
  assert.equal(match("3", o)?.id, "2");
  assert.equal(match("quero a vacina hoje", o)?.id, "2");
  for (const s of ["9", "", "??", "va", "gato"]) assert.equal(match(s, o), undefined, s);
});

test("tirar opção, card ou bloco leva os fios junto", () => {
  const f = SAMPLES.pt[0];
  const menu = block(f, "Serviços");
  const without = F.removeOption(f, menu.id, menu.cards[0].id, "s.2");
  assert.equal(without.edges.length, f.edges.length - 1);
  assert.equal(F.edgeFrom(without, menu.id, "s.3")?.to, "team", "as outras continuam ligadas");
  assert.equal(F.removeCard(f, menu.id, menu.cards[0].id).edges.length, f.edges.length - 4);
  const gone = F.removeBlock(f, "when");
  assert.ok(gone.edges.every((e) => e.from !== "when" && e.to !== "when"));
  assert.equal(F.removeBlock(f, F.START), f);
  assert.equal(F.link(f, "hi", F.OUT, F.START).edges.some((e) => e.to === F.START), false);
});

test("fio com uma das pontas apagada não entra no fluxo", () => {
  const f = SAMPLES.pt[0];
  const [one, two] = f.blocks.filter((b) => b.kind === "block").map((b) => b.id);
  assert.ok(F.edgeFrom(F.link(f, one, F.OUT, two), one, F.OUT));
  assert.equal(F.removeBlock(f, one).edges.length, F.link(F.removeBlock(f, one), one, F.OUT, two).edges.length);
  assert.equal(F.link(f, one, "opção que saiu", two).edges.length, f.edges.length);
  assert.equal(F.edgeFrom(F.link(f, one, F.OUT, "bloco que saiu"), one, F.OUT), undefined);
});

test("duplicar copia cards, opções e destinos, sem dividir ids", () => {
  const f = SAMPLES.pt[0];
  const [g, copy] = F.duplicateBlock(f, "services");
  const [a, b] = [F.blockOf(f, "services")!, F.blockOf(g, copy)!];
  const outs = F.outsOf(b).slice(0, -1);
  assert.equal(outs.length, 4);
  assert.ok(outs.every((o) => !F.outsOf(a).includes(o)));
  assert.deepEqual(outs.map((o) => F.edgeFrom(g, copy, o)?.to), ["when", "when", "vaccine", "team"]);
  assert.ok(g.blocks.every((x) => x === b || Math.abs(x.x - b.x) >= F.WIDTH || x.y + F.tall(x) <= b.y || b.y + F.tall(b) <= x.y), "não cai em cima de outro");
});

test("variáveis: renomear acompanha os textos e as regras do nome", () => {
  const f = SAMPLES.pt[0];
  const g = F.setVar(f, { ...f.vars[0], name: "bicho" }, "pet");
  assert.ok(!JSON.stringify(g.blocks).includes("{{pet}}"));
  assert.equal((block(g, "Boas-vindas").cards[1] as Extract<Card, { type: "capture" }>).save, "bicho");
  assert.equal((F.removeVar(g, "bicho").blocks.find((b) => b.id === "hi")!.cards[1] as Extract<Card, { type: "capture" }>).save, "");
  const v = { name: "idade", type: "number" as const, description: "", start: "" };
  assert.equal(F.faultOf(f, v), null);
  assert.equal(F.faultOf(f, { ...v, name: "id" }), "short");
  assert.equal(F.faultOf(f, { ...v, name: "pet" }), "taken");
  assert.equal(F.faultOf(f, { ...v, start: "dez" }), "number");
  assert.equal(F.faultOf(f, { ...v, type: "boolean", start: "talvez" }), "boolean");
});

test("trocar a variável enquanto a pessoa responde guarda na nova", async () => {
  const [f, id] = F.addAfter(F.setVar(F.emptyFlow("x"), { name: "constructor", type: "string", description: "", start: "" }), { title: "Nome", cards: [{ id: "c", type: "capture", message: "Nome? {{constructor}}", save: "constructor" }] }, F.START);
  const t = open(f);
  await t.start();
  assert.deepEqual(t.said(), ["Nome? {{constructor}}"]);
  t.box.flow = F.patchCard(F.setVar(f, { name: "nome", type: "string", description: "", start: "" }), id, "c", { save: "nome" });
  await t.send("Bia");
  assert.deepEqual(t.talk.state.vars, { nome: "Bia" });
});

test("fluxo que dá voltas sem perguntar nada para sozinho", async () => {
  let f = F.emptyFlow("");
  const ids: string[] = [];
  for (const title of ["um", "dois"]) {
    const [g, id] = F.addBlock(f, { title, cards: [{ id: title, type: "message", message: title }] }, 0, 0);
    f = g;
    ids.push(id);
  }
  f = F.link(F.link(F.link(f, F.START, F.OUT, ids[0]), ids[0], F.OUT, ids[1]), ids[1], F.OUT, ids[0]);
  const t = open(f);
  await t.start();
  assert.equal(t.said().at(-1), "VOLTAS");
  assert.equal(t.talk.state.status, "ended");
});

test("apagar o bloco que está falando encerra a conversa", async () => {
  const t = open(SAMPLES.pt[1]);
  await t.start();
  const live = t.box.flow;
  t.box.flow = F.removeBlock(live, "ask");
  t.talk.send("Troca");
  for (let i = 0; i < 200; i++) await Promise.resolve();
  assert.equal(t.said().at(-1), "SUMIU");
});

test("recomeçar no meio cala a conversa antiga", async () => {
  const t = open(SAMPLES.pt[2]);
  t.talk.start("oi");
  t.talk.start("oi");
  await t.send("");
  assert.equal(t.said().filter((s) => s.startsWith("Oi! A pizzaria")).length, 1);
});
