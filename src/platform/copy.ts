// Texto da plataforma de exemplo. Os nomes das telas são os da plataforma de 2024.
import type { Lang } from "../lib/copy";

const pt = {
  title: "Plataforma de demonstração | Bots Channel",
  heading: "Plataforma do Bots Channel",
  login: {
    slogan: "Seu canal para relacionamentos valiosos com clientes.",
    title: "Login",
    user: "Usuário",
    guest: "visitante",
    pass: "Senha",
    note: "Já está tudo preenchido, é só entrar. Nada do que você fizer é enviado ou guardado.",
    enter: "Entrar"
  },
  back: "Voltar ao site",
  backShort: "Site",
  restart: "Recomeçar",
  tips: "Dicas",
  menu: "Menu da plataforma",
  tabs: { overview: "Visão geral", chats: "Chats", bots: "Bots" },
  empty: "Nenhuma conversa aqui.",
  choose: "Selecione uma conversa para começar a conversar.",
  goBack: "Voltar",
  take: "Assumir conversa",
  close: "Fechar conversa",
  reopen: "Reabrir",
  templatesHint: "Toque num modelo para enviar",
  took: "Você assumiu a conversa",
  closed: "Conversa fechada",
  reopened: "Conversa reaberta",
  replies: ["Oi! Eu sou da equipe.", "Já estou vendo isso.", "Pronto! Mais alguma coisa?"],
  answers: ["Oi! Que bom.", "Certo, eu espero.", "Não, era só isso. Valeu!"],
  people: [
    ["Ana", "Oi, vocês abrem no sábado?", "Oi, Ana! Vou chamar alguém da equipe."],
    ["Bruno", "Quero trocar o horário de amanhã.", "Certo. Uma pessoa já te responde."],
    ["Carla", "O link não abriu aqui.", "Passei para a equipe.", "Oi, Carla! Te mandei outro link."],
    ["Davi", "Dá para falar com uma pessoa?", "Dá, sim. Só um instante.", "Oi, Davi! Estou aqui."],
    ["Elisa", "Deu certo, valeu!", "Que bom! Até mais."],
    ["Fábio", "Qual é o endereço?", "Te mandei o mapa."]
  ],
  botText: ["Pet shop: marca banho, tosa e vacina.", "Loja de roupas: pedido, troca e medidas.", "Pizzaria: mostra o cardápio e anota recados."],
  on: "Ligado",
  off: "Dormindo",
  openFlow: "Abrir o fluxo",
  tour: {
    label: "Passeio pela plataforma",
    of: "de",
    next: "Próxima",
    skip: "Pular",
    end: "Pronto",
    steps: [
      "Aqui aparece quem espera, quem já fala com a equipe e o que terminou.",
      "A Ana está esperando. Assuma a conversa e responda com um modelo.",
      "Cada bot é um fluxo de blocos. Abra este para mexer nele.",
      "Toque neste bloco para mudar o que ele diz e para onde ele leva.",
      "Aperte Testar e converse. O bloco que está falando acende."
    ],
    taken: "Agora responda com um modelo."
  }
};

export type PlatformCopy = typeof pt;

const en: PlatformCopy = {
  title: "Demo platform | Bots Channel",
  heading: "Bots Channel platform",
  login: {
    slogan: "Your channel to valuable client relationships.",
    title: "Login",
    user: "Username",
    guest: "guest",
    pass: "Password",
    note: "It is all filled in, just enter. Nothing you do is sent or stored.",
    enter: "Enter"
  },
  back: "Back to the site",
  backShort: "Site",
  restart: "Start over",
  tips: "Tips",
  menu: "Platform menu",
  tabs: { overview: "Overview", chats: "Chats", bots: "Bots" },
  empty: "No conversations here.",
  choose: "Select a conversation to start chatting.",
  goBack: "Back",
  take: "Take conversation",
  close: "Close conversation",
  reopen: "Reopen",
  templatesHint: "Tap a template to send it",
  took: "You took the conversation",
  closed: "Conversation closed",
  reopened: "Conversation reopened",
  replies: ["Hi! I'm from the team.", "I'm looking into it.", "Done! Anything else?"],
  answers: ["Hi! Great.", "Sure, I'll wait.", "No, that was all. Thanks!"],
  people: [
    ["Ana", "Hi, are you open on Saturday?", "Hi, Ana! I'll call someone from the team."],
    ["Bruno", "I want to change tomorrow's time.", "Sure. Someone will answer you soon."],
    ["Carla", "The link didn't open here.", "I passed it on to the team.", "Hi, Carla! I sent you another link."],
    ["Davi", "Can I talk to a person?", "Yes, you can. Just a moment.", "Hi, Davi! I'm here."],
    ["Elisa", "It worked, thanks!", "Great! See you."],
    ["Fábio", "What's the address?", "I sent you the map."]
  ],
  botText: ["Pet shop: books baths, trims and vaccines.", "Clothing store: orders, exchanges and sizes.", "Pizza place: shows the menu and takes notes."],
  on: "On",
  off: "Asleep",
  openFlow: "Open the flow",
  tour: {
    label: "Platform tour",
    of: "of",
    next: "Next",
    skip: "Skip",
    end: "Done",
    steps: [
      "Here you see who is waiting, who is already with the team and what is finished.",
      "Ana is waiting. Take the conversation and reply with a template.",
      "Each bot is a flow of blocks. Open this one to change it.",
      "Tap this block to change what it says and where it leads.",
      "Press Play and chat. The block that is speaking lights up."
    ],
    taken: "Now reply with a template."
  }
};

export const PLATFORM: Record<Lang, PlatformCopy> = { pt, en };
