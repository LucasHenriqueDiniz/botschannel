// O que Configurações muda no resto: aplicativos ligados, horário e a mensagem do robô "Fora do horário".
import type { Lang } from "../lib/copy.ts";
import type { Flow } from "./studio/flow.ts";

/** Sem nome nem mensagem próprios, valem os do idioma da tela. */
export type Company = { name?: string; opens: string; closes: string; away?: string };
export const COMPANY: Company = { opens: "10:00", closes: "22:00" };

/** Lugar do fluxo pronto que lê o horário, e o card com a mensagem. */
export const AWAY_BOT = 2;
const AWAY_BLOCK = "closed";
const AWAY_CARD = "closed-0";
/** A variável do horário tem um nome em cada idioma, e a hora segue o idioma em que o fluxo foi escrito. */
const OPENS = /\{\{\s*(abre|opens)\s*\}\}/g;

/** De meia em meia hora, de "00:00" a "23:30". */
export const HALVES = Array.from({ length: 48 }, (_, i) => `${String(i >> 1).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);

const minutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
/** "18:30" vira "18h30" ou "6:30 pm". */
export const clock = (lang: Lang, t: string) => {
  const [h, m] = t.split(":").map(Number);
  const mm = String(m).padStart(2, "0");
  if (lang === "pt") return `${h}h${m ? mm : ""}`;
  return `${h % 12 || 12}${m ? `:${mm}` : ""} ${h < 12 ? "am" : "pm"}`;
};

export type Part = { open: boolean; from: number; to: number };
/** O dia em pedaços, de 0 a 1. Fechar antes de abrir é virar a noite. Os dois iguais: nunca abre. */
export const dayParts = ({ opens, closes }: Company): Part[] => {
  const a = minutes(opens) / 1440;
  const b = minutes(closes) / 1440;
  const all: Part[] = a === b ? [{ open: false, from: 0, to: 1 }] : a < b ? [{ open: false, from: 0, to: a }, { open: true, from: a, to: b }, { open: false, from: b, to: 1 }] : [{ open: true, from: 0, to: b }, { open: false, from: b, to: a }, { open: true, from: a, to: 1 }];
  return all.filter((p) => p.to > p.from);
};

export const fillOpens = (text: string, opens: string) => text.replace(OPENS, opens);

/** A mensagem de fora do horário, como está escrita no fluxo. */
export const awayIn = (f: Flow) => {
  const card = f.blocks.find((b) => b.id === AWAY_BLOCK)?.cards.find((c) => c.id === AWAY_CARD);
  return card?.type === "message" ? card.message : undefined;
};
/** Leva o horário e a mensagem para dentro do fluxo. Bloco ou variável que a pessoa apagou continua apagado. */
export const withCompany = (f: Flow, c: Company, lang: Lang): Flow => {
  const v = f.vars.find((x) => x.linked);
  const hour = clock(v ? (v.name === "abre" ? "pt" : "en") : lang, c.opens);
  const away = c.away?.replace(OPENS, v ? `{{${v.name}}}` : hour);
  return {
    ...f,
    vars: f.vars.map((x) => (x === v ? { ...x, start: hour } : x)),
    blocks: away === undefined ? f.blocks : f.blocks.map((b) => (b.id === AWAY_BLOCK ? { ...b, cards: b.cards.map((k) => (k.id === AWAY_CARD && k.type === "message" ? { ...k, message: away } : k)) } : b))
  };
};
