// Regras de contas, cargos, times e horário, sem navegador: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { awayIn, clock, COMPANY, dayParts, fillOpens, withCompany } from "../src/platform/company.ts";
import { STAFF } from "../src/platform/data.ts";
import type { Staff } from "../src/platform/staff.ts";
import * as S from "../src/platform/staff.ts";
import { SAMPLES } from "../src/platform/studio/samples.ts";

const [MARINA, CAIO, LIVIA, TEO] = [0, 1, 2, 3];
const [ADMIN, SUPPORT, BOTS, OBSERVER] = [0, 1, 2, 3];
const allowed = (s: Staff, who: number) => S.PERMS.filter((p) => S.can(s, p, who));

test("cada conta de exemplo só pode o que o cargo diz", () => {
  assert.deepEqual(allowed(STAFF, MARINA), [...S.PERMS]);
  assert.deepEqual(allowed(STAFF, CAIO), ["view", "reply", "transfer", "close"]);
  assert.deepEqual(allowed(STAFF, LIVIA), ["view", "flows", "bots"]);
  assert.deepEqual(allowed(STAFF, TEO), ["view"]);
});

test("ligar e desligar cada permissão muda só ela", () => {
  for (const p of S.PERMS.filter((x) => x !== "view")) {
    const on = S.allow(STAFF, OBSERVER, p, true);
    assert.deepEqual(allowed(on, TEO), S.PERMS.filter((x) => x === "view" || x === p));
    assert.deepEqual(allowed(S.allow(on, OBSERVER, p, false), TEO), ["view"]);
    assert.deepEqual(allowed(on, CAIO), allowed(STAFF, CAIO), "outro cargo não muda");
  }
});

test("sem ver a conversa não dá para mexer nela, e o resto volta quando a visão volta", () => {
  const blind = S.allow(STAFF, SUPPORT, "view", false);
  assert.deepEqual(allowed(blind, CAIO), []);
  assert.ok(S.needsView(blind.roles[SUPPORT], "reply"));
  assert.ok(!S.needsView(blind.roles[SUPPORT], "flows"));
  assert.deepEqual(allowed(S.allow(blind, SUPPORT, "view", true), CAIO), allowed(STAFF, CAIO));
});

test("a equipe nunca fica sem quem cuide dela", () => {
  assert.ok(S.isKept(STAFF));
  assert.ok(!S.isKept(S.allow(STAFF, ADMIN, "team", false)));
  assert.ok(!S.isKept(S.patchMember(STAFF, MARINA, { role: OBSERVER })));
  const two = S.patchMember(STAFF, CAIO, { role: ADMIN });
  assert.ok(S.isKept(S.patchMember(two, MARINA, { role: OBSERVER })));
  assert.ok(!S.isKept(S.removeMember({ ...STAFF, me: CAIO }, MARINA)));
});

test("pessoa nova recebe usuário próprio, e quem sai leva o lugar nos times", () => {
  let s = S.addMember(STAFF, "  Téo   Martins ", SUPPORT);
  const twin = s.members[s.members.length - 1];
  assert.deepEqual([twin.name, twin.user, twin.role], ["Téo Martins", "teo.martins2", SUPPORT]);
  assert.equal(S.userFor(s, "李雷"), "pessoa");
  assert.ok(!S.isName("Jo ") && S.isName("Ana"));
  s = S.removeMember(s, CAIO);
  assert.ok(!s.members.some((m) => m.id === CAIO) && !s.teams.some((t) => t.people.includes(CAIO)));
  assert.equal(S.removeMember(s, s.me), s, "a conta em uso fica");
  const id = S.addMember(S.removeMember(s, twin.id), "Bia Reis", 1).members.at(-1)!.id;
  assert.notEqual(id, twin.id, "o número de quem saiu não volta");
});

test("cargo com gente não some, cargo novo só vê", () => {
  assert.equal(S.removeRole(STAFF, SUPPORT), STAFF);
  const s = S.addRole(STAFF, "Plantão");
  const role = s.roles.at(-1)!;
  assert.deepEqual(role.can, ["view"]);
  assert.equal(S.removeRole(s, role.id).roles.length, STAFF.roles.length);
});

test("times: sem volta em círculo, e os subtimes sobem quando o pai sai", () => {
  const team = { name: "Banho", about: "", people: [CAIO] };
  let s = S.saveTeam(STAFF, null, { ...team, parent: 1 });
  const id = s.teams.at(-1)!.id;
  assert.ok(!S.parentsFor(s, 0).some((t) => [0, 1, id].includes(t.id)), "nem ele nem quem está embaixo");
  assert.equal(S.saveTeam(s, 0, { ...team, parent: id }).teams.find((t) => t.id === 0)!.parent, null);
  s = S.removeTeam(s, 1);
  assert.equal(s.teams.find((t) => t.id === id)!.parent, 0);
  assert.deepEqual(S.teamsOf(s, CAIO).map((t) => t.id), [0, 3, id]);
});

test("horário por extenso e o dia em pedaços", () => {
  assert.deepEqual(["09:00", "18:30", "00:00", "12:05"].map((t) => clock("pt", t)), ["9h", "18h30", "0h", "12h05"]);
  assert.deepEqual(["09:00", "18:30", "00:00", "12:05"].map((t) => clock("en", t)), ["9 am", "6:30 pm", "12 am", "12:05 pm"]);
  const open = (opens: string, closes: string) => dayParts({ opens, closes }).map((x) => [x.open, x.from * 24, x.to * 24]);
  assert.deepEqual(open("06:00", "18:00"), [[false, 0, 6], [true, 6, 18], [false, 18, 24]]);
  assert.deepEqual(open("18:00", "03:00"), [[true, 0, 3], [false, 3, 18], [true, 18, 24]], "vira a noite");
  assert.deepEqual(open("00:00", "12:00"), [[true, 0, 12], [false, 12, 24]]);
  assert.deepEqual(open("08:00", "08:00"), [[false, 0, 24]], "nunca abre");
});

test("horário e mensagem de Configurações chegam ao fluxo de fora do horário", () => {
  for (const lang of ["pt", "en"] as const) {
    const flow = SAMPLES[lang][2];
    const plain = withCompany(flow, COMPANY, lang);
    assert.deepEqual(plain, flow, "o padrão é o próprio fluxo pronto");
    const late = withCompany(flow, { ...COMPANY, opens: "18:30" }, lang);
    assert.equal(withCompany(flow, { ...COMPANY, opens: "18:30" }, lang === "pt" ? "en" : "pt").vars.find((v) => v.linked)!.start, clock(lang, "18:30"), "a hora segue o idioma do fluxo");
    assert.equal(late.vars.find((v) => /^(abre|opens)$/.test(v.name))!.start, clock(lang, "18:30"));
    // Escrita num idioma, a mensagem continua certa no outro.
    const said = withCompany(flow, { ...COMPANY, away: "Volte às {{abre}}!" }, lang);
    assert.equal(awayIn(said), lang === "pt" ? "Volte às {{abre}}!" : "Volte às {{opens}}!");
  }
  const flow = SAMPLES.pt[2];
  const bare = { ...flow, vars: [], blocks: flow.blocks.filter((b) => b.id !== "closed") };
  assert.deepEqual(withCompany(bare, { ...COMPANY, away: "Oi" }, "pt").blocks, bare.blocks, "bloco apagado não volta");
  assert.equal(awayIn(withCompany({ ...flow, vars: [] }, { ...COMPANY, away: "Às {{abre}}" }, "pt")), "Às 10h");
  assert.equal(fillOpens("Às {{ abre }} ou {{opens}}", "9h"), "Às 9h ou 9h");
});
