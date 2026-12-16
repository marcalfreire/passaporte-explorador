import { COLORS } from '../data/vocab'
import type { FlagColor } from '../data/types'
import { en, pt } from '../lib/speech'
import { countOf } from './math'
import type { ChoiceChallenge, GenContext, Generator, GeneratorTable } from './types'
import {
  colorNamesEn,
  colorNamesPt,
  flagOption,
  numberEn,
  numberOption,
  numberOptions,
  optionCount,
  otherCountries,
  sameSet,
} from './util'

const ALL_COLORS = Object.keys(COLORS) as FlagColor[]

function base(ctx: GenContext, id: string): Pick<ChoiceChallenge, 'kind' | 'id' | 'subject' | 'level'> {
  return { kind: 'choice', id: `english:${id}`, subject: 'english', level: ctx.level }
}

function colorOption(c: FlagColor) {
  return { id: c, color: c, say: en(COLORS[c].en) }
}

// ───────────── Nível 1: cores ─────────────

const findColor: Generator = (ctx) => {
  const { country: c, rng } = ctx
  const color = rng.pick(c.flag.colors)
  const others = rng.sample(
    ALL_COLORS.filter((x) => x !== color && !(x === 'lightblue' && color === 'blue') && !(x === 'blue' && color === 'lightblue')),
    optionCount(ctx.level) - 1,
  )
  const word = COLORS[color].en
  return {
    ...base(ctx, 'find-color'),
    text: `Find ${word}!`,
    prompt: [en(`The flag of ${c.name.en} has ${word}.`), en(`Find the color ${word}!`)],
    visual: { flags: [c.code] },
    options: rng.shuffle([color, ...others]).map(colorOption),
    answer: color,
    hint: [pt(`Em inglês, ${word} quer dizer ${COLORS[color].pt}.`), en(word)],
    explain: [en(`${word}! The flag of ${c.name.en} is ${colorNamesEn(c.flag.colors)}.`)],
  }
}

const flagWithColor: Generator = (ctx) => {
  const { country: c, rng, all } = ctx
  const color = rng.pick(c.flag.colors)
  const others = otherCountries(all, c, optionCount(ctx.level) - 1, rng, (o) => !o.flag.colors.includes(color))
  if (others.length < optionCount(ctx.level) - 1) return null
  const word = COLORS[color].en
  return {
    ...base(ctx, 'flag-with-color'),
    text: `Which flag has ${word}?`,
    prompt: [en(`Which flag has the color ${word}?`)],
    options: rng.shuffle([c, ...others]).map((o) => flagOption(o)),
    answer: c.code,
    hint: [pt(`${word} é ${COLORS[color].pt}. Procure a bandeira que tem ${COLORS[color].pt}.`)],
    explain: [en(`Yes! The flag of ${c.name.en} has ${word}.`)],
  }
}

// ───────────── Nível 2: números e animais ─────────────

const howMany: Generator = (ctx) => {
  const { country: c, rng } = ctx
  const n = rng.int(3, 12)
  return {
    ...base(ctx, 'how-many'),
    text: 'How many flags?',
    prompt: [en('How many flags can you see?')],
    visual: { groups: [{ flag: c.code, count: n }] },
    options: numberOptions(n, 4, rng, { lang: 'en', min: 1 }),
    answer: `n${n}`,
    hint: [pt('Conte em inglês: one, two, three...'), en('one, two, three')],
    explain: [en(`${numberEn(n)}! ${numberEn(n)} flags.`)],
  }
}

const hearNumber: Generator = (ctx) => {
  const { rng } = ctx
  const n = rng.int(1, 20)
  const opts = new Set<number>([n])
  while (opts.size < 4) opts.add(rng.int(1, 20))
  const word = numberEn(n)
  return {
    ...base(ctx, 'hear-number'),
    text: 'Find the number!',
    prompt: [en(`Find the number ${word}!`)],
    options: rng.shuffle([...opts]).map((v) => numberOption(v, 'en')),
    answer: `n${n}`,
    hint: [pt(`${word} é o número ${n}.`), en(word)],
    explain: [en(`${word}!`)],
  }
}

const countInEnglish: Generator = (ctx) => {
  const { country: c, rng } = ctx
  const what = rng.pick(['stars', 'stripes', 'colors'] as const)
  const n = countOf(c, what)
  if (n === null || n > 20) return null
  const noun = { stars: 'stars', stripes: 'stripes', colors: 'colors' }[what]
  return {
    ...base(ctx, `count-${what}`),
    text: `How many ${noun}?`,
    prompt: [en(`How many ${noun} does the flag of ${c.name.en} have?`)],
    visual: { flags: [c.code] },
    options: numberOptions(n, 4, rng, { lang: 'en', min: 1 }),
    answer: `n${n}`,
    hint: [pt(`${noun} quer dizer ${{ stars: 'estrelas', stripes: 'faixas', colors: 'cores' }[what]}. Conte e escolha o número.`)],
    explain: [en(`${numberEn(n)} ${noun}!`)],
  }
}

const findAnimal: Generator = (ctx) => {
  const { country: c, rng, all } = ctx
  const others = otherCountries(all, c, optionCount(ctx.level) - 1, rng, (o) => o.animal.emoji !== c.animal.emoji)
  const animal = c.animal.en
  return {
    ...base(ctx, 'find-animal'),
    text: `Find the ${animal}!`,
    prompt: [en(`In ${c.name.en} there is the ${animal}.`), en(`Find the ${animal}!`)],
    visual: { flags: [c.code] },
    options: rng.shuffle([c, ...others]).map((o) => ({
      id: o.code,
      emoji: o.animal.emoji,
      say: en(o.animal.en),
    })),
    answer: c.code,
    hint: [pt(`${animal} em português é ${c.animal.pt}.`), en(animal)],
    explain: [en(`The ${animal}!`)],
  }
}

// ───────────── Nível 3: frases curtas ─────────────

const colorSentence: Generator = (ctx) => {
  const { country: c, rng, all } = ctx
  const others = otherCountries(all, c, 3, rng, (o) => !sameSet(o.flag.colors, c.flag.colors))
  const sentence = `The flag is ${colorNamesEn(c.flag.colors)}.`
  return {
    ...base(ctx, 'color-sentence'),
    text: sentence,
    prompt: [en(sentence), en('Which flag is it?')],
    options: rng.shuffle([c, ...others]).map((o) => flagOption(o)),
    answer: c.code,
    hint: [pt(`A frase diz: a bandeira é ${colorNamesPt(c.flag.colors)}.`)],
    explain: [en(`Yes! This is the flag of ${c.name.en}.`)],
  }
}

const yesNo: Generator = (ctx) => {
  const { country: c, rng } = ctx
  // Com mais de 3 cores a frase fica longa demais para essa idade.
  if (c.flag.colors.length > 3) return null
  const truth = rng.chance(0.5)
  const colors = [...c.flag.colors]
  if (!truth) {
    const i = rng.int(0, colors.length - 1)
    const replacement = rng.pick(ALL_COLORS.filter((x) => !c.flag.colors.includes(x) && x !== 'lightblue'))
    colors[i] = replacement
  }
  const sentence = `The flag of ${c.name.en} is ${colorNamesEn(colors)}.`
  return {
    ...base(ctx, 'yes-no'),
    text: 'Yes or no?',
    prompt: [en(sentence), en('Yes or no?')],
    visual: { flags: [c.code] },
    options: [
      { id: 'yes', emoji: '👍', text: 'Yes', say: en('Yes') },
      { id: 'no', emoji: '👎', text: 'No', say: en('No') },
    ],
    answer: truth ? 'yes' : 'no',
    hint: [pt(`A frase diz que a bandeira é ${colorNamesPt(colors)}. Olhe as cores com atenção!`)],
    explain: [
      en(truth ? 'Yes!' : 'No!'),
      en(`The flag of ${c.name.en} is ${colorNamesEn(c.flag.colors)}.`),
    ],
  }
}

export const ENGLISH: GeneratorTable = {
  1: [findColor, flagWithColor],
  2: [howMany, hearNumber, countInEnglish, findAnimal],
  3: [colorSentence, yesNo, countInEnglish],
}
