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

const noun = (what: Countable, n: number) => (n === 1 ? NOUN[what].one : NOUN[what].many)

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
      : 'As faixas estão deitadas. Conte de cima para baixo, sem pular nenhuma.'
  return 'Conte as estrelas uma por uma. Pode usar o dedinho!'
}

// ───────────── Nível 1: contar até 20, comparar e formas ─────────────

const countCopies: Generator = (ctx) => {
  const { country: c, rng } = ctx
  const n = rng.int(7, 16)
  return {
    ...base(ctx, 'copies'),
    text: 'Quantas bandeiras?',
    prompt: [pt(`Quantas bandeiras ${c.of} você está vendo?`)],
    visual: { groups: [{ flag: c.code, count: n }] },
    options: numberOptions(n, optionCount(ctx.level), rng, { min: 1 }),
    answer: `n${n}`,
    hint: [pt('Toque em cada bandeira com o dedinho e conte em voz alta. Conte de linha em linha.')],
    explain: [pt(`São ${n} bandeiras!`)],
  }
}

function countElement(what: Countable): Generator {
  return (ctx) => {
    const { country: c, rng } = ctx
    const n = countOf(c, what)
    if (n === null || n > 20) return null
    const explain =
      what === 'colors' ? `${colorNamesPt(c.flag.colors)}: ${n} cores!` : `A bandeira ${c.of} tem ${n} ${noun(what, n)}!`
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
  if (!n || c.flag.stars < 2 || c.flag.stars > 6) return null
  const total = n * c.flag.stars
  return {
    ...base(ctx, 'star-points'),
    text: 'Quantas pontas ao todo?',
    prompt: [
      pt(`Cada estrela da bandeira ${c.of} tem ${n} pontas.`),
      pt(`A bandeira tem ${c.flag.stars} estrelas. Quantas pontas são ao todo?`),
    ],
    visual: { flags: [c.code], equation: `${c.flag.stars} estrelas × ${n} pontas` },
    options: numberOptions(total, optionCount(ctx.level), rng, { min: 3 }),
    answer: `n${total}`,
    hint: [pt(`Conte de ${n} em ${n}: ${Array.from({ length: Math.min(3, c.flag.stars) }, (_, i) => n * (i + 1)).join(', ')}...`)],
    explain: [pt(`Isso! ${c.flag.stars} vezes ${n} dá ${total} pontas.`)],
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
    options: rng.shuffle([shape, ...others]).map((s) => ({ id: s, shape: s, caption: SHAPES[s]!.pt, say: pt(SHAPES[s]!.pt) })),
    answer: shape,
    hint: [pt('Olhe bem para os desenhos dentro da bandeira.')],
    explain: [pt(`Isso! A bandeira ${c.of} tem ${name.article} ${name.pt}.`)],
  }
}

/** "Qual destas bandeiras tem mais estrelas/cores/faixas?" com 3 bandeiras. */
function compareMost(what: Countable): Generator {
  return (ctx) => {
    const { country: c, rng, all } = ctx
    const mine = countOf(c, what)
    if (mine === null) return null
    const pool = otherCountries(all, c, 20, rng, (o) => countOf(o, what) !== null)
    const picked = [c]
    for (const o of pool) {
      if (picked.length === 3) break
      if (!picked.some((p) => countOf(p, what) === countOf(o, what))) picked.push(o)
    }
    if (picked.length < 3) return null
    const winner = picked.reduce((a, b) => (countOf(a, what)! > countOf(b, what)! ? a : b))
    return {
      ...base(ctx, `most-${what}`),
      text: `Qual tem mais ${NOUN[what].many}?`,
      prompt: [pt(`Qual destas bandeiras tem mais ${NOUN[what].many}?`)],
      options: rng.shuffle(picked).map((o) => flagOption(o, true)),
      answer: winner.code,
      hint: [pt(`Conte as ${NOUN[what].many} de cada bandeira e compare os números.`)],
      explain: [
        pt(picked.map((o) => `${o.name.pt} tem ${countOf(o, what)}`).join('. ') + '.'),
        pt(`Ganhou ${winner.name.pt}!`),
      ],
    }
  }
}

// ───────────── Nível 2: somar e subtrair até 50 ─────────────

const addCopies: Generator = (ctx) => {
  const { country: c, rng } = ctx
  const a = rng.int(8, 25)
  const b = rng.int(5, Math.min(20, 50 - a))
  const sum = a + b
  return {
    ...base(ctx, 'add-copies'),
    text: `${a} + ${b} = ?`,
    prompt: [pt(`Você tinha ${a} bandeirinhas ${c.of} e ganhou mais ${b}. Quantas tem agora?`)],
    visual: { flags: [c.code], equation: `${a} + ${b} = ?` },
    options: numberOptions(sum, 4, rng),
    answer: `n${sum}`,
    hint: [pt(`Some primeiro as dezenas e depois as unidades. Ou comece no ${a} e conte mais ${b}.`)],
    explain: [pt(`${a} mais ${b} é igual a ${sum}!`)],
  }
}

const subtractCopies: Generator = (ctx) => {
  const { country: c, rng } = ctx
  const a = rng.int(20, 50)
  const b = rng.int(6, a - 5)
  const res = a - b
  return {
    ...base(ctx, 'sub-copies'),
    text: `${a} − ${b} = ?`,
    prompt: [pt(`Você tinha ${a} adesivos da bandeira ${c.of} e deu ${b} para os amigos. Quantos sobraram?`)],
    visual: { flags: [c.code], equation: `${a} − ${b} = ?` },
    options: numberOptions(res, 4, rng),
    answer: `n${res}`,
    hint: [pt(`Tire primeiro as dezenas, depois as unidades.`)],
    explain: [pt(`${a} menos ${b} é igual a ${res}!`)],
  }
}

function addBetweenFlags(what: Countable, max: number): Generator {
  return (ctx) => {
    const { country: c, rng, all } = ctx
    const a = countOf(c, what)
    if (a === null || a >= max) return null
    const [other] = otherCountries(all, c, 1, rng, (o) => {
      const b = countOf(o, what)
      return b !== null && a + b <= max
    })
    if (!other) return null
    const b = countOf(other, what)!
    const sum = a + b
    return {
      ...base(ctx, `add-${what}`),
      text: `${a} + ${b} = ?`,
      prompt: [
        pt(`A bandeira ${c.of} tem ${a} ${noun(what, a)}.`),
        pt(`A bandeira ${other.of} tem ${b} ${noun(what, b)}.`),
        pt(`Quantas ${NOUN[what].many} as duas têm juntas?`),
      ],
      visual: { flags: [c.code, other.code], equation: `${a} + ${b} = ?` },
      options: numberOptions(sum, 4, rng),
      answer: `n${sum}`,
      hint: [pt(`Comece no ${Math.max(a, b)} e conte mais ${Math.min(a, b)}.`)],
      explain: [pt(`${a} mais ${b} dá ${sum} ${NOUN[what].many}!`)],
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
    return {
      ...base(ctx, `diff-${what}`),
      text: `${bigN} − ${smallN} = ?`,
      prompt: [
        pt(`A bandeira ${big.of} tem ${bigN} ${NOUN[what].many}. A bandeira ${small.of} tem ${smallN}.`),
        pt(`Quantas ${NOUN[what].many} a bandeira ${big.of} tem a mais?`),
      ],
      visual: { flags: [big.code, small.code], equation: `${bigN} − ${smallN} = ?` },
      options: numberOptions(diff, 4, rng),
      answer: `n${diff}`,
      hint: [pt(`Comece no ${smallN} e conte até chegar no ${bigN}. Quantos passos você deu?`)],
      explain: [pt(`${bigN} menos ${smallN} é ${diff}!`)],
    }
  }
}

/** "Quantas faltam para chegar a 20?" */
function missingTo(what: Countable): Generator {
  return (ctx) => {
    const { country: c, rng } = ctx
    const a = countOf(c, what)
    if (a === null || a >= 30) return null
    const goal = a < 10 ? rng.pick([10, 20]) : rng.pick([30, 40, 50].filter((x) => x > a))
    const res = goal - a
    return {
      ...base(ctx, `missing-${what}`),
      text: `${a} + ? = ${goal}`,
      prompt: [
        pt(`A bandeira ${c.of} tem ${a} ${noun(what, a)}.`),
        pt(`Quantas ${NOUN[what].many} faltam para chegar a ${goal}?`),
      ],
      visual: { flags: [c.code], equation: `${a} + ? = ${goal}` },
      options: numberOptions(res, 4, rng, { min: 1 }),
      answer: `n${res}`,
      hint: [pt(`Comece no ${a} e conte até ${goal}.`)],
      explain: [pt(`${a} mais ${res} dá ${goal}!`)],
    }
  }
}

// ───────────── Nível 3: multiplicação, divisão e duas etapas ─────────────

function multiply(what: Countable): Generator {
  return (ctx) => {
    const { country: c, rng } = ctx
    const per = countOf(c, what)
    if (per === null || per < 2 || per > 13) return null
    const n = rng.int(2, per <= 5 ? 9 : per <= 9 ? 5 : 3)
    const total = per * n
    return {
      ...base(ctx, `mul-${what}`),
      text: `${n} × ${per} = ?`,
      prompt: [pt(`Cada bandeira ${c.of} tem ${per} ${NOUN[what].many}.`), pt(`Quantas ${NOUN[what].many} há em ${n} bandeiras?`)],
      visual: { groups: [{ flag: c.code, count: n }], equation: `${n} × ${per} = ?` },
      options: numberOptions(total, 4, rng),
      answer: `n${total}`,
      hint: [pt(`Conte de ${per} em ${per}: ${per}, ${per * 2}, ${per * 3}...`)],
      explain: [pt(`${n} vezes ${per} é igual a ${total}!`)],
    }
  }
}

function divide(what: Countable): Generator {
  return (ctx) => {
    const { country: c, rng } = ctx
    const per = countOf(c, what)
    if (per === null || per < 2 || per > 10) return null
    const n = rng.int(2, 6)
    const total = per * n
    return {
      ...base(ctx, `div-${what}`),
      text: `${total} ÷ ${per} = ?`,
      prompt: [
        pt(`Cada bandeira ${c.of} tem ${per} ${NOUN[what].many}.`),
        pt(`Eu contei ${total} ${NOUN[what].many} ao todo. Quantas bandeiras eu tenho?`),
      ],
      visual: { flags: [c.code], equation: `${total} ÷ ${per} = ?` },
      options: numberOptions(n, 4, rng, { min: 1 }),
      answer: `n${n}`,
      hint: [pt(`Conte de ${per} em ${per} até chegar no ${total}. Quantas vezes você contou?`)],
      explain: [pt(`${total} dividido por ${per} é ${n}. São ${n} bandeiras!`)],
    }
  }
}

const twoSteps: Generator = (ctx) => {
  const { country: c, rng } = ctx
  const a = rng.int(12, 30)
  const b = rng.int(5, 20)
  const d = rng.int(4, Math.min(25, a + b - 1))
  const res = a + b - d
  return {
    ...base(ctx, 'two-steps'),
    text: `${a} + ${b} − ${d} = ?`,
    prompt: [
      pt(`Você tinha ${a} bandeirinhas ${c.of}.`),
      pt(`Ganhou mais ${b} e depois deu ${d} para a turma.`),
      pt('Com quantas você ficou?'),
    ],
    visual: { flags: [c.code], equation: `${a} + ${b} − ${d} = ?` },
    options: numberOptions(res, 4, rng),
    answer: `n${res}`,
    hint: [pt(`Faça em duas partes. Primeiro: ${a} mais ${b}. Depois tire ${d}.`)],
    explain: [pt(`${a} mais ${b} dá ${a + b}. Tirando ${d}, ficam ${res}!`)],
  }
}

/** Duas etapas com dados de duas bandeiras: (a × n) + b. */
const mixedTwoFlags: Generator = (ctx) => {
  const { country: c, rng, all } = ctx
  const what = rng.pick<Countable>(['colors', 'stripes', 'stars'])
  const a = countOf(c, what)
  if (a === null || a > 13) return null
  const [other] = otherCountries(all, c, 1, rng, (o) => {
    const b = countOf(o, what)
    return b !== null && b <= 13
  })
  if (!other) return null
  const b = countOf(other, what)!
  const n = rng.int(2, 3)
  const res = a * n + b
  return {
    ...base(ctx, `mixed-${what}`),
    text: `${n} × ${a} + ${b} = ?`,
    prompt: [
      pt(`Tenho ${n} bandeiras ${c.of}, cada uma com ${a} ${noun(what, a)}.`),
      pt(`E tenho 1 bandeira ${other.of}, com ${b} ${noun(what, b)}.`),
      pt(`Quantas ${NOUN[what].many} são ao todo?`),
    ],
    visual: { flags: [c.code, other.code], equation: `${n} × ${a} + ${b} = ?` },
    options: numberOptions(res, 4, rng),
    answer: `n${res}`,
    hint: [pt(`Primeiro, ${n} vezes ${a}. Depois some ${b}.`)],
    explain: [pt(`${n} vezes ${a} dá ${a * n}. Mais ${b}, dá ${res}!`)],
  }
}

export const MATH: GeneratorTable = {
  1: [
    countCopies,
    countElement('colors'),
    countElement('stripes'),
    countElement('stars'),
    shapeInFlag,
    compareMost('colors'),
    compareMost('stars'),
    compareMost('stripes'),
  ],
  2: [
    addCopies,
    subtractCopies,
    addBetweenFlags('colors', 20),
    addBetweenFlags('stars', 60),
    addBetweenFlags('stripes', 30),
    differenceBetweenFlags('stars', 50),
    differenceBetweenFlags('stripes', 20),
    missingTo('stars'),
    missingTo('stripes'),
    starPoints,
  ],
  3: [
    multiply('colors'),
    multiply('stripes'),
    multiply('stars'),
    divide('stripes'),
    divide('colors'),
    divide('stars'),
    twoSteps,
    mixedTwoFlags,
    starPoints,
  ],
}
