import type { Country } from '../data/types'
import { pt } from '../lib/speech'
import type { ChoiceChallenge, GenContext, Generator, GeneratorTable } from './types'
import { flagOption, optionCount, otherCountries } from './util'

function base(ctx: GenContext, id: string): Pick<ChoiceChallenge, 'kind' | 'id' | 'subject' | 'level'> {
  return { kind: 'choice', id: `logic:${id}`, subject: 'logic', level: ctx.level }
}

// ───────────── Sequências ─────────────

/** Padrões por nível: letras viram bandeiras. */
const PATTERNS: Record<1 | 2 | 3, string[]> = {
  1: ['ABABAB', 'AABBAA'],
  2: ['ABCABC', 'AABAAB', 'ABBABB'],
  3: ['ABCCABCC', 'AABCAABC', 'ABCBABCB'],
}

const sequence: Generator = (ctx) => {
  const { country: c, rng, all, level } = ctx
  const pattern = rng.pick(PATTERNS[level])
  const letters = [...new Set(pattern.split(''))]
  const picks = [c, ...otherCountries(all, c, letters.length - 1, rng)]
  const order = rng.shuffle(picks)
  const assign = Object.fromEntries(letters.map((l, i) => [l, order[i]]))
  const full = [...pattern].map((l) => assign[l])
  // Mostra tudo menos o último, que é a resposta.
  const shown = full.slice(0, -1).map((x) => x.code)
  const answer = full[full.length - 1]
  const extra = otherCountries(all, c, optionCount(level), rng, (o) => !picks.includes(o))
  const optionsPool = [...new Map([...picks, ...extra].map((o) => [o.code, o])).values()]
  const options = rng.shuffle([answer, ...rng.sample(optionsPool.filter((o) => o.code !== answer.code), optionCount(level) - 1)])
  return {
    ...base(ctx, `sequence-${pattern}`),
    text: 'Qual vem depois?',
    prompt: [pt('Olhe a fila de bandeiras. Qual bandeira vem depois?')],
    visual: { sequence: shown },
    options: options.map((o) => flagOption(o)),
    answer: answer.code,
    hint: [pt('As bandeiras se repetem sempre do mesmo jeito. Fale o nome delas em voz alta e descubra a repetição.')],
    explain: [pt(`Isso! Agora vem a bandeira ${answer.of}.`)],
  }
}

// ───────────── Propriedades ─────────────

interface Property {
  id: string
  label: string
  test: (c: Country) => boolean
}

const PROPERTIES: Property[] = [
  { id: 'stars', label: 'tem estrelas', test: (c) => c.flag.stars > 0 },
  { id: 'no-stars', label: 'não tem nenhuma estrela', test: (c) => c.flag.stars === 0 },
  { id: 'red', label: 'tem a cor vermelha', test: (c) => c.flag.colors.includes('red') },
  { id: 'green', label: 'tem a cor verde', test: (c) => c.flag.colors.includes('green') },
  { id: 'blue', label: 'tem a cor azul', test: (c) => c.flag.colors.includes('blue') },
  { id: 'yellow', label: 'tem a cor amarela', test: (c) => c.flag.colors.includes('yellow') },
  { id: 'vertical', label: 'tem faixas em pé', test: (c) => c.flag.stripes > 1 && c.flag.stripeDirection === 'vertical' },
  { id: 'horizontal', label: 'tem faixas deitadas', test: (c) => c.flag.stripes > 1 && c.flag.stripeDirection === 'horizontal' },
  { id: 'circle', label: 'tem um círculo', test: (c) => c.flag.shapes.includes('circle') },
  { id: 'cross', label: 'tem uma cruz', test: (c) => c.flag.shapes.includes('cross') },
  { id: 'two-colors', label: 'tem só duas cores', test: (c) => c.flag.simpleColors && c.flag.colors.length === 2 },
]

/** "Qual destas bandeiras tem estrelas?" — só uma das opções tem a propriedade. */
const oneWithProperty: Generator = (ctx) => {
  const { country: c, rng, all, level } = ctx
  const props = rng.shuffle(PROPERTIES.filter((p) => p.test(c)))
  for (const p of props) {
    const others = otherCountries(all, c, optionCount(level) - 1, rng, (o) => !p.test(o))
    if (others.length < optionCount(level) - 1) continue
    return {
      ...base(ctx, `prop-${p.id}`),
      text: `Qual ${p.label}?`,
      prompt: [pt(`Qual destas bandeiras ${p.label}?`)],
      options: rng.shuffle([c, ...others]).map((o) => flagOption(o)),
      answer: c.code,
      hint: [pt(`Olhe uma bandeira de cada vez e pergunte: ela ${p.label}?`)],
      explain: [pt(`Isso! A bandeira ${c.of} ${p.label}.`)],
    }
  }
  return null
}

/** Nível 1: três iguais e uma diferente. */
const oddOne: Generator = (ctx) => {
  const { country: c, rng, all } = ctx
  const [other] = otherCountries(all, c, 1, rng)
  const flags = rng.shuffle([c.code, c.code, c.code, other.code])
  return {
    ...base(ctx, 'odd-one'),
    text: 'Qual é diferente?',
    prompt: [pt('Três bandeiras são iguais e uma é diferente. Qual é a diferente?')],
    options: flags.map((code, i) => ({ id: `${code}-${i}`, flag: code })),
    answer: `${other.code}-${flags.indexOf(other.code)}`,
    hint: [pt(`Três são a bandeira ${c.of}. Procure a que não é.`)],
    explain: [pt(`Isso! Aquela é a bandeira ${other.of}.`)],
  }
}

/** Nível 3: duas condições ao mesmo tempo. */
const twoProperties: Generator = (ctx) => {
  const { country: c, rng, all } = ctx
  const props = PROPERTIES.filter((p) => p.test(c))
  for (let tries = 0; tries < 12 && props.length >= 2; tries++) {
    const [p1, p2] = rng.sample(props, 2)
    if (p1.id.includes('stars') && p2.id.includes('stars')) continue
    const both = (o: Country) => p1.test(o) && p2.test(o)
    // Distratores com só uma das propriedades deixam o desafio interessante.
    const others = otherCountries(all, c, 3, rng, (o) => !both(o) && (p1.test(o) || p2.test(o)))
    if (others.length < 3) continue
    return {
      ...base(ctx, `two-props-${p1.id}-${p2.id}`),
      text: `${p1.label} e ${p2.label}`,
      prompt: [pt(`Qual bandeira ${p1.label} e também ${p2.label}?`)],
      options: rng.shuffle([c, ...others]).map((o) => flagOption(o)),
      answer: c.code,
      hint: [pt(`Precisa ter as duas coisas: ${p1.label}, e ${p2.label}.`)],
      explain: [pt(`Isso! A bandeira ${c.of} ${p1.label} e ${p2.label}.`)],
    }
  }
  return null
}

export const LOGIC: GeneratorTable = {
  1: [sequence, oddOne],
  2: [sequence, oneWithProperty],
  3: [sequence, twoProperties, oneWithProperty],
}
