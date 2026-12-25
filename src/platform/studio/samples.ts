// Três fluxos prontos, de negócios fictícios.
import type { Lang } from "../../lib/copy.ts";
import type { Block, Card, Edge, Flow, Option } from "./flow.ts";
import { END, OUT, START } from "./flow.ts";

type T = (pt: string, en: string) => string;
type Bare<C> = C extends Card ? Omit<C, "id"> : never;
/** Cards sem id: o id sai do bloco e da posição, igual nos dois idiomas. */
const block = (id: string, x: number, y: number, title: string, description: string, ...cards: Bare<Card>[]): Block => ({ id, kind: "block", x, y, title, description, cards: cards.map((c, i) => ({ ...c, id: `${id}-${i}` }) as Card) });
const opts = (id: string, ...texts: string[]): Option[] => texts.map((text, i) => ({ id: `${id}.${i}`, text }));
const ends = (y: number): Block[] => [
  { id: START, kind: "start", x: 100, y: 0, title: "START", description: "", cards: [] },
  { id: END, kind: "end", x: 912, y, title: "END", description: "", cards: [] }
];
/** "bloco:saída > destino", com a saída de baixo quando não há nome. */
const wires = (...all: string[]): Edge[] =>
  all.map((s) => {
    const [a, to] = s.split(" > ");
    const [from, out = OUT] = a.split(":");
    return { from, out, to };
  });

const petShop = (t: T): Flow => ({
  name: t("Boas-vindas · Pet shop", "Welcome · Pet shop"),
  vars: [
    { name: "pet", type: "string", description: t("Nome do bicho", "The pet's name"), start: "" },
    { name: t("servico", "service"), type: "string", description: "", start: "" },
    { name: t("horario", "time"), type: "string", description: "", start: "" }
  ],
  blocks: [
    ...ends(660),
    block("hi", 0, 100, t("Boas-vindas", "Welcome"), t("Primeiro contato: pergunta o nome do bicho.", "First contact: asks for the pet's name."),
      { type: "message", message: t("Oi! Aqui é o assistente do pet shop. 🐾", "Hi! This is the pet shop assistant. 🐾") },
      { type: "capture", message: t("Como se chama o seu pet?", "What is your pet's name?"), save: "pet" }),
    block("services", 0, 330, t("Serviços", "Services"), t("Lista com tudo o que dá para marcar.", "List of everything you can book."),
      { type: "menu", title: t("Serviços para {{pet}}", "Services for {{pet}}"), description: t("O que vamos marcar hoje?", "What are we booking today?"), footer: t("Cães e gatos", "Dogs and cats"), button: t("Ver serviços", "See services"), options: opts("s", t("Banho", "Bath"), t("Banho e tosa", "Bath and trim"), t("Vacina", "Vaccine"), t("Falar com alguém", "Talk to someone")), save: t("servico", "service") }),
    block("when", 400, 190, t("Horário", "Time"), "",
      { type: "media", kind: "image", message: t("É aqui que {{pet}} vai ficar.", "This is where {{pet}} will be."), src: "/demo/banho.svg" },
      { type: "singleChoice", message: t("Qual horário fica melhor?", "Which time works best?"), options: opts("w", t("Amanhã, 9h", "Tomorrow, 9 am"), t("Amanhã, 14h", "Tomorrow, 2 pm"), t("Sábado, 10h", "Saturday, 10 am")), save: t("horario", "time") }),
    block("vaccine", 400, 0, t("Vacina", "Vaccine"), "",
      { type: "message", message: t("Não esqueça a carteirinha de {{pet}}. 💉", "Don't forget {{pet}}'s vaccine card. 💉") }),
    block("team", 400, 490, t("Equipe", "Team"), "",
      { type: "message", message: t("Certo! Uma pessoa já vem falar sobre {{pet}}.", "Sure! Someone will be with you and {{pet}} soon.") }),
    block("done", 800, 190, t("Confirmação", "Confirmation"), "",
      { type: "message", message: t("Marcado! {{servico}} para {{pet}}: {{horario}}.", "Booked! {{service}} for {{pet}}: {{time}}.") },
      { type: "wait", seconds: 1 },
      { type: "link", text: t("Como chegar", "Get directions"), url: "https://example.com/" },
      { type: "message", message: t("Até lá! 🐶", "See you! 🐶") })
  ],
  edges: wires("start > hi", "hi > services", "services:s.0 > when", "services:s.1 > when", "services:s.2 > vaccine", "services:s.3 > team", "vaccine > when", "when:w.0 > done", "when:w.1 > done", "when:w.2 > done", "done > end", "team > end")
});

const clothes = (t: T): Flow => ({
  name: t("Dúvidas · Loja de roupas", "Questions · Clothing store"),
  vars: [
    { name: t("pedido", "order"), type: "number", description: t("Só o número", "Just the number"), start: "" },
    { name: t("motivo", "reason"), type: "string", description: "", start: "" }
  ],
  blocks: [
    ...ends(690),
    block("ask", 0, 110, t("Dúvidas", "Questions"), t("Separa as perguntas por assunto.", "Sorts questions by subject."),
      { type: "singleChoice", message: t("Oi! Sobre o que é a sua dúvida?", "Hi! What is your question about?"), options: opts("q", t("Meu pedido", "My order"), t("Troca", "Exchange"), t("Medidas", "Sizes")), save: "" }),
    block("order", 400, 0, t("Pedido", "Order"), "",
      { type: "capture", message: t("Qual é o número do pedido?", "What is the order number?"), save: t("pedido", "order") },
      { type: "message", message: t("Vou procurar o {{pedido}}. Um instante…", "Let me look for {{order}}. One moment…") },
      { type: "wait", seconds: 2 },
      { type: "message", message: t("Achei! Ele já saiu e chega em até 2 dias. 📦", "Found it! It has shipped and arrives within 2 days. 📦") }),
    block("swap", 400, 310, t("Troca", "Exchange"), "",
      { type: "message", message: t("Dá para trocar em até 7 dias, com a etiqueta.", "You can exchange it within 7 days, with the tag on.") },
      { type: "singleChoice", message: t("O que aconteceu?", "What happened?"), options: opts("r", t("Ficou grande", "Too big"), t("Ficou pequeno", "Too small"), t("Mudei de ideia", "I changed my mind")), save: t("motivo", "reason") },
      { type: "message", message: t("Anotado: {{motivo}}. Traga a peça e a gente resolve.", "Got it: {{reason}}. Bring it in and we'll sort it out.") }),
    block("sizes", 400, 670, t("Medidas", "Sizes"), "",
      { type: "media", kind: "image", message: t("Compare com uma peça que já serve em você.", "Compare it with something that already fits you."), src: "/demo/medidas.svg" },
      { type: "media", kind: "file", message: t("Tabela de medidas", "Size chart"), src: "/demo/medidas.pdf" }),
    block("more", 800, 230, t("Mais alguma coisa?", "Anything else?"), "",
      { type: "singleChoice", message: t("Ajudo em mais alguma coisa?", "Can I help with anything else?"), options: opts("m", t("Sim", "Yes"), t("Não, valeu!", "No, thanks!")), save: "" }),
    block("bye", 800, 480, t("Despedida", "Goodbye"), "",
      { type: "message", message: t("Até mais! 👋", "See you! 👋") })
  ],
  edges: wires("start > ask", "ask:q.0 > order", "ask:q.1 > swap", "ask:q.2 > sizes", "order > more", "swap > more", "sizes > more", "more:m.0 > ask", "more:m.1 > bye", "bye > end")
});

const pizza = (t: T): Flow => ({
  name: t("Fora do horário · Pizzaria", "After hours · Pizza place"),
  vars: [
    { name: t("sabor", "flavor"), type: "string", description: "", start: "" },
    { name: t("nome", "name"), type: "string", description: "", start: "" },
    { name: t("recado", "note"), type: "string", description: "", start: "" },
    { name: t("abre", "opens"), type: "string", description: t("Vem de Configurações", "Comes from Settings"), start: t("10h", "10 am"), linked: true }
  ],
  blocks: [
    ...ends(530),
    block("closed", 0, 110, t("Fora do horário", "After hours"), t("Responde quando a pizzaria está fechada.", "Answers while the pizza place is closed."),
      { type: "message", message: t("Oi! A pizzaria está fechada agora. Abrimos às {{abre}}.", "Hi! The pizza place is closed now. We open at {{opens}}.") },
      { type: "singleChoice", message: t("Enquanto isso, quer…", "Meanwhile, would you like to…"), options: opts("c", t("Ver o cardápio", "See the menu"), t("Deixar um recado", "Leave a note"), t("Nada, valeu", "Nothing, thanks")), save: "" }),
    block("menu", 400, 0, t("Cardápio", "Menu"), "",
      { type: "media", kind: "image", message: t("A pedida da casa: marguerita. 🍕", "The house favorite: margherita. 🍕"), src: "/demo/pizza.svg" },
      { type: "menu", title: t("Cardápio", "Menu"), description: t("Escolha um sabor e eu deixo anotado.", "Pick a flavor and I'll write it down."), footer: t("Todas em 8 fatias", "All in 8 slices"), button: t("Ver sabores", "See flavors"), options: opts("p", "Marguerita", "Calabresa", t("Quatro queijos", "Four cheeses"), "Portuguesa", t("Vegetariana", "Veggie")), save: t("sabor", "flavor") }),
    block("note", 400, 390, t("Recado", "Note"), "",
      { type: "capture", message: t("Pode escrever. A equipe lê quando abrir.", "Go ahead. The team reads it when we open."), save: t("recado", "note") },
      { type: "message", message: t("Guardei: “{{recado}}”.", "Saved: “{{note}}”.") }),
    block("saved", 800, 60, t("Anotado", "Written down"), "",
      { type: "capture", message: t("Em que nome eu anoto?", "Under what name?"), save: t("nome", "name") },
      { type: "message", message: t("Anotado, {{nome}}: uma {{sabor}}. Às {{abre}} a gente chama você para confirmar.", "Got it, {{name}}: one {{flavor}}. We'll message you at {{opens}} to confirm.") }),
    block("bye", 800, 320, t("Despedida", "Goodbye"), "",
      { type: "message", message: t("Até mais tarde! 🌙", "See you later! 🌙") })
  ],
  edges: wires("start > closed", "closed:c.0 > menu", "closed:c.1 > note", "closed:c.2 > bye", ...[0, 1, 2, 3, 4].map((i) => `menu:p.${i} > saved`), "note > bye", "saved > bye", "bye > end")
});

const make = (lang: Lang) => [petShop, clothes, pizza].map((f) => f((pt, en) => (lang === "pt" ? pt : en)));
export const SAMPLES: Record<Lang, Flow[]> = { pt: make("pt"), en: make("en") };
