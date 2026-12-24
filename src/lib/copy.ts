// Todo o texto da página, em português e inglês.
// Fatos: só o que está nos repositórios do Bots Channel e no portfólio público do Lucas.

export type Lang = "pt" | "en";

export type Area = "math" | "physics" | "chemistry" | "biology" | "astronomy";
export const AREAS: Area[] = ["math", "physics", "chemistry", "biology", "astronomy"];

const pt = {
  title: "Bots Channel, 2024: registro de uma empresa encerrada",
  closed: "Encerrada em 2024",
  skip: "Pular para o conteúdo",
  langLabel: "Idioma",
  navLabel: "Partes da página",
  nav: { conversa: "Conversa", caminho: "Caminho", editor: "Editor", painel: "Painel", historia: "História", quem: "Quem fez" },
  hero: {
    title: ["Um fluxo,", "três aplicativos."],
    lead: "O Bots Channel automatizava conversas. Funcionou em 2024 e encerrou.",
    hintWide: "Toque numa resposta em qualquer celular e veja os três responderem juntos.",
    hintTall: "Toque e os três respondem juntos.",
    note: "O fluxo é o exemplo que abria no editor original: a assistente do Include Gurias, projeto da UERGS. As cientistas foram escolhidas para este registro.",
    front: "Trazer para a frente"
  },
  chat: {
    name: "Assistente virtual",
    online: "online",
    typing: "digitando…",
    hi: "Oi!",
    ended: "Conversa encerrada",
    restart: "Começar de novo",
    menu: "Voltar ao começo",
    another: "Ver outra área",
    close: "Encerrar",
    turn: "Sua vez: toque numa resposta",
    block: "Bloco",
    conversation: "Conversa de exemplo no"
  },
  flow: {
    start: "START",
    end: "END",
    welcome: "Bem-vinda!",
    women: "Mulheres na Ciência",
    about: "Sobre o Projeto",
    social: "Redes Sociais",
    send: "Ficha da cientista",
    rowHello: "Olá, eu sou a assistente virtual",
    rowChoice: "Escolha uma opção",
    rowPick: "Escolha uma das áreas",
    rowMenu: "Ver área",
    rowMedia: "imagem da área",
    rowName: "{{guriaName}}",
    rowDesc: "{{guriaDescription}}",
    rowAbout: "O projeto Include Gurias é",
    rowSite: "Link para o website",
    rowFb: "Facebook",
    rowIg: "Instagram"
  },
  msg: {
    hello: "Olá, eu sou a assistente virtual do Include Gurias!",
    help: "Como posso te ajudar?",
    pick: "Escolha uma das áreas na lista.",
    about: "O Include Gurias é uma iniciativa da UERGS para incentivar a participação de mulheres na computação.",
    aboutLink: "Link para o website",
    social: "Estas são as nossas redes:"
  },
  areas: { math: "Matemática", physics: "Física", chemistry: "Química", biology: "Biologia", astronomy: "Astronomia" },
  people: {
    math: ["Maryam Mirzakhani", "Primeira mulher a receber a Medalha Fields, em 2014."],
    physics: ["Sonja Ashauer", "Primeira brasileira com doutorado em física, em 1948, por Cambridge."],
    chemistry: ["Marie Curie", "Nobel de Química de 1911, pela descoberta do rádio e do polônio."],
    biology: ["Bertha Lutz", "Bióloga do Museu Nacional. Estudou anfíbios e lutou pelo voto feminino."],
    astronomy: ["Vera Rubin", "Mediu a rotação das galáxias e achou evidências da matéria escura."]
  },
  path: {
    title: "O caminho de uma mensagem",
    lead: "As conversas passavam por funções na AWS. Elas dormiam e só acordavam quando alguém escrevia.",
    button: "Mandar mensagem",
    drawers: ["fluxos", "usuários", "execuções"],
    steps: [
      ["A mensagem chega", "O aplicativo avisa o Bots Channel por um webhook."],
      ["Uma função acorda", "O trabalho corre em paralelo, em funções da AWS Lambda."],
      ["O banco lembra", "O PostgreSQL guarda em que bloco do fluxo a pessoa parou."],
      ["A resposta volta", "Ela sai pelo mesmo aplicativo em que a conversa começou."]
    ]
  },
  studio: {
    title: "O editor era de montar",
    lead: "Cada fala do robô era um bloco. Encaixe alguns e veja a conversa mudar no celular.",
    blocks: { message: "Mensagem", choice: "Escolha", menu: "Menu", link: "Link", media: "Mídia" },
    add: "Encaixar bloco",
    remove: "Tirar bloco",
    node: "Meu primeiro bloco",
    empty: "Encaixe um bloco",
    full: "Bloco cheio. Tire um para encaixar outro.",
    emulator: "Emulador",
    say: {
      message: "Oi! Você acabou de me montar.",
      choice: "Gostou?",
      choiceOptions: ["Sim", "Muito"],
      menu: "Escolha uma área:",
      menuButton: "Ver área",
      link: "Veja mais no site",
      media: "robo.png"
    },
    photoAlt: "Tela original do editor: um bloco de início ligado a um bloco de mensagem e a um bloco de fim, com um emulador de conversa ao lado.",
    photo: "Tela original do editor, abril de 2024"
  },
  panel: {
    title: "O painel",
    lead: "Aqui a equipe via e respondia as conversas. O menu e os nomes vêm do código de 2024. O desenho foi refeito, e as pessoas e os números são de mentira. Pode mexer.",
    tag: "Exemplo",
    tagText: "dados de mentira",
    menu: "Menu do painel",
    tabs: { overview: "Visão geral", chats: "Chats", bots: "Bots" },
    status: { waiting: "Esperando", active: "Ativo", history: "Histórico" },
    open: "Abrir",
    chart: "Mensagens por dia",
    chartHint: "Toque num aplicativo para ligar ou desligar. Toque num dia para ver os números.",
    days: ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Hoje"],
    day: "Dia",
    total: "Total",
    none: "Ligue um aplicativo para ver as mensagens.",
    botsOn: "Bots ligados",
    of: "de",
    manage: "Ligar ou desligar",
    empty: "Nenhuma conversa aqui.",
    choose: "Escolha uma conversa.",
    back: "Voltar",
    take: "Assumir conversa",
    close: "Fechar conversa",
    reopen: "Reabrir",
    templates: "Modelos",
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
    bots: [
      ["Boas-vindas", "Recebe quem chega e mostra as opções."],
      ["Dúvidas", "Responde as perguntas que mais aparecem."],
      ["Fora do horário", "Avisa quando a equipe volta."]
    ],
    on: "Ligado",
    off: "Dormindo",
    noApp: "Sem aplicativo"
  },
  story: {
    title: "A empresa, contada como um fluxo",
    items: [
      ["Janeiro de 2024", "A empresa começa em Porto Alegre."],
      ["12 de fevereiro", "Primeiro código da plataforma. Por dentro, ela se chamava Daedalus."],
      ["25 de março", "O chat passa a funcionar em tempo real."],
      ["10 de abril", "O site ganha versão em português, com lista de espera para o lançamento."],
      ["5 de maio", "Nasce o resgate-rs, para procurar pessoas desaparecidas na tragédia do Rio Grande do Sul."],
      ["Dezembro de 2024", "Encerramos o projeto e o atendimento."]
    ]
  },
  end: {
    title: "Fim da conversa.",
    text: "Infelizmente, encerramos o projeto e o atendimento em dezembro de 2024. Obrigado a quem conversou com a gente. Esta página fica de lembrança.",
    made: "Quem fez",
    lucas: "Cofundador e CTO",
    gabriel: "Código da plataforma",
    portfolio: "Portfólio",
    left: "O que ficou no GitHub",
    org: "A organização da empresa",
    rescue: "Busca de pessoas desaparecidas na tragédia do RS, em 2024. Código aberto.",
    marks: "WhatsApp, Telegram e Instagram são marcas de seus donos e não têm ligação com esta página."
  }
};

const en: typeof pt = {
  title: "Bots Channel, 2024: record of a closed company",
  closed: "Closed in 2024",
  skip: "Skip to content",
  langLabel: "Language",
  navLabel: "Page sections",
  nav: { conversa: "Chat", caminho: "Path", editor: "Editor", painel: "Dashboard", historia: "History", quem: "Who made it" },
  hero: {
    title: ["One flow,", "three apps."],
    lead: "Bots Channel automated conversations. It ran in 2024 and closed.",
    hintWide: "Tap a reply on any phone and watch all three answer together.",
    hintTall: "Tap and all three answer together.",
    note: "This is the sample flow that opened in the original editor: the assistant for Include Gurias, a UERGS project. The scientists were chosen for this record.",
    front: "Bring to front"
  },
  chat: {
    name: "Virtual assistant",
    online: "online",
    typing: "typing…",
    hi: "Hi!",
    ended: "Conversation ended",
    restart: "Start again",
    menu: "Back to the start",
    another: "See another field",
    close: "End chat",
    turn: "Your turn: tap a reply",
    block: "Block",
    conversation: "Sample conversation on"
  },
  flow: {
    start: "START",
    end: "END",
    welcome: "Welcome!",
    women: "Women in Science",
    about: "About the Project",
    social: "Social Media",
    send: "Scientist card",
    rowHello: "Hi, I'm the virtual assistant",
    rowChoice: "Choose an option",
    rowPick: "Pick one of the fields",
    rowMenu: "See field",
    rowMedia: "field picture",
    rowName: "{{guriaName}}",
    rowDesc: "{{guriaDescription}}",
    rowAbout: "Include Gurias is a UERGS",
    rowSite: "Link to the website",
    rowFb: "Facebook",
    rowIg: "Instagram"
  },
  msg: {
    hello: "Hi, I'm the virtual assistant for Include Gurias!",
    help: "How can I help you?",
    pick: "Pick one of the fields on the list.",
    about: "Include Gurias is a UERGS initiative that encourages women to take part in computing.",
    aboutLink: "Link to the website",
    social: "Here is where to find us:"
  },
  areas: { math: "Mathematics", physics: "Physics", chemistry: "Chemistry", biology: "Biology", astronomy: "Astronomy" },
  people: {
    math: ["Maryam Mirzakhani", "First woman to receive the Fields Medal, in 2014."],
    physics: ["Sonja Ashauer", "First Brazilian woman with a PhD in physics, from Cambridge, in 1948."],
    chemistry: ["Marie Curie", "Nobel Prize in Chemistry in 1911, for discovering radium and polonium."],
    biology: ["Bertha Lutz", "Biologist at Brazil's National Museum. She studied frogs and fought for women's vote."],
    astronomy: ["Vera Rubin", "Measured how galaxies rotate and found evidence of dark matter."]
  },
  path: {
    title: "The path of a message",
    lead: "Conversations ran through functions on AWS. They slept and only woke up when someone wrote.",
    button: "Send a message",
    drawers: ["flows", "users", "runs"],
    steps: [
      ["The message arrives", "The app tells Bots Channel through a webhook."],
      ["A function wakes up", "The work runs in parallel, in AWS Lambda functions."],
      ["The database remembers", "PostgreSQL keeps the block of the flow where the person stopped."],
      ["The reply goes back", "It leaves through the same app where the conversation began."]
    ]
  },
  studio: {
    title: "The editor was made of blocks",
    lead: "Each line the robot said was a block. Snap a few in and watch the conversation change on the phone.",
    blocks: { message: "Message", choice: "Choice", menu: "Menu", link: "Link", media: "Media" },
    add: "Snap in block",
    remove: "Remove block",
    node: "My first block",
    empty: "Snap in a block",
    full: "The block is full. Remove one to add another.",
    emulator: "Emulator",
    say: {
      message: "Hi! You just built me.",
      choice: "Do you like it?",
      choiceOptions: ["Yes", "A lot"],
      menu: "Pick a field:",
      menuButton: "See field",
      link: "See more on the site",
      media: "robot.png"
    },
    photoAlt: "Original editor screen: a start block linked to a message block and an end block, with a chat emulator on the side.",
    photo: "Original editor screen, April 2024"
  },
  panel: {
    title: "The dashboard",
    lead: "This is where the team saw and answered conversations. The menu and names come from the 2024 code. The design was redone, and the people and numbers are made up. Try it.",
    tag: "Sample",
    tagText: "made-up data",
    menu: "Dashboard menu",
    tabs: { overview: "Overview", chats: "Chats", bots: "Bots" },
    status: { waiting: "Waiting", active: "Active", history: "History" },
    open: "Open",
    chart: "Messages per day",
    chartHint: "Tap an app to turn it on or off. Tap a day to see the numbers.",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Today"],
    day: "Day",
    total: "Total",
    none: "Turn an app on to see the messages.",
    botsOn: "Bots on",
    of: "of",
    manage: "Turn on or off",
    empty: "No conversations here.",
    choose: "Pick a conversation.",
    back: "Back",
    take: "Take conversation",
    close: "Close conversation",
    reopen: "Reopen",
    templates: "Templates",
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
    bots: [
      ["Welcome", "Greets people and shows the options."],
      ["Questions", "Answers what people ask the most."],
      ["After hours", "Tells when the team is back."]
    ],
    on: "On",
    off: "Asleep",
    noApp: "No app"
  },
  story: {
    title: "The company, told as a flow",
    items: [
      ["January 2024", "The company starts in Porto Alegre, Brazil."],
      ["February 12", "First code of the platform. Inside the team, it was called Daedalus."],
      ["March 25", "The chat starts working in real time."],
      ["April 10", "The site gets a Portuguese version, with a waiting list for the launch."],
      ["May 5", "We start resgate-rs, to look for people missing in the Rio Grande do Sul floods."],
      ["December 2024", "We close the project and the support."]
    ]
  },
  end: {
    title: "End of conversation.",
    text: "Sadly, we closed the project and the support in December 2024. Thank you to everyone who talked with us. This page stays as a keepsake.",
    made: "Who made it",
    lucas: "Co-founder and CTO",
    gabriel: "Platform code",
    portfolio: "Portfolio",
    left: "What stayed on GitHub",
    org: "The company's organization",
    rescue: "Search for people missing in the 2024 floods in Rio Grande do Sul, Brazil. Open source.",
    marks: "WhatsApp, Telegram and Instagram are trademarks of their owners and have no link to this page."
  }
};

export type Copy = typeof pt;
export const COPY: Record<Lang, Copy> = { pt, en };
