// Todo o texto da página, em português e inglês.
// Fatos: só o que está nos repositórios do Bots Channel e no portfólio público do Lucas.

export type Lang = "pt" | "en";

export type Area = "math" | "physics" | "chemistry" | "biology" | "astronomy";
export const AREAS: Area[] = ["math", "physics", "chemistry", "biology", "astronomy"];

/**
 * Lacunas que só o Lucas sabe responder. Enquanto o texto estiver vazio, a página publicada
 * não mostra nada; a prévia (VITE_LACUNAS=1) mostra o espaço tracejado com a pergunta.
 */
export const LACUNAS: Record<"motivo" | "pessoas", { pergunta: string; pt: string; en: string }> = {
  motivo: { pergunta: "Falta o Lucas escrever: por que a empresa encerrou?", pt: "", en: "" },
  pessoas: { pergunta: "Falta o Lucas escrever: quem mais fez parte e pode ser citado?", pt: "", en: "" }
};

const pt = {
  title: "Bots Channel, 2024: registro de uma empresa encerrada",
  closed: "Encerrada em 2024",
  skip: "Pular para o conteúdo",
  langLabel: "Idioma",
  hero: {
    title: ["Um único fluxo respondia", "em três aplicativos."],
    lead: "O Bots Channel foi uma empresa de automação de conversas em WhatsApp, Telegram e Instagram. Durou o ano de 2024 e encerrou. Esta página é o registro.",
    hintWide: "Escolha uma opção ou arraste um bloco.",
    hintTall: "Toque numa opção do celular.",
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
  story: {
    title: "A empresa, contada como um fluxo",
    items: [
      ["Janeiro de 2024", "A empresa começa em Porto Alegre."],
      ["12 de fevereiro", "Primeiro código da plataforma. Por dentro, ela se chamava Daedalus."],
      ["25 de março", "O chat passa a funcionar em tempo real."],
      ["10 de abril", "O site ganha versão em português, com lista de espera para o lançamento."],
      ["Dezembro de 2024", "A empresa encerra."]
    ]
  },
  end: {
    title: "Fim da conversa.",
    text: "O Bots Channel encerrou em dezembro de 2024. Ninguém atende, vende ou responde por aqui. Lucas Diniz, cofundador e CTO, refez esta página a partir do código que sobrou.",
    code: "Ver o código",
    portfolio: "Portfólio do Lucas",
    marks: "WhatsApp, Telegram e Instagram são marcas de seus donos e não têm ligação com esta página."
  }
};

const en: typeof pt = {
  title: "Bots Channel, 2024: record of a closed company",
  closed: "Closed in 2024",
  skip: "Skip to content",
  langLabel: "Language",
  hero: {
    title: ["A single flow replied", "in three apps."],
    lead: "Bots Channel was a company that automated conversations on WhatsApp, Telegram and Instagram. It ran through 2024 and closed. This page is the record.",
    hintWide: "Pick an option or drag a block.",
    hintTall: "Tap an option on the phone.",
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
  story: {
    title: "The company, told as a flow",
    items: [
      ["January 2024", "The company starts in Porto Alegre, Brazil."],
      ["February 12", "First code of the platform. Inside the team, it was called Daedalus."],
      ["March 25", "The chat starts working in real time."],
      ["April 10", "The site gets a Portuguese version, with a waiting list for the launch."],
      ["December 2024", "The company closes."]
    ]
  },
  end: {
    title: "End of conversation.",
    text: "Bots Channel closed in December 2024. Nobody answers, sells or replies here. Lucas Diniz, co-founder and CTO, rebuilt this page from the code that was left.",
    code: "See the code",
    portfolio: "Lucas's portfolio",
    marks: "WhatsApp, Telegram and Instagram are trademarks of their owners and have no link to this page."
  }
};

export type Copy = typeof pt;
export const COPY: Record<Lang, Copy> = { pt, en };
