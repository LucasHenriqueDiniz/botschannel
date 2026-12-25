import type { Ch } from "../lib/flow";

// Tudo aqui é fictício: pessoas, conversas, números e bots.

export type Status = "waiting" | "active" | "history";
export type Note = "took" | "closed" | "reopened";
export type Said = { who: "them" | "bot" | "team"; person: number; line: number } | { who: "them" | "team"; reply: number } | { who: "note"; note: Note };
export type Chat = { id: number; ch: Ch; status: Status; time: string; lines: Said[]; typing?: boolean };
export type Bot = { on: boolean; apps: boolean[] };

export const STATUS: Status[] = ["waiting", "active", "history"];
export const CHS: Ch[] = [0, 1, 2];
/** Tons dos aplicativos em fundo escuro, conferidos para daltonismo e contraste. */
export const TONE = ["#1fa86a", "#2f8fdc", "#e8478c"];

const spoken = (person: number, ...who: ("them" | "bot" | "team")[]): Said[] => who.map((w, i) => ({ who: w, person, line: i + 1 }));
export const CHATS: Chat[] = [
  { id: 0, ch: 0, status: "waiting", time: "14:32", lines: spoken(0, "them", "bot") },
  { id: 1, ch: 2, status: "waiting", time: "14:28", lines: spoken(1, "them", "bot") },
  { id: 2, ch: 1, status: "active", time: "14:20", lines: spoken(2, "them", "bot", "team") },
  { id: 3, ch: 0, status: "active", time: "14:05", lines: spoken(3, "them", "bot", "team") },
  { id: 4, ch: 1, status: "history", time: "11:47", lines: spoken(4, "them", "bot") },
  { id: 5, ch: 2, status: "history", time: "10:12", lines: spoken(5, "them", "bot") }
];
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
