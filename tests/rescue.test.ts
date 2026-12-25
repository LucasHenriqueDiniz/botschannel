import assert from "node:assert/strict";
import { test } from "node:test";
import { RESCUE } from "../src/rescue/copy.ts";
import { EVERYONE, PEOPLE, search } from "../src/rescue/people.ts";

const names = (f: Partial<typeof EVERYONE>) => search({ ...EVERYONE, ...f }).map((p) => p.name);

test("sem filtro, a busca mostra todos", () => assert.equal(names({}).length, PEOPLE.length));

test("o nome vale sem acento, sem maiúscula e pela metade", () => {
  assert.deepEqual(names({ name: "tomas" }), ["Tomás"]);
  assert.deepEqual(names({ name: " ELOI " }), ["Elói"]);
  assert.deepEqual(names({ name: "al" }), ["Alzira", "Dalva"]);
});

test("cidade, idade e situação se somam", () => {
  assert.ok(search({ ...EVERYONE, city: 1, status: "found" }).every((p) => p.city === 1 && p.status === "found"));
  assert.deepEqual(names({ city: 1, age: 1, status: "found" }), ["Vicente"]);
  assert.deepEqual(names({ name: "zzz" }), []);
});

test("cada pessoa cai em uma faixa de idade só, e ninguém é menor de idade", () => {
  assert.equal([0, 1, 2].flatMap((age) => names({ age })).length, PEOPLE.length);
  assert.ok(PEOPLE.every((p) => p.age >= 18));
});

test("os dois idiomas têm as mesmas cidades, horários e falas", () => {
  assert.equal(RESCUE.en.cities.length, RESCUE.pt.cities.length);
  assert.equal(RESCUE.en.days.length, RESCUE.pt.days.length);
  for (const p of PEOPLE) {
    assert.ok(RESCUE.pt.cities[p.city], p.name);
    assert.equal(p.en.say.length, p.pt.say.length, p.name);
    assert.equal(Boolean(p.en.shelter), Boolean(p.pt.shelter), p.name);
    assert.equal(Boolean(p.pt.shelter), p.status === "found", p.name);
  }
});
