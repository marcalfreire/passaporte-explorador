import type { Country, Thing } from '../data/types'
import { pt } from '../lib/speech'
import type { ChoiceChallenge, GenContext, Generator, GeneratorTable } from './types'
import { capitalize, flagOption, inOf, optionCount, otherCountries } from './util'

type Topic = 'animal' | 'food' | 'place'

const WORDING: Record<Topic, { question: (c: Country) => string; short: string; hint: string }> = {
  animal: {
    question: (c) => `Qual destes animais vive ${inOf(c)}?`,
    short: 'Qual animal?',
    hint: 'Pense no clima: é quente, frio, tem floresta, deserto ou gelo?',
  },
  food: {
    question: (c) => `Qual destas comidas é típica ${inOf(c)}?`,
    short: 'Qual comida?',
    hint: 'Toque no alto-falante de cada comida para ouvir o nome.',
  },
  place: {
    question: (c) => `Qual destes lugares famosos fica ${inOf(c)}?`,
    short: 'Qual lugar famoso?',
    hint: 'Toque no alto-falante de cada lugar para ouvir o nome.',
  },
}

function base(ctx: GenContext, id: string): Pick<ChoiceChallenge, 'kind' | 'id' | 'subject' | 'level'> {
  return { kind: 'choice', id: `science:${id}`, subject: 'science', level: ctx.level }
}

function thingOf(c: Country, t: Topic): Thing {
  return c[t]
}

function whichThing(topic: Topic): Generator {
  return (ctx) => {
    const { country: c, rng, all, level } = ctx
    const mine = thingOf(c, topic)
    const others = otherCountries(all, c, optionCount(level) - 1, rng, (o) => thingOf(o, topic).emoji !== mine.emoji)
    const w = WORDING[topic]
    return {
      ...base(ctx, topic),
      text: w.short,
      prompt: [pt(w.question(c))],
      visual: { flags: [c.code] },
      options: rng.shuffle([c, ...others]).map((o) => {
        const t = thingOf(o, topic)
        return { id: o.code, emoji: t.emoji, caption: t.pt, say: pt(t.pt) }
      }),
      answer: c.code,
      hint: [pt(w.hint)],
      explain: [pt(`Isso! ${capitalize(mine.pt)} ${topic === 'place' ? 'fica' : 'é'} ${inOf(c)}.`)],
    }
  }
}

function whereIs(topic: Topic): Generator {
  return (ctx) => {
    const { country: c, rng, all } = ctx
    const mine = thingOf(c, topic)
    const others = otherCountries(all, c, 3, rng, (o) => o.continent !== c.continent)
    const label = { animal: 'o animal', food: 'a comida', place: 'o lugar' }[topic]
    return {
      ...base(ctx, `where-${topic}`),
      text: `De onde é?`,
      prompt: [pt(`De qual país é ${label} ${mine.pt}?`)],
      visual: { emoji: mine.emoji },
      options: rng.shuffle([c, ...others]).map((o) => flagOption(o, true)),
      answer: c.code,
      hint: [pt(`Lembre dos países que você já visitou no seu passaporte.`)],
      explain: [pt(`Isso! ${capitalize(mine.pt)} é ${c.of}.`)],
    }
  }
}


export const SCIENCE: GeneratorTable = {
  1: [whichThing('animal'), whichThing('food')],
  2: [whichThing('animal'), whichThing('food'), whichThing('place')],
  3: [whichThing('place'), whereIs('animal'), whereIs('food'), whereIs('place')],
}
