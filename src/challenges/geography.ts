import { CONTINENTS, CONTINENT_BY_ID } from '../data/continents'
import { pt } from '../lib/speech'
import type { ChoiceChallenge, GenContext, Generator, GeneratorTable } from './types'
import { flagOption, named, optionCount, otherCountries } from './util'

function base(ctx: GenContext, id: string): Pick<ChoiceChallenge, 'kind' | 'id' | 'subject' | 'level'> {
  return { kind: 'choice', id: `geography:${id}`, subject: 'geography', level: ctx.level }
}

// ───────────── Nível 1 ─────────────

const whichFlag: Generator = (ctx) => {
  const { country: c, rng, all, level } = ctx
  // No nível 2+, os distratores são do mesmo continente (mais difícil).
  const same = level >= 2
  let others = otherCountries(all, c, optionCount(level) - 1, rng, (o) => !same || o.continent === c.continent)
  if (others.length < optionCount(level) - 1) others = otherCountries(all, c, optionCount(level) - 1, rng)
  return {
    ...base(ctx, 'which-flag'),
    text: `Qual é a bandeira ${c.of}?`,
    prompt: [pt(`Qual destas é a bandeira ${c.of}?`)],
    options: rng.shuffle([c, ...others]).map((o) => flagOption(o)),
    answer: c.code,
    hint: [pt(`Lembra das cores da bandeira ${c.of}? Procure por elas.`)],
    explain: [pt(`Essa é a bandeira ${c.of}!`)],
  }
}

const whichContinent: Generator = (ctx) => {
  const { country: c, rng, level } = ctx
  const right = CONTINENT_BY_ID[c.continent]
  const others = rng.sample(
    CONTINENTS.filter((k) => k.id !== c.continent),
    optionCount(level) - 1,
  )
  return {
    ...base(ctx, 'continent'),
    text: 'Em qual continente?',
    prompt: [pt(`Em qual continente fica ${named(c)}?`)],
    visual: { flags: [c.code] },
    options: rng.shuffle([right, ...others]).map((k) => ({
      id: k.id,
      continent: k.id,
      caption: k.name.pt,
      say: pt(k.name.pt),
    })),
    answer: right.id,
    hint: [pt(`Dica: no mapa do jogo, esse continente é ${right.colorName}.`)],
    explain: [pt(`Isso! ${c.name.pt} fica na ${right.name.pt}.`)],
  }
}

// ───────────── Nível 2 ─────────────

const neighbor: Generator = (ctx) => {
  const { country: c, rng, all, level } = ctx
  const inGame = all.filter((o) => c.neighbors.includes(o.code) || o.neighbors.includes(c.code))
  if (!inGame.length) return null
  const right = rng.pick(inGame)
  const others = otherCountries(
    all,
    c,
    optionCount(level) - 1,
    rng,
    (o) => o.code !== right.code && !c.neighbors.includes(o.code) && !o.neighbors.includes(c.code),
  )
  return {
    ...base(ctx, 'neighbor'),
    text: `Vizinho ${c.of}?`,
    prompt: [pt(`Qual destes países é vizinho ${c.of}? Vizinho é quem fica bem do lado, colado na fronteira.`)],
    visual: { flags: [c.code] },
    options: rng.shuffle([right, ...others]).map((o) => flagOption(o, true)),
    answer: right.code,
    hint: [pt(`O vizinho fica no mesmo continente, na ${CONTINENT_BY_ID[c.continent].name.pt}.`)],
    explain: [pt(`Isso! ${right.name.pt} e ${c.name.pt} são vizinhos.`)],
  }
}

const sameContinent: Generator = (ctx) => {
  const { country: c, rng, all, level } = ctx
  const [right] = otherCountries(all, c, 1, rng, (o) => o.continent === c.continent)
  if (!right) return null
  const others = otherCountries(all, c, optionCount(level) - 1, rng, (o) => o.continent !== c.continent)
  const cont = CONTINENT_BY_ID[c.continent].name.pt
  return {
    ...base(ctx, 'same-continent'),
    text: `Também na ${cont}?`,
    prompt: [pt(`${c.name.pt} fica na ${cont}. Qual destes países também fica na ${cont}?`)],
    visual: { flags: [c.code] },
    options: rng.shuffle([right, ...others]).map((o) => flagOption(o, true)),
    answer: right.code,
    hint: [pt('Toque no alto-falante para ouvir o nome de cada país e pense onde ele fica no mapa.')],
    explain: [pt(`Isso! ${right.name.pt} também fica na ${cont}.`)],
  }
}

// ───────────── Nível 3: capitais ─────────────

const capital: Generator = (ctx) => {
  const { country: c, rng, all } = ctx
  const others = otherCountries(all, c, 3, rng)
  return {
    ...base(ctx, 'capital'),
    text: `Capital ${c.of}?`,
    prompt: [pt(`Qual é a capital ${c.of}?`)],
    visual: { flags: [c.code] },
    options: rng.shuffle([c, ...others]).map((o) => ({
      id: o.code,
      text: o.capital.pt,
      say: pt(o.capital.pt),
    })),
    answer: c.code,
    hint: [pt('Toque no alto-falante de cada resposta para ouvir o nome da cidade.')],
    explain: [pt(`Isso! A capital ${c.of} é ${c.capital.pt}.`)],
  }
}

const capitalOf: Generator = (ctx) => {
  const { country: c, rng, all } = ctx
  const others = otherCountries(all, c, 3, rng)
  return {
    ...base(ctx, 'capital-of'),
    text: `${c.capital.pt} é capital de qual país?`,
    prompt: [pt(`${c.capital.pt} é a capital de qual país?`)],
    options: rng.shuffle([c, ...others]).map((o) => flagOption(o, true)),
    answer: c.code,
    hint: [pt(`Pense nos países que você já visitou. Qual deles tem ${c.capital.pt}?`)],
    explain: [pt(`Isso! ${c.capital.pt} é a capital ${c.of}.`)],
  }
}

export const GEOGRAPHY: GeneratorTable = {
  1: [whichFlag, whichContinent],
  2: [neighbor, sameContinent, whichFlag, whichContinent],
  3: [capital, capitalOf, neighbor],
}
