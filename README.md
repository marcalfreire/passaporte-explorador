# ✈️ Passaporte do Explorador Rique

Jogo educativo para tablet: o Rique viaja de aviãozinho pelo mapa-múndi, cada país é uma fase com
mini-desafios de matemática, inglês, geografia, ciências e lógica, e ao concluir ganha um carimbo
no passaporte e a bandeira na coleção.

Funciona no navegador, sem servidor, sem anúncios e sem coletar dados. O progresso fica salvo
no próprio aparelho.

**Jogar:** https://passaporte-explorador.vercel.app (cópia também em
https://marcalfreire.github.io/passaporte-explorador/)

Na primeira abertura com internet, o jogo se guarda inteiro no aparelho, vozes incluídas
(uns 100 MB; use o Wi-Fi e deixe aberto alguns minutos). Depois funciona 100% offline. A Área
dos Pais mostra "✅ Pronto para jogar sem internet" quando terminar.

### Instalar no tablet

**Android (Chrome):** abra o link → menu **⋮** → **Instalar app** (ou **Adicionar à tela
inicial**) → **Instalar**. O ícone "Passaporte" aparece na tela inicial e abre em tela cheia,
deitado.

**iPad (Safari):** abra o link no **Safari** (não no Chrome) → botão **Compartilhar** (quadrado
com seta) → **Adicionar à Tela de Início** → **Adicionar**. Abra sempre pelo ícone.

## Privacidade

- Nenhum dado sai do aparelho: o progresso (jogadores, países, carimbos, pontos, níveis) fica
  no `localStorage` do próprio tablet.
- Sem anúncios, sem rastreadores, sem login, sem chat e sem links externos.
- O servidor envia uma Content-Security-Policy (`vercel.json`) que só permite carregar e
  conectar no próprio site: mesmo que alguém adicionasse um script externo, o navegador bloquearia.
- Apagar os dados: Área dos Pais → Zerar progresso / Apagar jogador (ou apagar os dados do site
  no navegador).

### Publicar de novo na Vercel

O plano gratuito da Vercel aceita no máximo 5.000 arquivos enviados por dia pela CLI, e o jogo
tem uns 4.400 (quase todos MP3). Por isso a publicação é feita a partir do GitHub: faça push na
`main` e crie a publicação no painel da Vercel (Deployments → Create Deployment → branch `main`),
ou conecte o repositório em Settings → Git para publicar sozinho a cada push.

## Telas

- **Mapa**: continentes e países; o aviãozinho voa até o país escolhido.
- **Fase do país**: 4 desafios de matérias diferentes. No fim, carimbo e bandeira na coleção.
- **Minha Coleção**: as bandeiras conquistadas; as que faltam aparecem em sombra, sem cor.
- **Passaporte**: um carimbo por país, com a data.
- **Área dos Pais** (conta de multiplicação): voz, acertos e erros por matéria, nível, países,
  pontos, tempo jogado, zerar progresso, apagar jogador e se o jogo já está pronto offline.

## Desafios

| Matéria | Nível 1 | Nível 2 | Nível 3 |
| --- | --- | --- | --- |
| 🔢 Matemática | contar até 20, comparar, formas | somar e subtrair até 50, quanto falta | multiplicação, divisão, 2 etapas |
| 🔤 Inglês | cores (ouvir e ler) | números até 20, animais, comidas | frases ("The flag is red and white") |
| 🌎 Geografia | qual bandeira, continente, tocar no continente | vizinhos, mesmo continente, tocar no país | capitais, vizinhos, tocar no país (mesmo continente) |
| 🔬 Ciências e cultura | animal, comida, monumento | onde vive / de onde é | onde fica cada coisa |
| 🧩 Lógica e arte | sequências, pintar copiando, quebra-cabeça 2×2, achar o erro | pintar de memória, quebra-cabeça 2×3, erro sutil | pintar sem espiar, 3×3, achar a única certa |

Cada matéria sobe de nível depois de 3 acertos de primeira seguidos e desce depois de 2 erros
seguidos (`src/config.ts`).

## Jogadores e voz

- Ao abrir, o jogo pergunta **quem vai jogar**. Cada jogador tem nome, bichinho, nível inicial
  e o próprio progresso.
- A **Área dos Pais** (⚙️, protegida por uma conta de multiplicação) escolhe entre a voz
  gravada e a voz do aparelho, e ajusta a velocidade.

## Narração gravada (edge-tts)

O jogo abre numa tela com o botão **Começar**: tablets só liberam o som depois de um toque.
Toda fala toca um MP3 gravado com vozes neurais (pt-BR-FranciscaNeural e en-US-AnaNeural,
`rate -10%`). Se faltar algum MP3, aquela frase usa a voz do navegador. Quando o jogo fala
em inglês, a frase aparece escrita numa legenda embaixo da tela.

- `public/audio/falas.json`: lista de todas as falas (`id`, `texto`, `idioma`). Fica em
  `public/` porque o Vite só publica o que está lá.
- `public/audio/pt/*.mp3` e `public/audio/en/*.mp3`: um arquivo por fala.
- Frases com números ou com o nome do jogador são montadas com pedaços
  ("Você tinha" + 23 + "bandeirinhas"). Os números de 0 a 100 têm MP3 próprio.
- Só os nomes de `NOMES_GRAVADOS` (`src/config.ts`) são gravados. Para outros nomes,
  a voz gravada pula o nome, que continua escrito na tela.
- No código, `speak(pt('...'))` encontra o MP3 pelo texto e `tocarFala(id)` toca pelo id.

Depois de adicionar países, desafios, frases ou nomes:

```bash
npm run falas
```

```bash
pip install edge-tts
```

```bash
python scripts/gerar_audios.py
```

O script só grava os MP3 que ainda não existem (use `--limpar` para apagar os que saíram da
lista e `--forcar` para gravar tudo de novo). Rode `npm test`: um teste avisa se alguma frase
ficou sem gravação.

## Rodar

Precisa do Node.js 20 ou mais novo.

```bash
npm install
```

```bash
npm run dev
```

Abra o endereço que aparecer (normalmente http://localhost:5173).

### Testar no tablet pela rede de casa

```bash
npm run dev -- --host
```

O terminal mostra um endereço "Network" (ex.: `http://192.168.0.10:5173`). Abra no tablet,
conectado ao mesmo Wi-Fi. Toque em algum botão antes de esperar narração: os navegadores só
liberam a voz depois do primeiro toque.

### Outros comandos

| Comando | O que faz |
|---|---|
| `npm test` | Testes (Vitest) |
| `npm run lint` | Lint (oxlint) |
| `npm run build` | Gera a versão final em `dist/` |
| `npm run preview` | Serve a versão final localmente |

## Como adicionar um país

1. Em `src/data/countries.ts`, copie um país parecido e preencha os campos. Confira a bandeira
   com cuidado olhando o SVG em `node_modules/flag-icons/flags/4x3/<código>.svg`:
   - `colors`: todas as cores visíveis; `simpleColors: false` se tiver brasão colorido.
   - `stripes` e `countableStripes`: use `false` quando contar faixas confundiria (faixas finas, campos desiguais).
   - `stars` e `starPoints` (só se todas as estrelas tiverem as mesmas pontas).
   - `shapes`: formas geométricas que aparecem (círculo, cruz, estrela, triângulo...).
   - `geo`: latitude e longitude aproximadas do centro do país (posição do alfinete no mapa).
2. Em `src/data/flagAssets.ts`, adicione os dois `import` da bandeira e as entradas nos mapas.
3. Opcional: em `src/data/paintLayouts.ts`, desenhe a bandeira em partes para o desafio de pintar;
   em `src/data/flagVariants.ts`, diga se ela muda quando espelhada ou virada.
4. Grave as falas novas: `npm run falas` e `python scripts/gerar_audios.py`.
5. Rode `npm test`. Os desafios do país novo são gerados automaticamente, e um teste confere
   os dados da bandeira (cores, vizinhos, desenho para pintar).

## Como adicionar um desafio

Cada matéria tem um arquivo em `src/challenges/` (`math.ts`, `english.ts`, `geography.ts`,
`science.ts`, `logic.ts`) com uma tabela `nível → geradores`. Um gerador é uma função que recebe
`{ country, level, rng, all }` e devolve um desafio, ou `null` se aquele país não tiver o dado
necessário. Para criar um novo:

1. Escreva a função no arquivo da matéria (veja os exemplos existentes).
2. Narre tudo: `prompt`, `hint` e `explain` são listas de falas (`pt('...')` ou `en('...')`).
3. Coloque a função na tabela do nível certo no fim do arquivo.
4. Para um tipo de tela novo (como pintar ou quebra-cabeça), crie o tipo em `src/challenges/types.ts`
   e o componente em `src/components/challenges/`, e ligue os dois em `ChallengeView.tsx`.
5. Grave as falas: `npm run falas` e `python scripts/gerar_audios.py`.
6. Rode `npm test`: o teste confere, para todos os países e níveis, que existe exatamente uma resposta certa.

Para ver um desafio direto no `npm run dev`, abra `http://localhost:5173/#desafio=logic:paint:br:2`
(matéria:tipo:país:nível; o botão "Próximo" sorteia outro).

## Estrutura

```
src/
  config.ts          nome do jogo, regras de nível, países liberados, nomes gravados
  audio/             frases das telas e divisão das frases em pedaços gravados
  data/              países, continentes (mapa), vocabulário, bandeiras, desenhos para pintar
  challenges/        geradores de desafio por matéria (interactive.ts: pintar, quebra-cabeça, mapa)
  game/              estado do jogo, jogadores, níveis adaptativos, progresso
  lib/               storage (localStorage), narração (MP3 + voz do aparelho), confete
  components/        peças de interface e uma tela por tipo de desafio
  screens/           telas (início, mapa, fase, coleção, passaporte, área dos pais)
scripts/
  extrair_falas.ts   gera public/audio/falas.json (npm run falas)
  gerar_audios.py    grava os MP3 com edge-tts
public/audio/        falas.json e os MP3 (pt/ e en/)
```

Bandeiras: [flag-icons](https://github.com/lipis/flag-icons) (licença MIT).
