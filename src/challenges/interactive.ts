/**
 * Desafios interativos: pintar a bandeira, quebra-cabeça, achar a bandeira com erro
 * (lógica e arte) e tocar no mapa (geografia).
 */
import { CONTINENT_BY_ID } from '../data/continents'
import { FLIP_DIFFERS, MIRROR_DIFFERS } from '../data/flagVariants'
import { PAINT_LAYOUTS } from '../data/paintLayouts'
import type { FlagColor } from '../data/types'
import { pt } from '../lib/speech'
import type { ChoiceChallenge, FlagVariant, Generator, GenContext, MapChallenge, Option, PaintChallenge, PuzzleChallenge } from './types'
import { named, otherCountries } from './util'

const ALL_COLORS: FlagColor[] = ['red', 'white', 'blue', 'lightblue', 'green', 'yellow', 'black', 'orange']

// ───────────── Pintar a bandeira ─────────────

export const paint: Generator = (ctx) => {
  const { country: c, level, rng } = ctx
  const layout = PAINT_LAYOUTS[c.code]
  if (!layout) return null
  const needed = [...new Set(layout.regions.map((r) => r.color))]
  const extra = rng.sample(
    ALL_COLORS.filter((x) => !needed.includes(x)),
    level,
  )
  const mode: PaintChallenge['mode'] = level === 1 ? 'copy' : level === 2 ? 'memory' : 'hard'
  const prompt =
    mode === 'copy'
      ? [pt(`Pinte a bandeira ${c.of}! Toque numa cor e depois na parte da bandeira.`)]
      : [pt(`Olhe bem a bandeira ${c.of}. Depois, pinte de memória!`)]
  return {
    kind: 'paint',
    id: 'logic:paint',
    subject: 'logic',
    level,
    flag: c.code,
    mode,
    palette: rng.shuffle([...needed, ...extra]),
    text: mode === 'copy' ? 'Pinte a bandeira!' : 'Pinte de memória!',
    prompt,
    hint: [pt('As partes com estrelinha ainda estão com a cor errada. Olhe de novo e tente outra cor.')],
    explain: [pt(`Que obra de arte! A bandeira ${c.of} ficou perfeita.`)],
  }
}

// ───────────── Quebra-cabeça ─────────────

const PUZZLE_SIZE: Record<1 | 2 | 3, [number, number]> = { 1: [2, 2], 2: [2, 3], 3: [3, 3] }

export const puzzle: Generator = (ctx) => {
  const { country: c, level, rng } = ctx
  const [rows, cols] = PUZZLE_SIZE[level]
  const n = rows * cols
  let start = rng.shuffle(Array.from({ length: n }, (_, i) => i))
  // Garante que começa embaralhado de verdade (pelo menos metade fora do lugar).
  for (let tries = 0; start.filter((p, i) => p !== i).length < Math.ceil(n / 2) && tries < 20; tries++)
    start = rng.shuffle(start)
  if (start.every((p, i) => p === i)) start = [...start.slice(1), start[0]]
  const result: PuzzleChallenge = {
    kind: 'puzzle',
    id: 'logic:puzzle',
    subject: 'logic',
    level,
    flag: c.code,
    rows,
    cols,
    start,
    reference: level < 3,
    text: 'Monte a bandeira!',
    prompt: [pt(`Monte o quebra-cabeça da bandeira ${c.of}! Toque em duas peças para trocar de lugar.`)],
    hint: [pt('Comece pelos cantos. Qual peça fica em cima, do lado esquerdo?')],
    explain: [pt(`Montou! Essa é a bandeira ${c.of}.`)],
  }
  return result
}

// ───────────── Ache a bandeira com erro ─────────────

const VARIANT_SAY: Record<FlagVariant, string> = {
  hue: 'com as cores trocadas',
  hue2: 'com as cores trocadas',
  mirror: 'espelhada, virada de lado',
  flip: 'de cabeça para baixo',
  gray: 'sem cor',
}

export const findError: Generator = (ctx) => {
  const { country: c, level, rng } = ctx
  const subtle: FlagVariant[] = [
    ...(MIRROR_DIFFERS.has(c.code) ? (['mirror'] as const) : []),
    ...(FLIP_DIFFERS.has(c.code) ? (['flip'] as const) : []),
  ]
  const ok = (i: number): Option => ({ id: `ok${i}`, flag: c.code, say: pt(c.name.pt) })
  const bad = (v: FlagVariant): Option => ({ id: v, flag: c.code, variant: v, say: pt(c.name.pt) })
  const base: Pick<ChoiceChallenge, 'kind' | 'subject' | 'level'> = { kind: 'choice', subject: 'logic', level }

  if (level === 3) {
    // Só UMA está certa: três erros diferentes.
    const wrong = rng.sample<FlagVariant>([...subtle, 'hue', 'hue2', 'gray'], 3)
    const options = rng.shuffle([ok(0), ...wrong.map(bad)])
    return {
      ...base,
      id: 'logic:find-right',
      text: 'Só uma está certa!',
      prompt: [pt(`Três bandeiras ${c.of} estão com erro. Qual é a bandeira certa?`)],
      options,
      answer: 'ok0',
      hint: [pt('Olhe as cores, e veja se alguma está de cabeça para baixo ou virada de lado.')],
      explain: [pt(`Isso! Essa é a bandeira ${c.of} de verdade.`)],
    }
  }
  const v: FlagVariant = level === 2 && subtle.length ? rng.pick(subtle) : 'hue'
  const options = rng.shuffle([ok(0), ok(1), ok(2), bad(v)])
  return {
    ...base,
    id: 'logic:find-error',
    text: 'Qual está errada?',
    prompt: [pt(`Uma destas bandeiras ${c.of} está errada. Qual?`)],
    options,
    answer: v,
    hint: [
      pt(
        v === 'hue' || v === 'hue2'
          ? 'Olhe bem as cores de cada uma.'
          : 'As cores estão certas. Olhe a posição: alguma está virada?',
      ),
    ],
    explain: [pt(`Achou! Essa estava ${VARIANT_SAY[v]}.`)],
  }
}

// ───────────── Tocar no mapa ─────────────

export const mapContinent: Generator = (ctx: GenContext) => {
  const { country: c, level } = ctx
  const k = CONTINENT_BY_ID[c.continent]
  const result: MapChallenge = {
    kind: 'map',
    id: 'geography:map-continent',
    subject: 'geography',
    level,
    mode: 'continent',
    answer: c.continent,
    text: `Onde fica ${named(c)}?`,
    prompt: [pt(`Toque no continente onde fica ${named(c)}.`)],
    hint: [pt(`Dica: no mapa do jogo, esse continente é ${k.colorName}.`)],
    explain: [pt(`Isso! ${c.name.pt} fica na ${k.name.pt}.`)],
  }
  return result
}

export const mapPoint: Generator = (ctx: GenContext) => {
  const { country: c, level, rng, all } = ctx
  // Nível 3: pontos no mesmo continente (mais difícil), se houver países suficientes.
  const same = all.filter((o) => o.continent === c.continent && o.code !== c.code)
  const others =
    level === 3 && same.length >= 3
      ? rng.sample(same, 3)
      : otherCountries(all, c, 3, rng, (o) => o.continent !== c.continent)
  const k = CONTINENT_BY_ID[c.continent]
  const result: MapChallenge = {
    kind: 'map',
    id: 'geography:map-point',
    subject: 'geography',
    level,
    mode: 'point',
    answer: c.code,
    points: rng.shuffle([c.code, ...others.map((o) => o.code)]),
    text: `Onde fica ${named(c)}?`,
    prompt: [pt(`Toque no ponto do mapa onde fica ${named(c)}.`)],
    hint: [pt(`Lembre: ${c.name.pt} fica na ${k.name.pt}.`)],
    explain: [pt(`Isso! Aí fica ${named(c)}.`)],
  }
  return result
}
