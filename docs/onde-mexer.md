# Bots Channel: onde mexer

- `src/lib/copy.ts`: todo o texto do site.
- `src/lib/flow.ts`: blocos, tubos e posições da abertura, no computador e no celular.
- `src/lib/talk.ts`: a conversa de cada celular da abertura, a consulta ao banco de dados antes da ficha da cientista e o que o celular da frente faz sozinho até alguém mexer. `npm test` cobre a ordem da consulta e o desenho do fluxo.
- `src/lib/photos.ts`: as fotos do cartão da cientista, com autor, licença e página de origem. O rodapé monta os créditos a partir daí, e a foto fica em `src/assets/scientists/`. Só recorte e tamanho.
- `src/platform/copy.ts`: o texto da plataforma de exemplo e o passeio. O do Bot Studio fica em `studio/words.ts`.
- `src/platform/data.ts`: as conversas, os números, os bots e a equipe, todos fictícios.
- `src/platform/staff.ts`: quem pode o quê. Permissão nova entra em `PERMS`, no texto de `copy.ts` e na tela que ela trava. `company.ts` leva o horário e a mensagem de Configurações para o fluxo "Fora do horário".
- `src/platform/studio/`: o Bot Studio, com o editor de fluxo e o emulador. `flow.ts` tem as regras do fluxo, `talk.ts` conduz a conversa e `samples.ts` traz os três fluxos prontos. As regras de `studio/`, `staff.ts` e `company.ts` rodam sem navegador, e `npm test` as cobre.

## Cloudflare Pages

Projeto `botschannel-showcase`, pasta de saída `dist`. Ele não está ligado ao Git: publica-se o artefato `dist` do CI com `wrangler pages deploy`. Os endereços antigos redirecionam por `public/_redirects`: `/landing`, `/plans` e `/contact` para o início, `/platform` para `/plataforma`.
