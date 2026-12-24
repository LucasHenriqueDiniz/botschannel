# Bots Channel

Registro do Bots Channel, empresa de automação de conversas em WhatsApp, Telegram e Instagram que funcionou em 2024 e encerrou. É uma página só, em português e inglês, sem formulário, preço ou contato.

O fluxo da abertura é o exemplo que vinha no editor original (`studio/NodeOptions.ts`). As cores dos blocos, o `#` e a tela do editor também vêm dos backups. As datas da história são do histórico do Git e do portfólio do Lucas. O painel usa o menu e os nomes do código de 2024, com pessoas e números de mentira.

O que ficou público da empresa está em [github.com/BotsChannel](https://github.com/BotsChannel).

## Comandos

```bash
npm install
npm run dev
npm run build
```

## Onde mexer

- `src/lib/copy.ts`: todo o texto.
- `src/lib/flow.ts`: blocos, tubos e posições, no computador e no celular.
- `src/lib/talk.ts`: a conversa da abertura, que aparece nos três aplicativos, e o que ela faz sozinha até alguém mexer.
- `src/sections/Panel.tsx`: o painel de exemplo e os dados de mentira.

## Cloudflare Pages

Projeto `botschannel-showcase`, pasta de saída `dist`. Os endereços antigos (`/landing`, `/plans`, `/contact`, `/platform`) voltam para o início por `public/_redirects`.
