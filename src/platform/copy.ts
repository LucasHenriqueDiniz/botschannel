// Texto da plataforma de exemplo. Os nomes das telas são os da plataforma de 2024.
import type { Lang } from "../lib/copy";

type Block = { name: string; text: string };
export type FlowCopy = { ask: Block; options: string[]; a: Block; b: Block; c: Block };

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
  botText: ["Recebe quem chega e mostra as opções.", "Responde as perguntas que mais aparecem.", "Avisa quando a equipe volta."],
  on: "Ligado",
  off: "Dormindo",
  openFlow: "Abrir o fluxo",
  flow: {
    test: "Testar",
    again: "Testar de novo",
    see: "Ver o fluxo",
    emulator: "Emulador",
    idle: "Aperte Testar e converse com o bot.",
    hi: "Oi!",
    typing: "digitando…",
    online: "online",
    hint: "Toque num bloco para mudar o texto, ou numa bolinha para ligar em outro bloco.",
    loose: "não leva a nenhum bloco. Toque na bolinha e depois no destino.",
    linking: "Agora toque no bloco de destino.",
    unlink: "Soltar",
    cancel: "Cancelar",
    done: "Pronto",
    text: "Texto do bloco",
    noText: "Sem texto",
    portOption: "Ligar a opção",
    portBlock: "Ligar o bloco",
    edit: "Mudar o texto",
    to: "Ligar em",
    stop: "A conversa parou aqui, porque falta ligar",
    loop: "O fluxo está dando voltas. Ligue um dos blocos em outro lugar.",
    ended: "Conversa encerrada"
  },
  flows: [
    {
      ask: { name: "Boas-vindas", text: "Oi! Que bom ver você aqui. O que você procura?" },
      options: ["Horários", "Endereço", "Falar com alguém"],
      a: { name: "Horários", text: "Abrimos de segunda a sábado, das 9h às 18h." },
      b: { name: "Endereço", text: "Estamos na Rua de Exemplo, 10." },
      c: { name: "Equipe", text: "Certo! Uma pessoa já te responde." }
    },
    {
      ask: { name: "Dúvidas", text: "Sobre o que é a sua dúvida?" },
      options: ["Pedido", "Troca", "Pagamento"],
      a: { name: "Pedido", text: "Seu pedido sai em até 2 dias." },
      b: { name: "Troca", text: "Dá para trocar em até 7 dias. É só guardar a nota." },
      c: { name: "Pagamento", text: "Aceitamos cartão e Pix." }
    },
    {
      ask: { name: "Fora do horário", text: "Agora estamos fechados. Posso ajudar com algo?" },
      options: ["Horários", "Deixar recado", "Encerrar"],
      a: { name: "Horários", text: "Voltamos amanhã, às 9h." },
      b: { name: "Recado", text: "Anotado! A equipe lê amanhã cedo." },
      c: { name: "Despedida", text: "Até mais! Durma bem." }
    }
  ] as FlowCopy[],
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
      "Esta opção está solta. Toque na bolinha dela e depois no bloco Horários.",
      "Aperte Testar e converse com o bot no celular."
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
  botText: ["Greets people and shows the options.", "Answers what people ask the most.", "Tells when the team is back."],
  on: "On",
  off: "Asleep",
  openFlow: "Open the flow",
  flow: {
    test: "Test",
    again: "Test again",
    see: "See the flow",
    emulator: "Emulator",
    idle: "Press Test and talk to the bot.",
    hi: "Hi!",
    typing: "typing…",
    online: "online",
    hint: "Tap a block to change its text, or a dot to link it to another block.",
    loose: "leads to no block. Tap the dot and then the destination.",
    linking: "Now tap the destination block.",
    unlink: "Unlink",
    cancel: "Cancel",
    done: "Done",
    text: "Block text",
    noText: "No text",
    portOption: "Link the option",
    portBlock: "Link the block",
    edit: "Change the text of",
    to: "Link to",
    stop: "The conversation stopped here, because this has no link:",
    loop: "The flow is going around in circles. Link one of the blocks somewhere else.",
    ended: "Conversation ended"
  },
  flows: [
    {
      ask: { name: "Welcome", text: "Hi! Great to see you here. What are you looking for?" },
      options: ["Opening hours", "Address", "Talk to someone"],
      a: { name: "Opening hours", text: "We open Monday to Saturday, from 9 am to 6 pm." },
      b: { name: "Address", text: "We are at 10 Example Street." },
      c: { name: "Team", text: "Sure! Someone will answer you soon." }
    },
    {
      ask: { name: "Questions", text: "What is your question about?" },
      options: ["Order", "Exchange", "Payment"],
      a: { name: "Order", text: "Your order ships within 2 days." },
      b: { name: "Exchange", text: "You can exchange it within 7 days. Just keep the receipt." },
      c: { name: "Payment", text: "We take cards and cash." }
    },
    {
      ask: { name: "After hours", text: "We are closed now. Can I help with something?" },
      options: ["Opening hours", "Leave a note", "End chat"],
      a: { name: "Opening hours", text: "We are back tomorrow at 9 am." },
      b: { name: "Note", text: "Got it! The team reads it in the morning." },
      c: { name: "Goodbye", text: "See you! Sleep well." }
    }
  ],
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
      "This option is loose. Tap its dot and then the Opening hours block.",
      "Press Test and talk to the bot on the phone."
    ],
    taken: "Now reply with a template."
  }
};

export const PLATFORM: Record<Lang, PlatformCopy> = { pt, en };
