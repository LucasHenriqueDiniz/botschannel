// Todo o texto do site, em português e inglês. O da plataforma de exemplo fica em src/platform/copy.ts.
// Fatos: só o que está no site antigo, nos repositórios do Bots Channel e nos perfis públicos da equipe.

export type Lang = "pt" | "en";

export type Area = "math" | "physics" | "chemistry" | "biology" | "astronomy";
export const AREAS: Area[] = ["math", "physics", "chemistry", "biology", "astronomy"];

const pt = {
  title: "Bots Channel: um fluxo para WhatsApp, Telegram e Instagram",
  notice: "O Bots Channel encerrou as atividades em dezembro de 2024. Obrigado a quem conversou com a gente.",
  enter: "Entrar",
  skip: "Pular para o conteúdo",
  langLabel: "Idioma",
  navLabel: "Partes da página",
  nav: { caminho: "Como funciona", editor: "Editor", painel: "Painel", usos: "Para quem", equipe: "Equipe" },
  hero: {
    title: ["Um fluxo,", "três aplicativos."],
    lead: "Crie seu atendente virtual sem programar, para WhatsApp, Telegram e Instagram.",
    hintWide: "Toque numa resposta: o bloco que fala acende. Troque de celular: o fluxo é o mesmo.",
    hintTall: "Toque numa resposta e veja o bloco falar.",
    db: "As cientistas vêm de um banco de dados. O bot busca a da área que você escolheu.",
    note: ["Fluxo de exemplo: a assistente do", ", projeto da UERGS."],
    newTab: "abre em outra aba",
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
    db: "Banco de dados",
    rowHello: "Olá, eu sou a assistente virtual",
    rowChoice: "Escolha uma opção",
    rowPick: "Escolha uma das áreas",
    rowMenu: "Ver área",
    rowMedia: "foto da cientista",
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
    math: ["Maryam Mirzakhani", "Primeira mulher a receber a Medalha Fields, em 2014.", "Maryam Mirzakhani no congresso de matemática de Seul, em 2014."],
    physics: ["Sonja Ashauer", "Primeira brasileira com doutorado em física, em 1948, por Cambridge.", "Retrato de Sonja Ashauer, em preto e branco."],
    chemistry: ["Marie Curie", "Nobel de Química de 1911, pela descoberta do rádio e do polônio.", "Retrato de Marie Curie por volta de 1920, em preto e branco."],
    biology: ["Bertha Lutz", "Bióloga do Museu Nacional. Estudou anfíbios e lutou pelo voto feminino.", "Bertha Lutz sorrindo, em 1925. Foto em preto e branco."],
    astronomy: ["Vera Rubin", "Mediu a rotação das galáxias e achou evidências da matéria escura.", "Vera Rubin, de óculos, medindo espectros em 1974. Foto em preto e branco."]
  },
  path: {
    title: "O caminho de uma mensagem",
    lead: "As mensagens passam por funções na AWS. Elas dormem e só acordam quando alguém escreve.",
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
    title: "Monte a conversa em blocos",
    lead: "Cada fala do robô é um bloco. Encaixe alguns e veja a conversa mudar no celular.",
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
    photoAlt: "Tela do editor: um bloco de início ligado a um bloco de mensagem e a um bloco de fim, com um emulador de conversa ao lado.",
    photo: "O editor de fluxos do Bots Channel"
  },
  panel: {
    title: "Um painel para a equipe",
    lead: "Veja quem espera, assuma a conversa e responda, venha ela do WhatsApp, do Telegram ou do Instagram.",
    enter: "Entrar na plataforma",
    tag: "Demonstração",
    tagText: "dados fictícios",
    status: { waiting: "Esperando", active: "Ativo", history: "Histórico" },
    open: "Abrir",
    chart: "Mensagens por dia",
    chartHint: "Toque num aplicativo para ligar ou desligar. Toque num dia para ver os números.",
    days: ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Hoje"],
    day: "Dia",
    none: "Ligue um aplicativo para ver as mensagens.",
    unlinked: "desligado",
    botsOn: "Bots ligados",
    of: "de",
    manage: "Ligar ou desligar",
    bots: ["Boas-vindas", "Dúvidas", "Fora do horário"]
  },
  uses: {
    title: "Para cada tipo de conversa",
    items: [
      { name: "Atendimento", text: "O robô responde o que mais perguntam. Quando precisa de gente, sua equipe assume.", ask: "Vocês abrem no sábado?", say: "Abrimos, das 9h às 13h.", options: [] as string[] },
      { name: "Vendas", text: "Ele recebe quem chega, mostra as opções e passa a conversa para quem vende.", ask: "Quero ver os modelos.", say: "Escolha um tipo:", options: ["Tênis", "Botas"] },
      { name: "Divulgação", text: "Imagens, links e novidades chegam dentro da própria conversa.", ask: "Tem novidade?", say: "Tem! Veja no site:", options: ["Abrir link"] }
    ]
  },
  team: {
    title: "Quem faz o Bots Channel",
    lucas: "Co-founder & CTO",
    gabriel: "Co-founder & Software Engineer",
    portfolio: "Portfólio",
    photo: "Foto de",
    rescue: "Uma página aberta para procurar pessoas desaparecidas, feita em três dias na enchente de maio de 2024 no Rio Grande do Sul.",
    code: "Ver o código"
  },
  end: {
    title: "Encerramos as atividades.",
    text: "Infelizmente, o projeto e o atendimento terminaram em dezembro de 2024. A demonstração da plataforma continua aberta.",
    org: "Bots Channel no GitHub",
    marks: "WhatsApp, Telegram e Instagram são marcas de seus donos e não têm ligação com o Bots Channel.",
    credits: "Créditos das fotos",
    by: "Foto",
    unknown: "autor desconhecido",
    free: "domínio público",
    cut: "Do Wikimedia Commons. A de Maryam Mirzakhani está inteira; as outras foram só recortadas."
  }
};

const en: typeof pt = {
  title: "Bots Channel: one flow for WhatsApp, Telegram and Instagram",
  notice: "Bots Channel closed in December 2024. Thank you to everyone who talked with us.",
  enter: "Log in",
  skip: "Skip to content",
  langLabel: "Language",
  navLabel: "Page sections",
  nav: { caminho: "How it works", editor: "Editor", painel: "Dashboard", usos: "Who it's for", equipe: "Team" },
  hero: {
    title: ["One flow,", "three apps."],
    lead: "Build your virtual assistant without code, for WhatsApp, Telegram and Instagram.",
    hintWide: "Tap a reply: the block that speaks lights up. Switch phones: the flow is the same.",
    hintTall: "Tap a reply and watch the block speak.",
    db: "The scientists come from a database. The bot looks up the one for the area you picked.",
    note: ["Sample flow: the assistant for", ", a UERGS project."],
    newTab: "opens in a new tab",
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
    db: "Database",
    rowHello: "Hi, I'm the virtual assistant",
    rowChoice: "Choose an option",
    rowPick: "Pick one of the fields",
    rowMenu: "See field",
    rowMedia: "scientist photo",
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
    math: ["Maryam Mirzakhani", "First woman to receive the Fields Medal, in 2014.", "Maryam Mirzakhani at the mathematics congress in Seoul, in 2014."],
    physics: ["Sonja Ashauer", "First Brazilian woman with a PhD in physics, from Cambridge, in 1948.", "Black and white portrait of Sonja Ashauer."],
    chemistry: ["Marie Curie", "Nobel Prize in Chemistry in 1911, for discovering radium and polonium.", "Black and white portrait of Marie Curie, around 1920."],
    biology: ["Bertha Lutz", "Biologist at Brazil's National Museum. She studied frogs and fought for women's vote.", "Bertha Lutz smiling, in 1925. Black and white photo."],
    astronomy: ["Vera Rubin", "Measured how galaxies rotate and found evidence of dark matter.", "Vera Rubin, wearing glasses, measuring spectra in 1974. Black and white photo."]
  },
  path: {
    title: "The path of a message",
    lead: "Messages run through functions on AWS. They sleep and only wake up when someone writes.",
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
    title: "Build the conversation with blocks",
    lead: "Each line the robot says is a block. Snap a few in and watch the conversation change on the phone.",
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
    photoAlt: "Editor screen: a start block linked to a message block and an end block, with a chat emulator on the side.",
    photo: "The Bots Channel flow editor"
  },
  panel: {
    title: "One dashboard for the team",
    lead: "See who is waiting, take the conversation and reply, whether it came from WhatsApp, Telegram or Instagram.",
    enter: "Enter the platform",
    tag: "Demo",
    tagText: "made-up data",
    status: { waiting: "Waiting", active: "Active", history: "History" },
    open: "Open",
    chart: "Messages per day",
    chartHint: "Tap an app to turn it on or off. Tap a day to see the numbers.",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Today"],
    day: "Day",
    none: "Turn an app on to see the messages.",
    unlinked: "off",
    botsOn: "Bots on",
    of: "of",
    manage: "Turn on or off",
    bots: ["Welcome", "Questions", "After hours"]
  },
  uses: {
    title: "For every kind of conversation",
    items: [
      { name: "Support", text: "The robot answers what people ask the most. When it takes a person, your team steps in.", ask: "Are you open on Saturday?", say: "Yes, from 9 am to 1 pm.", options: [] },
      { name: "Sales", text: "It greets people, shows the options and hands the conversation to whoever sells.", ask: "I want to see the models.", say: "Pick a type:", options: ["Sneakers", "Boots"] },
      { name: "Marketing", text: "Pictures, links and news arrive inside the conversation itself.", ask: "Anything new?", say: "Yes! See it on the site:", options: ["Open link"] }
    ]
  },
  team: {
    title: "Who makes Bots Channel",
    lucas: "Co-founder & CTO",
    gabriel: "Co-founder & Software Engineer",
    portfolio: "Portfolio",
    photo: "Photo of",
    rescue: "An open page to look for missing people, made in three days during the May 2024 flood in Rio Grande do Sul, Brazil.",
    code: "See the code"
  },
  end: {
    title: "We have closed.",
    text: "Sadly, the project and the support ended in December 2024. The platform demo is still open.",
    org: "Bots Channel on GitHub",
    marks: "WhatsApp, Telegram and Instagram are trademarks of their owners and have no link to Bots Channel.",
    credits: "Photo credits",
    by: "Photo",
    unknown: "unknown author",
    free: "public domain",
    cut: "From Wikimedia Commons. The one of Maryam Mirzakhani is whole; the others were only cropped."
  }
};

export type Copy = typeof pt;
export const COPY: Record<Lang, Copy> = { pt, en };
