# Bots Channel

Registro do Bots Channel, empresa de automação de conversas em WhatsApp, Telegram e Instagram que funcionou em 2024 e encerrou. É uma página só, em português e inglês, sem formulário, preço ou contato.

O fluxo da abertura é o exemplo que vinha no editor original ([botschannel-platform-backup](https://github.com/LucasHenriqueDiniz/botschannel-platform-backup), `app/[language]/studio/NodeOptions.ts`). As cores dos blocos, o `#` e a tela do editor também vêm dos backups. As datas da história são do histórico do Git e do portfólio do Lucas.

## Comandos

```bash
npm install
npm run dev
npm run build          # publicação
npm run build:previa   # mostra, tracejado, o que o Lucas ainda precisa escrever
```

## Onde mexer

- `src/lib/copy.ts`: todo o texto. `LACUNAS` guarda o que falta: enquanto estiver vazio, a página publicada não mostra nada.
- `src/lib/flow.ts`: blocos, tubos e posições, no computador e no celular.
- `src/lib/talk.ts`: a conversa de cada pessoa e o que acontece quando ninguém mexe.

## Cloudflare Pages

Projeto `botschannel-showcase`, pasta de saída `dist`. Os endereços antigos (`/landing`, `/plans`, `/contact`, `/platform`) voltam para o início por `public/_redirects`.
