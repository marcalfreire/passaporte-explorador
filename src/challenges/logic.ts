import { findError, paint, puzzle } from './interactive'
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
  1: ['ABCABC', 'AABAAB', 'ABBABB'],
  2: ['ABCCABCC', 'AABCAABC', 'ABCBABCB', 'ABCDABCD'],
  // Padrões que crescem ou espelham: exigem perceber a regra, não só a repetição.
  3: ['ABAABAAAB', 'ABCDDCBA', 'ABBCCCABBCCC'],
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

/** Duas condições ao mesmo tempo. */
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
      text: `Qual ${p1.label} e ${p2.label}?`,
      prompt: [pt(`Qual bandeira ${p1.label} e também ${p2.label}?`)],
      options: rng.shuffle([c, ...others]).map((o) => flagOption(o)),
      answer: c.code,
      hint: [pt(`Precisa ter as duas coisas: ${p1.label}, e ${p2.label}.`)],
      explain: [pt(`Isso! A bandeira ${c.of} ${p1.label} e ${p2.label}.`)],
    }
  }
  return null
}

/** "Qual destas bandeiras NÃO tem vermelho?" */
const notProperty: Generator = (ctx) => {
  const { country: c, rng, all } = ctx
  const props = rng.shuffle(PROPERTIES.filter((p) => !p.test(c) && !p.id.startsWith('no-')))
  for (const p of props) {
    const others = otherCountries(all, c, 3, rng, (o) => p.test(o))
    if (others.length < 3) continue
    return {
      ...base(ctx, `not-${p.id}`),
      text: `Qual NÃO ${p.label}?`,
      prompt: [pt(`Três destas bandeiras ${p.label.replace(/^tem/, 'têm')}. Qual delas NÃO ${p.label}?`)],
      options: rng.shuffle([c, ...others]).map((o) => flagOption(o)),
      answer: c.code,
      hint: [pt(`Olhe cada bandeira e pergunte: ela ${p.label}? Procure a que não tem.`)],
      explain: [pt(`Isso! A bandeira ${c.of} não ${p.label}.`)],
    }
  }
  return null
}

/** "Quantas destas bandeiras têm estrelas?" — classificar e contar. */
const countWithProperty: Generator = (ctx) => {
  const { country: c, rng, all } = ctx
  const p = rng.pick(PROPERTIES.filter((x) => !x.id.startsWith('no-')))
  const flags = [c, ...otherCountries(all, c, 5, rng)]
  const n = flags.filter(p.test).length
  const opts = new Set([n])
  for (const d of rng.shuffle([1, -1, 2, -2, 3])) if (opts.size < 4 && n + d >= 0 && n + d <= 6) opts.add(n + d)
  return {
    ...base(ctx, `count-${p.id}`),
    text: `Quantas ${p.label.replace(/^tem/, 'têm')}?`,
    prompt: [pt(`Quantas destas bandeiras ${p.label.replace(/^tem/, 'têm')}?`)],
    visual: { sequence: rng.shuffle(flags).map((f) => f.code), hideMissing: true },
    options: rng.shuffle([...opts]).map((v) => ({ id: `n${v}`, text: String(v), say: pt(String(v)) })),
    answer: `n${n}`,
    hint: [pt(`Olhe uma por uma. Se ela ${p.label}, levante um dedinho.`)],
    explain: [pt(`Isso! São ${n}.`)],
  }
}

export const LOGIC: GeneratorTable = {
  1: [sequence, oneWithProperty, findError, puzzle, paint],
  2: [sequence, twoProperties, notProperty, countWithProperty, findError, puzzle, paint],
  3: [sequence, twoProperties, countWithProperty, findError, puzzle, paint],
}
