# ✈️ Passaporte do Explorador Rique

Jogo educativo para tablet: o Rique viaja de aviãozinho pelo mapa-múndi, cada país é uma fase com
mini-desafios de matemática, inglês, geografia, ciências e lógica, e ao concluir ganha um carimbo
no passaporte e a bandeira na coleção.

Funciona no navegador, sem servidor, sem anúncios e sem coletar dados. O progresso fica salvo
no próprio aparelho.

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
3. Rode `npm test`. Os desafios do país novo são gerados automaticamente.

## Como adicionar um desafio

Cada matéria tem um arquivo em `src/challenges/` (`math.ts`, `english.ts`, `geography.ts`,
`science.ts`, `logic.ts`) com uma tabela `nível → geradores`. Um gerador é uma função que recebe
`{ country, level, rng, all }` e devolve um desafio, ou `null` se aquele país não tiver o dado
necessário. Para criar um novo:

1. Escreva a função no arquivo da matéria (veja os exemplos existentes).
2. Narre tudo: `prompt`, `hint` e `explain` são listas de falas (`pt('...')` ou `en('...')`).
3. Coloque a função na tabela do nível certo no fim do arquivo.
4. Rode `npm test`: o teste confere, para todos os países e níveis, que a resposta está entre as opções.

## Estrutura

```
src/
  config.ts          nome do jogador, regras de nível, países liberados
  data/              países, continentes (mapa), vocabulário, bandeiras
  challenges/        geradores de desafio por matéria
  game/              estado do jogo, níveis adaptativos, progresso
  lib/               storage (localStorage), narração, confete
  components/        peças de interface
  screens/           telas (início, mapa, fase do país...)
```

Bandeiras: [flag-icons](https://github.com/lipis/flag-icons) (licença MIT).
