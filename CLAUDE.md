# Passaporte do Explorador Rique — convenções

Jogo educativo web para uma criança de 6 anos ("Rique") com hiperfoco em bandeiras.
As bandeiras são a motivação; o conteúdo é matemática, inglês, geografia, ciências/cultura e lógica.

## Stack
- Vite + React + TypeScript, sem backend e sem router (a tela atual é estado em `GameContext`).
- Bandeiras: SVGs do pacote `flag-icons`, importados um a um em `src/data/flagAssets.ts`.
  **Nunca use emoji de bandeira** (não aparecem no Windows).
- Narração: `src/lib/speech.ts` (`speak`, `pt()`, `en()`, `tocarFala(id)`). Toca MP3 gravados
  (`public/audio/`, gerados por `npm run falas` + `python scripts/gerar_audios.py` com edge-tts)
  e cai na Web Speech API quando falta gravação.
- Progresso: sempre via `src/game/progress.ts` → `src/lib/storage.ts`. Nunca acesse `localStorage` direto.
- Testes: Vitest (`npm test`). PWA: `vite-plugin-pwa` em `vite.config.ts` (precache de tudo, MP3 incluídos: 100% offline). Publicação: Vercel (`vercel.json`, com CSP só para o próprio site) e GitHub Pages.

## Regras do produto (não quebrar)
- Interface em pt-BR; só os desafios de inglês falam inglês (`en()`).
- **Toda** pergunta e **todo** feedback são narrados. Todo texto de opção que a criança precisaria ler tem `say`.
- Erro nunca pune: sem vidas, sem tempo, sem som de erro. Incentivo + dica + nova tentativa.
- Botões grandes (≥ 64 px), pouco texto, confete no acerto.
- Sem anúncios, links externos, coleta de dados, chat, ou qualquer requisição de rede em runtime.
- Vários jogadores por aparelho (`src/game/players.ts`), cada um com seu progresso (`progress:<id>`).
  Nas falas, use o nome do jogador atual (`usePlayerName()`) e `g(player, 'o', 'a')` para concordância.
- Inglês é sempre **falado e escrito**: `text` traz a frase completa, opções têm `word`, e há `translation`.
- Frases fixas das telas ficam em `src/audio/frases.ts` (o extrator usa as mesmas funções).
  Ao mudar qualquer texto falado, rode `npm run falas` e `python scripts/gerar_audios.py`;
  `src/audio/falas.test.ts` falha se faltar alguma frase em falas.json ou algum MP3.
- Inglês falado aparece também como legenda (`Caption`).

## Dados primeiro
- `src/data/countries.ts` é a fonte única de verdade. Desafios são **gerados** a partir dos dados.
- Dados de bandeira precisam ser conferidos com o SVG. Use `countableStripes: false` /
  `simpleColors: false` quando a contagem for ambígua para uma criança, em vez de chutar.
- Geradores (`src/challenges/*.ts`) são funções puras `(ctx) => Challenge | null`.
  Retorne `null` quando o país não tiver o dado necessário; não invente.
  Use sempre o `rng` recebido (determinismo nos testes), nunca `Math.random` dentro de geradores.
- Cada desafio precisa ter exatamente uma resposta correta entre as opções.
- Tipos de desafio (`kind`): `choice` (opções), `paint`, `puzzle` e `map`. Cada tipo tem um componente em
  `src/components/challenges/`, ligado em `ChallengeView.tsx`, e usa `useFeedback` + `ChallengeShell`
  (acerto, erro, narração e botão "Próximo" iguais em todos).
- `src/data/countries.test.ts` valida os dados (bandeiras do flag-icons, vizinhos de mão dupla, cores).

## Estilo de código
- Componentes em `src/components`, telas em `src/screens`, lógica pura em `src/game` e `src/challenges`.
- Textos em português nos comentários e na UI; identificadores em inglês.
- Rode `npx tsc -b`, `npm run lint` e `npm test` antes de commitar.
