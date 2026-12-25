// O fluxo da abertura, sem navegador: desenho dos blocos e consulta ao banco. npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { AREAS } from "../src/lib/copy.ts";
import type { Layout, NodeId, P, Seg } from "../src/lib/flow.ts";
import { along, edgeSegs, nodeHeight, replySegs, TALL, viewOf, WIDE } from "../src/lib/flow.ts";
import type { Pick, Talk, Trip } from "../src/lib/talk.ts";
import { Conversation } from "../src/lib/talk.ts";

const places = (l: Layout) => Object.fromEntries(Object.entries(l.nodes).map(([id, n]) => [id, [n.x, n.y]])) as Record<NodeId, P>;
const box = (id: NodeId, l: Layout) => {
  const { x, y, w } = l.nodes[id];
  const h = nodeHeight(id, l);
  return { l: x - w / 2, r: x + w / 2, t: y - h / 2, b: y + h / 2 };
};

for (const l of [WIDE, TALL]) {
  test(`${l.name}: nenhum bloco encosta no outro`, () => {
    const ids = Object.keys(l.nodes) as NodeId[];
    for (const [i, a] of ids.entries())
      for (const b of ids.slice(i + 1)) {
        const [p, q] = [box(a, l), box(b, l)];
        assert.ok(p.r + 8 < q.l || q.r + 8 < p.l || p.b + 8 < q.t || q.b + 8 < p.t, `${a} e ${b}`);
      }
  });

  test(`${l.name}: a resposta sai da ficha e chega ao celular sem pular`, () => {
    const pos = places(l);
    const segs = new Map<string, Seg[]>(l.edges.map((e) => [e.id, edgeSegs(e, pos, l)]));
    segs.set("cable", l.cable(pos.start));
    for (const i of AREAS.keys()) {
      const way = replySegs(i, segs, pos, l);
      for (const [k, s] of way.entries()) if (k) assert.ok(Math.hypot(s[0][0] - way[k - 1][3][0], s[0][1] - way[k - 1][3][1]) <= 1);
      const [x, y] = along(way, 0);
      const f = box("send", l);
      assert.ok(x >= f.l - 1 && x <= f.r && y >= f.t && y <= f.b);
      const end = along(way, 1);
      const cam = viewOf("send", pos);
      assert.ok(l.compact ? end[1] < cam[1] - l.H / 2 : end[0] === l.cable(pos.start)[0][0][0]);
    }
  });
}

test("no celular, a ficha e o banco cabem juntos na janela", () => {
  const [cx, cy] = viewOf("send", places(TALL));
  for (const id of ["send", "db"] as const) {
    const b = box(id, TALL);
    assert.ok(b.l >= cx - TALL.W / 2 + 8 && b.r <= cx + TALL.W / 2 - 8 && b.t >= cy - TALL.H / 2 + 8 && b.b <= cy + TALL.H / 2 - 8, id);
  }
});

/** Conversa com o relógio na mão: anota o que viaja e o que aparece, na ordem. */
const listen = (calm = false) => {
  const log: string[] = [];
  let now: Talk;
  const talk = new Conversation(
    { travel: async (t: Trip) => void log.push("load" in t ? `${t.load} ${AREAS[t.pick]}` : "cable" in t ? "cable" : `${t.from}${t.back ? " volta" : ""}`), arrive: (n) => void log.push(`em ${n}`) },
    calm,
    false,
    (t) => {
      const card = t.msgs.at(-1);
      if (t.query && t.query.step !== now?.query?.step) log.push(t.query.step);
      if (card?.who === "bot" && card.say === "card" && card !== now?.msgs.at(-1)) log.push(`ficha ${card.area}`);
      now = t;
    }
  );
  const until = async (ok: () => boolean) => {
    for (let i = 0; i < 500 && !ok(); i++) {
      talk.tick(calm ? 0 : 20);
      await new Promise((go) => setImmediate(go));
    }
    assert.ok(ok(), "a conversa parou");
  };
  const choose = async (v: Pick) => {
    await until(() => now?.picks.includes(v));
    talk.choose(v);
    await until(() => !now.picks.includes(v) || now.msgs.at(-1)?.who === "note");
  };
  void talk.run();
  return { log, talk, until, choose, now: () => now };
};

test("a ficha pergunta ao banco pela área, e a cientista só aparece quando os dados voltam", async () => {
  const s = listen();
  await s.choose("women");
  await s.choose("physics");
  await s.until(() => s.now().picks.includes("another"));
  assert.deepEqual(s.log.slice(s.log.indexOf("em send")), ["em send", "asked", "ask physics", "found", "data physics", "filled", "reply physics", "ficha physics"]);
  assert.deepEqual(s.now().query, { area: "physics", step: "filled" });

  await s.choose("another");
  assert.equal(s.now().query, null, "ao sair da ficha, o bloco volta às variáveis");
  await s.choose("math");
  await s.until(() => s.now().picks.includes("close"));
  assert.equal(s.log.at(-1), "ficha math");
  s.talk.stop();
});

test("com movimento reduzido, nada viaja e o resultado é o mesmo", async () => {
  const s = listen(true);
  await s.choose("women");
  await s.choose("biology");
  await s.until(() => s.now().picks.includes("another"));
  assert.ok(!s.log.some((x) => /^(ask |data |reply |cable)/.test(x)));
  assert.deepEqual(s.now().query, { area: "biology", step: "filled" });
  s.talk.stop();
});
