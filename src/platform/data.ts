import type { Ch } from "../lib/flow";
import type { Staff } from "./staff.ts";

// Tudo aqui é fictício: pessoas, conversas, números e bots.

export type Status = "waiting" | "active" | "history";
export type Note = "took" | "closed" | "reopened" | "moved" | "queued" | "returned";
/** `by` é a conta da equipe que falou ou agiu; `to`, a pessoa ou o time que recebeu. */
export type Said =
  | { who: "them" | "bot"; person: number; line: number }
  | { who: "team"; person: number; line: number; by: number }
  | { who: "them"; reply: number }
  | { who: "them"; nod: number }
  | { who: "team"; reply: number; by: number }
  | { who: "team"; text: string; by: number }
  | { who: "note"; note: Note; by: number; to?: string };
/** `owner` é a conta que atende. `team` é a fila para onde a conversa foi enviada. */
export type Chat = { id: number; ch: Ch; status: Status; time: string; owner: number | null; team?: number; lines: Said[]; typing?: boolean };
export type Bot = { on: boolean; apps: boolean[] };

export const STATUS: Status[] = ["waiting", "active", "history"];
export const CHS: Ch[] = [0, 1, 2];
/** Tons dos aplicativos em fundo escuro, conferidos para daltonismo e contraste. */
export const TONE = ["#1fa86a", "#2f8fdc", "#e8478c"];

const spoken = (person: number, by: number | null = null): Said[] => [{ who: "them", person, line: 1 }, { who: "bot", person, line: 2 }, ...(by === null ? [] : [{ who: "team" as const, person, line: 3, by }])];
export const CHATS: Chat[] = [
  { id: 0, ch: 0, status: "waiting", time: "14:32", owner: null, lines: spoken(0) },
  { id: 1, ch: 2, status: "waiting", time: "14:28", owner: null, lines: spoken(1) },
  { id: 2, ch: 1, status: "active", time: "14:20", owner: 1, lines: spoken(2, 1) },
  { id: 3, ch: 0, status: "active", time: "14:05", owner: 0, lines: spoken(3, 0) },
  { id: 4, ch: 1, status: "history", time: "11:47", owner: 1, lines: spoken(4) },
  { id: 5, ch: 2, status: "history", time: "10:12", owner: 0, lines: spoken(5) }
];
/** Quem chega no meio da visita. O robô só cumprimenta se estiver ligado naquele aplicativo. */
export const newcomer = (ch: Ch, greeted: boolean): Chat => ({ id: 6, ch, status: "waiting", time: "14:41", owner: null, lines: spoken(6).slice(0, greeted ? 2 : 1) });
/** A equipe de exemplo. Os nomes dos cargos e dos times ficam em copy.ts, na mesma ordem. */
export const STAFF: Staff = {
  me: 0,
  made: 100,
  members: [
    { id: 0, name: "Marina Prado", user: "marina.prado", tone: "#ffa500", role: 0 },
    { id: 1, name: "Caio Nunes", user: "caio.nunes", tone: "#4fcbf7", role: 1 },
    { id: 2, name: "Lívia Rocha", user: "livia.rocha", tone: "#ff8fbf", role: 2 },
    { id: 3, name: "Téo Martins", user: "teo.martins", tone: "#ffe14a", role: 3 }
  ],
  roles: [
    { id: 0, tone: "#ffa500", can: ["view", "reply", "transfer", "close", "flows", "bots", "team", "company"] },
    { id: 1, tone: "#37e06b", can: ["view", "reply", "transfer", "close"] },
    { id: 2, tone: "#b79bff", can: ["view", "flows", "bots"] },
    { id: 3, tone: "#c3cbd1", can: ["view"] }
  ],
  teams: [
    { id: 0, parent: null, people: [0, 1, 3] },
    { id: 1, parent: 0, people: [1] },
    { id: 2, parent: 0, people: [0] },
    { id: 3, parent: 0, people: [1, 3] },
    { id: 4, parent: null, people: [2] }
  ]
};
export const tally = (chats: Chat[]): Record<Status, number> => {
  const n = { waiting: 0, active: 0, history: 0 };
  for (const x of chats) n[x.status]++;
  return n;
};

/** Mensagens por dia, uma linha por aplicativo. */
export const WEEK = [
  [18, 24, 21, 30, 34, 26, 17],
  [9, 12, 15, 11, 18, 14, 8],
  [12, 10, 16, 19, 22, 28, 12]
];
export const BOTS: Bot[] = [
  { on: true, apps: [true, true, true] },
  { on: true, apps: [true, true, false] },
  { on: false, apps: [true, false, true] }
];
