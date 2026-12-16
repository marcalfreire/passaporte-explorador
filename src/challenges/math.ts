import { SHAPES } from '../data/vocab'
import type { Country, FlagShape } from '../data/types'
import { pt } from '../lib/speech'
import type { ChoiceChallenge, GenContext, Generator, GeneratorTable } from './types'
import { colorNamesPt, flagOption, numberOptions, optionCount, otherCountries } from './util'

type Countable = 'colors' | 'stripes' | 'stars'

const NOUN: Record<Countable, { one: string; many: string }> = {
  colors: { one: 'cor', many: 'cores' },
  stripes: { one: 'faixa', many: 'faixas' },
  stars: { one: 'estrela', many: 'estrelas' },
}

/** Quantidade "contável sem ambiguidade" de um elemento, ou null. */
export function countOf(c: Country, what: Countable): number | null {
  const f = c.flag
  if (what === 'colors') return f.simpleColors ? f.colors.length : null
  if (what === 'stripes') return f.countableStripes && f.stripes > 0 ? f.stripes : null
  return f.stars > 0 ? f.stars : null
}

function base(ctx: GenContext, id: string): Pick<ChoiceChallenge, 'kind' | 'id' | 'subject' | 'level'> {
  return { kind: 'choice', id: `math:${id}`, subject: 'math', level: ctx.level }
}

function countHint(what: Countable, c: Country): string {
  if (what === 'colors') return 'Aponte com o dedinho para cada cor diferente e vá contando.'
  if (what === 'stripes')
    return c.flag.stripeDirection === 'vertical'
      ? 'As faixas estão em pé. Conte da esquerda para a direita.'
      : 'As faixas estão deitadas. Conte de cima para baixo.'
  return 'Conte as estrelas uma por uma. Pode usar o dedinho!'
}

// ───────────── Nível 1: contar até 10 ─────────────

const countCopies: Generator = (ctx) => {
  const { country: c, rng } = ctx
  const n = rng.int(2, 9)
  return {
    ...base(ctx, 'copies'),
    text: 'Quantas bandeiras?',
    prompt: [pt(`Quantas bandeiras ${c.of} você está vendo?`)],
    visual: { groups: [{ flag: c.code, count: n }] },
    options: numberOptions(n, optionCount(ctx.level), rng, { min: 1 }),
    answer: `n${n}`,
    hint: [pt('Toque em cada bandeira com o dedinho e conte em voz alta.')],
    explain: [pt(`São ${n} bandeiras!`)],
  }
}

function countElement(what: Countable): Generator {
  return (ctx) => {
    const { country: c, rng } = ctx
    const n = countOf(c, what)
    if (n === null || n > 10) return null
    const noun = n === 1 ? NOUN[what].one : NOUN[what].many
    const explain =
      what === 'colors'
        ? `${colorNamesPt(c.flag.colors)}: ${n} cores!`
        : `A bandeira ${c.of} tem ${n} ${noun}!`
    return {
      ...base(ctx, `count-${what}`),
      text: `Quantas ${NOUN[what].many}?`,
      prompt: [pt(`Quantas ${NOUN[what].many} tem a bandeira ${c.of}?`)],
      visual: { flags: [c.code] },
      options: numberOptions(n, optionCount(ctx.level), rng, { min: 1 }),
      answer: `n${n}`,
      hint: [pt(countHint(what, c))],
      explain: [pt(explain)],
    }
  }
}

const starPoints: Generator = (ctx) => {
  const { country: c, rng } = ctx
  const n = c.flag.starPoints
  if (!n) return null
  return {
    ...base(ctx, 'star-points'),
    text: 'Quantas pontas tem a estrela?',
    prompt: [pt(`Olhe uma estrela da bandeira ${c.of}. Quantas pontas ela tem?`)],
    visual: { flags: [c.code], emoji: '⭐' },
    options: numberOptions(n, optionCount(ctx.level), rng, { min: 3 }),
    answer: `n${n}`,
    hint: [pt('Escolha uma estrela e conte as pontinhas dela, uma por uma.')],
    explain: [pt(`Isso! Cada estrela tem ${n} pontas.`)],
  }
}

const GEOMETRIC: FlagShape[] = ['circle', 'rhombus', 'star', 'cross', 'triangle', 'square', 'crescent']

const shapeInFlag: Generator = (ctx) => {
  const { country: c, rng } = ctx
  const has = c.flag.shapes.filter((s) => GEOMETRIC.includes(s))
  if (!has.length) return null
  const shape = rng.pick(has)
  const others = rng.sample(
    GEOMETRIC.filter((s) => !c.flag.shapes.includes(s)),
    optionCount(ctx.level) - 1,
  )
  const name = SHAPES[shape]!
  return {
    ...base(ctx, 'shape'),
    text: 'Qual forma aparece na bandeira?',
    prompt: [pt(`Qual destas formas aparece na bandeira ${c.of}?`)],
    visual: { flags: [c.code] },
    options: rng.shuffle([shape, ...others]).map((s) => ({
      id: s,
      shape: s,
      say: pt(SHAPES[s]!.pt),
    })),
    answer: shape,
    hint: [pt('Olhe bem para os desenhos dentro da bandeira. Toque no alto-falante de cada forma para ouvir o nome.')],
    explain: [pt(`Isso! A bandeira ${c.of} tem ${name.article} ${name.pt}.`)],
  }
}

const compareColors: Generator = (ctx) => {
  const { country: c, rng, all } = ctx
  const mine = countOf(c, 'colors')
  if (mine === null) return null
  const [other] = otherCountries(all, c, 1, rng, (o) => {
    const n = countOf(o, 'colors')
    return n !== null && n !== mine
  })
  if (!other) return null
  const winner = mine > other.flag.colors.length ? c : other
  return {
    ...base(ctx, 'compare-colors'),
    text: 'Qual tem mais cores?',
    prompt: [pt('Qual destas bandeiras tem mais cores?')],
    options: rng.shuffle([flagOption(c, true), flagOption(other, true)]),
    answer: winner.code,
    hint: [pt('Conte as cores de uma bandeira, depois as cores da outra. Qual número é maior?')],
    explain: [
      pt(
        `A bandeira ${c.of} tem ${mine} cores e a ${other.of} tem ${other.flag.colors.length}. Ganhou a ${winner.of}!`,
      ),
    ],
  }
}

// ───────────── Nível 2: somar e subtrair até 20 ─────────────

const addCopies: Generator = (ctx) => {
  const { country: c, rng } = ctx
  const a = rng.int(2, 9)
  const b = rng.int(2, Math.min(9, 20 - a))
  const sum = a + b
  return {
    ...base(ctx, 'add-copies'),
    text: `${a} + ${b} = ?`,
    prompt: [pt(`Você tinha ${a} bandeiras ${c.of} e ganhou mais ${b}. Quantas bandeiras você tem agora?`)],
    visual: { groups: [{ flag: c.code, count: a }, { flag: c.code, count: b }], op: '+', equation: `${a} + ${b} = ?` },
    options: numberOptions(sum, optionCount(ctx.level), rng),
    answer: `n${sum}`,
    hint: [pt(`Comece no ${a} e conte mais ${b} nos dedinhos.`)],
    explain: [pt(`${a} mais ${b} é igual a ${sum}!`)],
  }
}

const subtractCopies: Generator = (ctx) => {
  const { country: c, rng } = ctx
  const a = rng.int(6, 15)
  const b = rng.int(1, Math.min(9, a - 1))
  const res = a - b
  return {
    ...base(ctx, 'sub-copies'),
    text: `${a} − ${b} = ?`,
    prompt: [pt(`Você tinha ${a} adesivos da bandeira ${c.of} e deu ${b} para um amigo. Quantos sobraram?`)],
    visual: { groups: [{ flag: c.code, count: a }], equation: `${a} − ${b} = ?` },
    options: numberOptions(res, optionCount(ctx.level), rng),
    answer: `n${res}`,
    hint: [pt(`Comece no ${a} e conte ${b} para trás.`)],
    explain: [pt(`${a} menos ${b} é igual a ${res}!`)],
  }
}

function addBetweenFlags(what: Countable): Generator {
  return (ctx) => {
    const { country: c, rng, all } = ctx
    const a = countOf(c, what)
    if (a === null || a > 15) return null
    const [other] = otherCountries(all, c, 1, rng, (o) => {
      const b = countOf(o, what)
      return b !== null && a + b <= 20
    })
    if (!other) return null
    const b = countOf(other, what)!
    const sum = a + b
    const noun = NOUN[what].many
    return {
      ...base(ctx, `add-${what}`),
      text: `${a} + ${b} = ?`,
      prompt: [
        pt(`A bandeira ${c.of} tem ${a} ${a === 1 ? NOUN[what].one : noun}.`),
        pt(`A bandeira ${other.of} tem ${b} ${b === 1 ? NOUN[what].one : noun}.`),
        pt(`Quantas ${noun} as duas têm juntas?`),
      ],
      visual: { flags: [c.code, other.code], equation: `${a} + ${b} = ?` },
      options: numberOptions(sum, optionCount(ctx.level), rng),
      answer: `n${sum}`,
      hint: [pt(`Junte as duas: comece no ${Math.max(a, b)} e conte mais ${Math.min(a, b)}.`)],
      explain: [pt(`${a} mais ${b} dá ${sum} ${noun}!`)],
    }
  }
}

function differenceBetweenFlags(what: Countable, max: number): Generator {
  return (ctx) => {
    const { country: c, rng, all } = ctx
    const a = countOf(c, what)
    if (a === null || a > max) return null
    const [other] = otherCountries(all, c, 1, rng, (o) => {
      const b = countOf(o, what)
      return b !== null && b !== a && b <= max
    })
    if (!other) return null
    const b = countOf(other, what)!
    const [big, small] = a > b ? [c, other] : [other, c]
    const bigN = Math.max(a, b)
    const smallN = Math.min(a, b)
    const diff = bigN - smallN
    const noun = NOUN[what].many
    return {
      ...base(ctx, `diff-${what}`),
      text: `${bigN} − ${smallN} = ?`,
      prompt: [
        pt(`A bandeira ${big.of} tem ${bigN} ${noun}. A bandeira ${small.of} tem ${smallN}.`),
        pt(`Quantas ${noun} a ${big.of} tem a mais?`),
      ],
      visual: { flags: [big.code, small.code], equation: `${bigN} − ${smallN} = ?` },
      options: numberOptions(diff, optionCount(ctx.level), rng),
      answer: `n${diff}`,
      hint: [pt(`Comece no ${smallN} e conte até chegar no ${bigN}. Quantos passos você deu?`)],
      explain: [pt(`${bigN} menos ${smallN} é ${diff}!`)],
    }
  }
}

// ───────────── Nível 3: duas etapas e multiplicação ─────────────

function multiply(what: Countable): Generator {
  return (ctx) => {
    const { country: c, rng } = ctx
    const per = countOf(c, what)
    if (per === null || per < 2 || per > 6) return null
    const n = rng.int(2, per <= 3 ? 5 : 3)
    const total = per * n
    const noun = NOUN[what].many
    return {
      ...base(ctx, `mul-${what}`),
      text: `${n} × ${per} = ?`,
      prompt: [
        pt(`Cada bandeira ${c.of} tem ${per} ${noun}.`),
        pt(`Quantas ${noun} tem ao todo em ${n} bandeiras?`),
      ],
      visual: { groups: [{ flag: c.code, count: n }], equation: `${n} × ${per} = ?` },
      options: numberOptions(total, 4, rng),
      answer: `n${total}`,
      hint: [pt(`Conte de ${per} em ${per}: uma bandeira, ${per}; duas bandeiras, ${per * 2}...`)],
      explain: [pt(`${n} vezes ${per} é igual a ${total}!`)],
    }
  }
}

const twoSteps: Generator = (ctx) => {
  const { country: c, rng } = ctx
  const a = rng.int(5, 12)
  const b = rng.int(2, 8)
  const d = rng.int(1, Math.min(9, a + b - 1))
  const res = a + b - d
  return {
    ...base(ctx, 'two-steps'),
    text: `${a} + ${b} − ${d} = ?`,
    prompt: [
      pt(`Você tinha ${a} bandeirinhas ${c.of}.`),
      pt(`Ganhou mais ${b} e depois deu ${d} para a sua professora.`),
      pt('Com quantas você ficou?'),
    ],
    visual: { flags: [c.code], equation: `${a} + ${b} − ${d} = ?` },
    options: numberOptions(res, 4, rng),
    answer: `n${res}`,
    hint: [pt(`Faça em duas partes. Primeiro: ${a} mais ${b}. Depois tire ${d}.`)],
    explain: [pt(`${a} mais ${b} dá ${a + b}. Tirando ${d}, ficam ${res}!`)],
  }
}

export const MATH: GeneratorTable = {
  1: [
    countCopies,
    countElement('colors'),
    countElement('stripes'),
    countElement('stars'),
    starPoints,
    shapeInFlag,
    compareColors,
  ],
  2: [
    addCopies,
    subtractCopies,
    addBetweenFlags('colors'),
    addBetweenFlags('stars'),
    addBetweenFlags('stripes'),
    differenceBetweenFlags('colors', 20),
    differenceBetweenFlags('stars', 20),
  ],
  3: [
    multiply('colors'),
    multiply('stripes'),
    multiply('stars'),
    twoSteps,
    differenceBetweenFlags('stars', 30),
    differenceBetweenFlags('stripes', 30),
  ],
}
