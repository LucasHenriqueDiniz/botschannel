# Bots Channel

O site do Bots Channel, plataforma de atendimento automático para WhatsApp, Telegram e Instagram, em português e inglês. A empresa encerrou as atividades em dezembro de 2024: o aviso fica no alto da página e no fim. Não há formulário, preço nem contato, porque ninguém mais responde.

São duas páginas:

- `/`: o site.
- `/plataforma`: a plataforma de exemplo, com entrada já preenchida e dados fictícios. Nada é enviado nem guardado, e ela fica fora da busca.

O fluxo da abertura é o exemplo que vinha no editor original (`studio/NodeOptions.ts`), e os nomes das telas são os da plataforma de 2024. O Bot Studio repete a tela de 2024: os tipos de card, as cores, o trilho de ícones, a bandeja de habilidades, as variáveis e o emulador. O que é público da empresa está em [github.com/BotsChannel](https://github.com/BotsChannel).

## Comandos

```bash
npm install
npm run dev
npm test
npm run build
```

## Onde mexer

- `src/lib/copy.ts`: todo o texto do site.
- `src/lib/flow.ts`: blocos, tubos e posições da abertura, no computador e no celular.
- `src/lib/talk.ts`: a conversa de cada celular da abertura e o que o da frente faz sozinho até alguém mexer.
- `src/platform/copy.ts`: o texto da plataforma de exemplo e o passeio. O do Bot Studio fica em `studio/words.ts`.
- `src/platform/data.ts`: as conversas, os números e os bots fictícios.
- `src/platform/studio/`: o Bot Studio, com o editor de fluxo e o emulador. `flow.ts` tem as regras do fluxo, `talk.ts` conduz a conversa e `samples.ts` traz os três fluxos prontos. Os três rodam sem navegador, e `npm test` cobre as regras.

## Cloudflare Pages

Projeto `botschannel-showcase`, pasta de saída `dist`. Os endereços antigos redirecionam por `public/_redirects`: `/landing`, `/plans` e `/contact` para o início, `/platform` para `/plataforma`.
