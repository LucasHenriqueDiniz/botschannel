// Texto da página do Resgate RS.
// Fatos: só o que está no código e no histórico de github.com/BotsChannel/resgate-rs. Os horários são dos commits, em Brasília.
// Nunca entra número de pessoas, de acessos ou de reencontros: não sabemos, e seria usar a dor dos outros.
import type { Lang } from "../lib/copy.ts";

const pt = {
  title: "Resgate RS: a busca por pessoas na enchente de 2024 | Bots Channel",
  notice: "Esta plataforma não está mais no ar. Em emergência, ligue 193 (Bombeiros) ou 199 (Defesa Civil).",
  back: "Bots Channel",
  langLabel: "Idioma",
  code: "Ver o código",
  name: "Resgate RS",
  lead: "Em maio de 2024, na enchente do Rio Grande do Sul, muita gente ficou sem notícia da família. Em três dias, fizemos uma página aberta para procurar.",
  see: "Ver como funcionava",
  scene: "Ilustração: um bairro alagado ao amanhecer, com a água na altura das janelas. Dois barcos passam entre os telhados, um deles com uma lanterna acesa.",
  daysTitle: "Três dias de maio",
  days: [
    ["5 de maio", "2h15", "O primeiro código é salvo."],
    ["5 de maio", "5h42", "Dá para filtrar a lista."],
    ["5 de maio", "17h09", "Cada cartão ganha uma conversa."],
    ["6 de maio", "14h52", "O cartão diz quando foi atualizado."],
    ["7 de maio", "5h50", "A lista passa a abrir em partes, para carregar mais rápido."]
  ],
  daysNote: "Horários do histórico no GitHub.",
  howTitle: "Como funcionava",
  how: [
    "Qualquer pessoa cadastrava alguém desaparecido ou resgatado, com foto, idade, cidade e abrigo. Não precisava de conta.",
    "Cada cartão tinha uma conversa aberta, para deixar uma pista ou uma palavra de apoio."
  ],
  made: "Feita com Next.js, PostgreSQL, Prisma e Supabase.",
  fake: "Reconstrução",
  fakeText: "As pessoas, os rostos, as cidades e as mensagens são inventados.",
  search: "Nome",
  searchHint: "Buscar por nome",
  city: "Cidade",
  age: "Idade",
  any: "Todas",
  ages: ["18 a 39", "40 a 59", "60 ou mais"],
  status: { all: "Todos", missing: "Desaparecidos", found: "Resgatados" },
  tag: { missing: "Pessoa desaparecida", found: "Pessoa resgatada" },
  years: (n: number) => `${n} anos`,
  shelter: "Abrigo",
  updated: (when: string) => `atualizado há ${when}`,
  open: "Ver detalhes",
  shown: (n: number) => (n === 1 ? "1 cartão" : `${n} cartões`),
  empty: "Nenhuma pessoa encontrada com esses filtros.",
  clear: "Limpar filtros",
  about: (name: string) => `Informações sobre ${name}`,
  anonymous: "Anônimo",
  closed: "Esta conversa é uma reconstrução e não recebe mensagens.",
  close: "Fechar",
  cities: ["Barra Serena", "Porto das Garças", "Vale do Ipê"],
  endTitle: "Por que saiu do ar",
  end: "A plataforma foi removida em respeito à privacidade das vítimas. O código continua público, para qualquer pessoa usar.",
  by: "Feito por",
  and: "e",
  dry: "Ilustração: o mesmo bairro depois da enchente, de dia. A água baixou e deixou uma marca de barro nas paredes. Uma pessoa varre a calçada e outra carrega uma caixa.",
  home: "Voltar ao site"
};

export type RescueCopy = typeof pt;

const en: RescueCopy = {
  title: "Resgate RS: looking for people in the 2024 flood | Bots Channel",
  notice: "This platform is no longer online. In an emergency in Brazil, call 193 (Fire Department) or 199 (Civil Defense).",
  back: "Bots Channel",
  langLabel: "Language",
  code: "See the code",
  name: "Resgate RS",
  lead: "In May 2024, during the flood in Rio Grande do Sul, Brazil, many people had no news of their families. In three days, we made an open page to look for them.",
  see: "See how it worked",
  scene: "Illustration: a flooded neighborhood at dawn, with water up to the windows. Two boats pass between the roofs, one of them with a light on.",
  daysTitle: "Three days in May",
  days: [
    ["May 5", "2:15 am", "The first code is saved."],
    ["May 5", "5:42 am", "The list can be filtered."],
    ["May 5", "5:09 pm", "Each card gets a conversation."],
    ["May 6", "2:52 pm", "The card says when it was updated."],
    ["May 7", "5:50 am", "The list opens in parts, to load faster."]
  ],
  daysNote: "Times from the GitHub history, in Brasília time.",
  howTitle: "How it worked",
  how: [
    "Anyone could add a missing or rescued person, with a photo, age, city and shelter. No account was needed.",
    "Each card had an open conversation, to leave a lead or a word of support."
  ],
  made: "Made with Next.js, PostgreSQL, Prisma and Supabase.",
  fake: "Reconstruction",
  fakeText: "The people, faces, cities and messages are made up.",
  search: "Name",
  searchHint: "Search by name",
  city: "City",
  age: "Age",
  any: "All",
  ages: ["18 to 39", "40 to 59", "60 or over"],
  status: { all: "Everyone", missing: "Missing", found: "Rescued" },
  tag: { missing: "Missing person", found: "Rescued person" },
  years: (n) => `${n} years old`,
  shelter: "Shelter",
  updated: (when) => `updated ${when} ago`,
  open: "See details",
  shown: (n) => (n === 1 ? "1 card" : `${n} cards`),
  empty: "No one found with these filters.",
  clear: "Clear filters",
  about: (name) => `Information about ${name}`,
  anonymous: "Anonymous",
  closed: "This conversation is a reconstruction and takes no messages.",
  close: "Close",
  cities: ["Barra Serena", "Porto das Garças", "Vale do Ipê"],
  endTitle: "Why it went offline",
  end: "The platform was taken down out of respect for the victims' privacy. The code stays public, for anyone to use.",
  by: "Made by",
  and: "and",
  dry: "Illustration: the same neighborhood after the flood, by day. The water is gone and left a mud line on the walls. One person sweeps the sidewalk and another carries a box.",
  home: "Back to the site"
};

export const RESCUE: Record<Lang, RescueCopy> = { pt, en };
