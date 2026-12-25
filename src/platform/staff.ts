// Contas, cargos e times, como na tela Team de 2024. Aqui só há regras, sem tela.

/** No produto, cada permissão liberava uma tela. Responder, transferir e encerrar são daqui. */
export const PERMS = ["view", "reply", "transfer", "close", "flows", "bots", "team", "company"] as const;
export type Perm = (typeof PERMS)[number];
export const GROUPS: Perm[][] = [
  ["view", "reply", "transfer", "close"],
  ["flows", "bots"],
  ["team", "company"]
];
/** Sem ver a conversa, não há como mexer nela. */
const NEEDS_VIEW: Perm[] = ["reply", "transfer", "close"];

/** Sem nome próprio, o cargo e o time de exemplo seguem o idioma da tela. */
export type Role = { id: number; name?: string; about?: string; tone: string; can: Perm[] };
export type Member = { id: number; name: string; user: string; tone: string; role: number };
export type Team = { id: number; name?: string; about?: string; parent: number | null; people: number[] };
/** `made` numera o que é criado aqui: número de quem saiu não volta, porque as conversas ainda falam dele. */
export type Staff = { me: number; made: number; members: Member[]; roles: Role[]; teams: Team[] };

export const TONES = ["#ffa500", "#37e06b", "#b79bff", "#4fcbf7", "#ff8fbf", "#ffe14a", "#ff9f7a", "#c3cbd1"];

export const memberOf = (s: Staff, id: number | null | undefined) => s.members.find((m) => m.id === id);
export const roleOf = (s: Staff, member = s.me) => s.roles.find((r) => r.id === memberOf(s, member)?.role);
export const has = (r: Role | undefined, p: Perm) => !!r && r.can.includes(p) && (!NEEDS_VIEW.includes(p) || r.can.includes("view"));
export const can = (s: Staff, p: Perm, member = s.me) => has(roleOf(s, member), p);
export const needsView = (r: Role, p: Perm) => NEEDS_VIEW.includes(p) && !r.can.includes("view");
/** Sem ninguém que cuide da equipe, nenhuma permissão poderia voltar. */
export const isKept = (s: Staff) => s.members.some((m) => can(s, "team", m.id));

const patch = <T extends { id: number }>(all: T[], id: number, p: Partial<NoInfer<T>>) => all.map((x) => (x.id === id ? { ...x, ...p } : x));

// ---- Nomes
export const NAME = { min: 3, max: 30 };
export const clean = (name: string) => name.trim().replace(/\s+/g, " ").slice(0, NAME.max);
export const isName = (name: string) => clean(name).length >= NAME.min;
/** "Júlia Sá" vira "julia.sa", e o segundo igual vira "julia.sa2". */
export const userFor = (s: Staff, name: string) => {
  const base = name.normalize("NFD").replace(/[^a-zA-Z0-9 ]/g, "").trim().toLowerCase().split(/\s+/).join(".") || "pessoa";
  let user = base;
  for (let n = 2; s.members.some((m) => m.user === user); n++) user = `${base}${n}`;
  return user;
};

// ---- Pessoas
export const addMember = (s: Staff, name: string, role: number): Staff => {
  return { ...s, made: s.made + 1, members: [...s.members, { id: s.made, name: clean(name), user: userFor(s, clean(name)), tone: TONES[s.members.length % TONES.length], role }] };
};
export const patchMember = (s: Staff, id: number, p: Partial<Pick<Member, "name" | "tone" | "role">>): Staff => ({ ...s, members: patch(s.members, id, p) });
/** Quem está usando a conta não sai por ela mesma. */
export const removeMember = (s: Staff, id: number): Staff => (id === s.me ? s : { ...s, members: s.members.filter((m) => m.id !== id), teams: s.teams.map((t) => ({ ...t, people: t.people.filter((x) => x !== id) })) });

// ---- Cargos
export const peopleIn = (s: Staff, role: number) => s.members.filter((m) => m.role === role);
export const addRole = (s: Staff, name: string): Staff => {
  return { ...s, made: s.made + 1, roles: [...s.roles, { id: s.made, name, about: "", tone: TONES[(s.roles.length + 3) % TONES.length], can: ["view"] }] };
};
export const patchRole = (s: Staff, id: number, p: Partial<Omit<Role, "id">>): Staff => ({ ...s, roles: patch(s.roles, id, p) });
export const allow = (s: Staff, id: number, p: Perm, on: boolean): Staff => ({ ...s, roles: s.roles.map((r) => (r.id === id ? { ...r, can: PERMS.filter((x) => (x === p ? on : r.can.includes(x))) } : r)) });
export const removeRole = (s: Staff, id: number): Staff => (peopleIn(s, id).length ? s : { ...s, roles: s.roles.filter((r) => r.id !== id) });

// ---- Times
export const childrenOf = (s: Staff, id: number | null) => s.teams.filter((t) => t.parent === id);
export const teamsOf = (s: Staff, member: number) => s.teams.filter((t) => t.people.includes(member));
const isUnder = (s: Staff, id: number, above: number): boolean => {
  const t = s.teams.find((x) => x.id === id);
  return !!t && t.parent !== null && (t.parent === above || isUnder(s, t.parent, above));
};
/** Quem pode ser pai de um time: nem ele mesmo, nem um time que está embaixo dele. */
export const parentsFor = (s: Staff, id: number | null) => s.teams.filter((t) => id === null || (t.id !== id && !isUnder(s, t.id, id)));
export const saveTeam = (s: Staff, id: number | null, t: Omit<Team, "id">): Staff => {
  const parent = parentsFor(s, id).some((x) => x.id === t.parent) ? t.parent : null;
  if (id === null) return { ...s, made: s.made + 1, teams: [...s.teams, { ...t, parent, id: s.made }] };
  return { ...s, teams: patch(s.teams, id, { ...t, parent }) };
};
/** Os subtimes sobem um degrau. */
export const removeTeam = (s: Staff, id: number): Staff => {
  const up = s.teams.find((t) => t.id === id)?.parent ?? null;
  return { ...s, teams: s.teams.filter((t) => t.id !== id).map((t) => (t.parent === id ? { ...t, parent: up } : t)) };
};
