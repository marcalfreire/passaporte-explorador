/**
 * Desafios de inglês: sempre falados E escritos. A frase completa aparece na tela,
 * as opções mostram a palavra em inglês, e há um botão "Em português" com a tradução.
 * Os desafios de leitura mostram a palavra escrita e só falam quando a criança pede (🔊).
 */
import { COLORS } from '../data/vocab'
import type { FlagColor } from '../data/types'
import { en, pt } from '../lib/speech'
import { countOf } from './math'
import type { ChoiceChallenge, GenContext, Generator, GeneratorTable, Option } from './types'
import {
  capitalize,
  colorNamesEn,
  colorNamesPt,
  flagOption,
  inOf,
  numberEn,
  numberOptions,
  otherCountries,
  sameSet,
} from './util'

const ALL_COLORS = Object.keys(COLORS) as FlagColor[]

function base(ctx: GenContext, id: string): Pick<ChoiceChallenge, 'kind' | 'id' | 'subject' | 'level'> {
  return { kind: 'choice', id: `english:${id}`, subject: 'english', level: ctx.level }
}

/** Cores que não se confundem com a cor certa (azul × azul-claro). */
function otherColors(color: FlagColor, n: number, rng: GenContext['rng'], exclude: FlagColor[] = []) {
  const similar: FlagColor[] = color === 'blue' ? ['lightblue'] : color === 'lightblue' ? ['blue'] : []
  return rng.sample(
    ALL_COLORS.filter((x) => x !== color && !similar.includes(x) && !exclude.includes(x)),
    n,
  )
}

function colorOption(c: FlagColor, written = true): Option {
  return { id: c, color: c, word: written ? COLORS[c].en : undefined, say: en(COLORS[c].en) }
}

/** Números em inglês com a palavra escrita embaixo do numeral. */
function englishNumbers(answer: number, rng: GenContext['rng'], withWords = true): Option[] {
  return numberOptions(answer, 4, rng, { lang: 'en', min: 1 }).map((o) => {
    const n = Number(o.text)
    return withWords ? { ...o, word: numberEn(n) } : o
  })
}

// ───────────── Nível 1: cores e números até 10 ─────────────

const findColor: Generator = (ctx) => {
  const { country: c, rng } = ctx
  const color = rng.pick(c.flag.colors)
  const word = COLORS[color].en
  const text = `The flag of ${c.name.en} has ${word}. Find ${word}!`
  return {
    ...base(ctx, 'find-color'),
    text,
    translation: `A bandeira ${c.of} tem ${COLORS[color].pt}. Encontre o ${COLORS[color].pt}!`,
    prompt: [en(`The flag of ${c.name.en} has ${word}.`), en(`Find ${word}!`)],
    visual: { flags: [c.code] },
    options: rng.shuffle([color, ...otherColors(color, 3, rng)]).map((x) => colorOption(x)),
    answer: color,
    hint: [pt(`Em inglês, ${word} quer dizer ${COLORS[color].pt}.`), en(word)],
    explain: [en(`${word}! The flag of ${c.name.en} is ${colorNamesEn(c.flag.colors)}.`)],
  }
}

/** Leitura: a palavra aparece escrita e a criança escolhe a cor. */
const readColor: Generator = (ctx) => {
  const { country: c, rng } = ctx
  const color = rng.pick(c.flag.colors)
  const word = COLORS[color].en
  return {
    ...base(ctx, 'read-color'),
    text: 'Read the word. Which color is it?',
    translation: 'Leia a palavra. Qual é a cor?',
    prompt: [en('Read the word. Which color is it?')],
    visual: { read: word.toUpperCase() },
    options: rng.shuffle([color, ...otherColors(color, 3, rng)]).map((x) => colorOption(x, false)),
    answer: color,
    hint: [pt(`A palavra é ${word}. Ela quer dizer ${COLORS[color].pt}.`), en(word)],
    explain: [en(`${word}!`)],
  }
}

const flagWithColor: Generator = (ctx) => {
  const { country: c, rng, all } = ctx
  const color = rng.pick(c.flag.colors)
  const others = otherCountries(all, c, 3, rng, (o) => !o.flag.colors.includes(color))
  if (others.length < 3) return null
  const word = COLORS[color].en
  return {
    ...base(ctx, 'flag-with-color'),
    text: `Which flag has ${word}?`,
    translation: `Qual bandeira tem ${COLORS[color].pt}?`,
    prompt: [en(`Which flag has ${word}?`)],
    options: rng.shuffle([c, ...others]).map((o) => flagOption(o)),
    answer: c.code,
    hint: [pt(`${word} é ${COLORS[color].pt}. Procure a bandeira que tem ${COLORS[color].pt}.`)],
    explain: [en(`Yes! The flag of ${c.name.en} has ${word}.`)],
  }
}

function hearNumber(max: number): Generator {
  return (ctx) => {
    const { rng } = ctx
    const n = rng.int(1, max)
    const word = numberEn(n)
    return {
      ...base(ctx, `hear-number-${max}`),
      text: `Find the number ${word}!`,
      translation: `Encontre o número ${n}!`,
      prompt: [en(`Find the number ${word}!`)],
      options: englishNumbers(n, rng, false),
      answer: `n${n}`,
      hint: [pt(`${word} é o número ${n}.`), en(word)],
      explain: [en(`${word}!`)],
    }
  }
}

// ───────────── Nível 2: números até 20, animais e comidas ─────────────

const howMany: Generator = (ctx) => {
  const { country: c, rng } = ctx
  const n = rng.int(8, 20)
  return {
    ...base(ctx, 'how-many'),
    text: 'How many flags can you see?',
    translation: 'Quantas bandeiras você está vendo?',
    prompt: [en('How many flags can you see?')],
    visual: { groups: [{ flag: c.code, count: n }] },
    options: englishNumbers(n, rng),
    answer: `n${n}`,
    hint: [pt('Conte em inglês: one, two, three...'), en('one, two, three, four, five')],
    explain: [en(`${numberEn(n)}! ${numberEn(n)} flags.`)],
  }
}

/** Leitura: número escrito por extenso → numeral. */
const readNumber: Generator = (ctx) => {
  const { rng } = ctx
  const n = rng.int(11, 20)
  const word = numberEn(n)
  return {
    ...base(ctx, 'read-number'),
    text: 'Read the number. Which one is it?',
    translation: 'Leia o número. Qual é ele?',
    prompt: [en('Read the number. Which one is it?')],
    visual: { read: word.toUpperCase() },
    options: englishNumbers(n, rng, false),
    answer: `n${n}`,
    hint: [pt(`Dica: as palavras que terminam com "teen" são os números de 13 a 19.`), en(word)],
    explain: [en(`${word}! ${n}.`)],
  }
}

const countInEnglish: Generator = (ctx) => {
  const { country: c, rng } = ctx
  const what = rng.pick(['stars', 'stripes', 'colors'] as const)
  const n = countOf(c, what)
  if (n === null || n > 20) return null
  const word = { stars: 'stars', stripes: 'stripes', colors: 'colors' }[what]
  const ptWord = { stars: 'estrelas', stripes: 'faixas', colors: 'cores' }[what]
  return {
    ...base(ctx, `count-${what}`),
    text: `How many ${word} does the flag of ${c.name.en} have?`,
    translation: `Quantas ${ptWord} tem a bandeira ${c.of}?`,
    prompt: [en(`How many ${word} does the flag of ${c.name.en} have?`)],
    visual: { flags: [c.code] },
    options: englishNumbers(n, rng),
    answer: `n${n}`,
    hint: [pt(`${word} quer dizer ${ptWord}. Conte e escolha o número.`)],
    explain: [en(`${numberEn(n)} ${word}!`)],
  }
}

function findThing(topic: 'animal' | 'food'): Generator {
  return (ctx) => {
    const { country: c, rng, all } = ctx
    const others = otherCountries(all, c, 3, rng, (o) => o[topic].emoji !== c[topic].emoji)
    const thing = c[topic].en
    const text = topic === 'animal' ? `In ${c.name.en} you can see the ${thing}. Find the ${thing}!` : `People in ${c.name.en} love ${thing}. Find the ${thing}!`
    return {
      ...base(ctx, `find-${topic}`),
      text,
      translation:
        topic === 'animal'
          ? `${capitalize(inOf(c))} você pode ver ${c[topic].pt}. Encontre!`
          : `As pessoas ${inOf(c)} adoram ${c[topic].pt}. Encontre!`,
      prompt: [en(text)],
      visual: { flags: [c.code] },
      options: rng.shuffle([c, ...others]).map((o) => ({
        id: o.code,
        emoji: o[topic].emoji,
        word: o[topic].en,
        say: en(o[topic].en),
      })),
      answer: c.code,
      hint: [pt(`${thing} em português é ${c[topic].pt}.`), en(thing)],
      explain: [en(`The ${thing}!`)],
    }
  }
}

/** Leitura: nome do animal escrito → figura. */
const readAnimal: Generator = (ctx) => {
  const { country: c, rng, all } = ctx
  const others = otherCountries(all, c, 3, rng, (o) => o.animal.emoji !== c.animal.emoji)
  return {
    ...base(ctx, 'read-animal'),
    text: 'Read the word. Find the animal!',
    translation: 'Leia a palavra. Encontre o animal!',
    prompt: [en('Read the word. Find the animal!')],
    visual: { read: c.animal.en.toUpperCase() },
    options: rng.shuffle([c, ...others]).map((o) => ({ id: o.code, emoji: o.animal.emoji, say: en(o.animal.en) })),
    answer: c.code,
    hint: [pt(`A palavra é ${c.animal.en}, que quer dizer ${c.animal.pt}.`), en(c.animal.en)],
    explain: [en(`The ${c.animal.en}! It lives in ${c.name.en}.`)],
  }
}

// ───────────── Nível 3: frases ─────────────

const colorSentence: Generator = (ctx) => {
  const { country: c, rng, all } = ctx
  const others = otherCountries(all, c, 3, rng, (o) => !sameSet(o.flag.colors, c.flag.colors))
  const sentence = `The flag is ${colorNamesEn(c.flag.colors)}. Which flag is it?`
  return {
    ...base(ctx, 'color-sentence'),
    text: sentence,
    translation: `A bandeira é ${colorNamesPt(c.flag.colors)}. Qual é a bandeira?`,
    prompt: [en(sentence)],
    options: rng.shuffle([c, ...others]).map((o) => flagOption(o)),
    answer: c.code,
    hint: [pt(`A frase diz: a bandeira é ${colorNamesPt(c.flag.colors)}.`)],
    explain: [en(`Yes! This is the flag of ${c.name.en}.`)],
  }
}

/** Afirmação sobre a bandeira: verdadeira ou falsa (cores, estrelas, faixas). */
const yesNo: Generator = (ctx) => {
  const { country: c, rng } = ctx
  const truth = rng.chance(0.5)
  const kinds: ('colors' | 'stars' | 'stripes')[] = ['colors']
  if (c.flag.stars > 0 && c.flag.stars <= 20) kinds.push('stars')
  if (countOf(c, 'stripes') !== null) kinds.push('stripes')
  const kind = rng.pick(kinds)

  let sentence: string
  let truthPt: string
  if (kind === 'colors') {
    if (c.flag.colors.length > 3) return null
    const colors = [...c.flag.colors]
    if (!truth) colors[rng.int(0, colors.length - 1)] = otherColors(colors[0], 1, rng, c.flag.colors)[0]
    sentence = `The flag of ${c.name.en} is ${colorNamesEn(colors)}.`
    truthPt = `A bandeira ${c.of} é ${colorNamesPt(c.flag.colors)}.`
  } else {
    const real = kind === 'stars' ? c.flag.stars : c.flag.stripes
    const said = truth ? real : real + rng.pick([-2, -1, 1, 2].filter((d) => real + d > 0))
    sentence = `The flag of ${c.name.en} has ${numberEn(said)} ${kind === 'stars' ? (said === 1 ? 'star' : 'stars') : 'stripes'}.`
    truthPt = `A bandeira ${c.of} tem ${real} ${kind === 'stars' ? 'estrelas' : 'faixas'}.`
  }
  return {
    ...base(ctx, `yes-no-${kind}`),
    text: `${sentence} Yes or no?`,
    translation: 'Essa frase está certa? Sim (yes) ou não (no)?',
    prompt: [en(sentence), en('Yes or no?')],
    visual: { flags: [c.code] },
    options: [
      { id: 'yes', emoji: '👍', word: 'Yes', say: en('Yes') },
      { id: 'no', emoji: '👎', word: 'No', say: en('No') },
    ],
    answer: truth ? 'yes' : 'no',
    hint: [pt('Leia a frase de novo devagar e confira na bandeira.')],
    explain: [en(truth ? 'Yes!' : 'No!'), pt(truthPt)],
  }
}

/** Leitura de frase: a criança lê sozinha e encontra a bandeira. */
const readSentence: Generator = (ctx) => {
  const { country: c, rng, all } = ctx
  const others = otherCountries(all, c, 3, rng, (o) => !sameSet(o.flag.colors, c.flag.colors) && o.continent !== c.continent)
  const clues = [`My flag is ${colorNamesEn(c.flag.colors)}.`]
  if (c.flag.stars > 0) {
    const n = c.flag.stars <= 20 ? numberEn(c.flag.stars) : 'many'
    clues.push(`It has ${n} ${c.flag.stars === 1 ? 'star' : 'stars'}.`)
  }
  clues.push(`I live with the ${c.animal.en}.`)
  const sentence = clues.join(' ')
  return {
    ...base(ctx, 'read-sentence'),
    text: 'Read and find my flag!',
    translation: 'Leia e encontre a minha bandeira!',
    prompt: [en('Read and find my flag!')],
    visual: { read: sentence },
    options: rng.shuffle([c, ...others]).map((o) => flagOption(o)),
    answer: c.code,
    hint: [en(sentence), pt(`Tradução: minha bandeira é ${colorNamesPt(c.flag.colors)}, e eu moro com o animal ${c.animal.pt}.`)],
    explain: [en(`Yes! I am from ${c.name.en}.`)],
  }
}

/** Detalhes de bandeira com cor bem definida, para "What color is ...?". */
const DETAILS: Record<string, { en: string; pt: string; color: FlagColor }[]> = {
  jp: [{ en: 'the circle', pt: 'o círculo', color: 'red' }],
  cn: [{ en: 'the stars', pt: 'as estrelas', color: 'yellow' }],
  tr: [
    { en: 'the star', pt: 'a estrela', color: 'white' },
    { en: 'the moon', pt: 'a lua', color: 'white' },
  ],
  us: [{ en: 'the stars', pt: 'as estrelas', color: 'white' }],
  au: [{ en: 'the stars', pt: 'as estrelas', color: 'white' }],
  nz: [{ en: 'the stars', pt: 'as estrelas', color: 'red' }],
  br: [
    { en: 'the diamond', pt: 'o losango', color: 'yellow' },
    { en: 'the circle', pt: 'o círculo', color: 'blue' },
  ],
  ca: [{ en: 'the leaf', pt: 'a folha', color: 'red' }],
  ch: [{ en: 'the cross', pt: 'a cruz', color: 'white' }],
  gr: [{ en: 'the cross', pt: 'a cruz', color: 'white' }],
  ar: [{ en: 'the sun', pt: 'o sol', color: 'yellow' }],
  in: [{ en: 'the wheel', pt: 'a roda', color: 'blue' }],
  kr: [{ en: 'the lines', pt: 'os tracinhos', color: 'black' }],
}

/** Pergunta escrita com respostas escritas (palavras de cor). */
const whatColorIs: Generator = (ctx) => {
  const { country: c, rng } = ctx
  const shapes = DETAILS[c.code]
  if (!shapes?.length) return null
  const s = rng.pick(shapes)
  const color = s.color
  const text = `What color is ${s.en} on the flag of ${c.name.en}?`
  return {
    ...base(ctx, 'what-color'),
    text,
    translation: `De que cor é ${s.pt} na bandeira ${c.of}?`,
    prompt: [en(text)],
    visual: { flags: [c.code] },
    options: rng.shuffle([color, ...otherColors(color, 3, rng)]).map((x) => ({
      id: x,
      text: COLORS[x].en,
      say: en(COLORS[x].en),
    })),
    answer: color,
    hint: [pt(`Olhe a bandeira e procure ${s.en}.`)],
    explain: [en(`It is ${COLORS[color].en}!`)],
  }
}

export const ENGLISH: GeneratorTable = {
  1: [findColor, readColor, flagWithColor, hearNumber(10)],
  2: [howMany, readNumber, countInEnglish, findThing('animal'), findThing('food'), readAnimal, hearNumber(20)],
  3: [colorSentence, yesNo, readSentence, whatColorIs, countInEnglish],
}
