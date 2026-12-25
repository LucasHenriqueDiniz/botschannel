# Bots Channel

O site do Bots Channel, plataforma de atendimento automático para WhatsApp, Telegram e Instagram, em português e inglês. A empresa encerrou as atividades em dezembro de 2024: o aviso fica no alto da página e no fim. Não há formulário, preço nem contato, porque ninguém mais responde.

São três páginas:

- `/`: o site.
- `/plataforma`: a plataforma de exemplo, com entrada já preenchida e dados fictícios. Tem conta logada, equipe com cargos e permissões, e configurações que valem no resto das telas. Nada sai do navegador, e ela fica fora da busca.
- `/resgate-rs`: a história do Resgate RS, com uma reconstrução da busca feita só com pessoas inventadas. O aviso no alto diz que a plataforma saiu do ar e traz os telefones de emergência.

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
- `src/platform/data.ts`: as conversas, os números, os bots e a equipe, todos fictícios.
- `src/platform/staff.ts`: quem pode o quê. Permissão nova entra em `PERMS`, no texto de `copy.ts` e na tela que ela trava. `company.ts` leva o horário e a mensagem de Configurações para o fluxo "Fora do horário".
- `src/platform/studio/`: o Bot Studio, com o editor de fluxo e o emulador. `flow.ts` tem as regras do fluxo, `talk.ts` conduz a conversa e `samples.ts` traz os três fluxos prontos. As regras de `studio/`, `staff.ts` e `company.ts` rodam sem navegador, e `npm test` as cobre.
- `src/rescue/`: a página do Resgate RS. `copy.ts` tem o texto, com os horários dos commits de [BotsChannel/resgate-rs](https://github.com/BotsChannel/resgate-rs), `people.ts` tem as pessoas inventadas e a busca, e `Scene.tsx` desenha o bairro. Não entram número de pessoas, de acessos ou de reencontros, foto de ninguém nem campo para escrever.
- `public/sitemap.xml`: página nova que deva aparecer na busca entra aqui.

## Cloudflare Pages

Projeto `botschannel-showcase`, pasta de saída `dist`. Ele não está ligado ao Git: publica-se o artefato `dist` do CI com `wrangler pages deploy`. Os endereços antigos redirecionam por `public/_redirects`: `/landing`, `/plans` e `/contact` para o início, `/platform` para `/plataforma`.
