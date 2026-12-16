import { CHALLENGES_PER_STAGE } from '../config'
import { COUNTRIES } from '../data/countries'
import type { Country } from '../data/types'
import type { Level, Subject } from '../game/levels'
import { ENGLISH } from './english'
import { GEOGRAPHY } from './geography'
import { LOGIC } from './logic'
import { MATH } from './math'
import type { Rng } from './random'
import { SCIENCE } from './science'
import type { Utterance } from '../lib/speech'
import type { Challenge, GeneratorTable } from './types'

export const GENERATORS: Record<Subject, GeneratorTable> = {
  math: MATH,
  english: ENGLISH,
  geography: GEOGRAPHY,
  science: SCIENCE,
  logic: LOGIC,
}

/**
 * Escolhe as matérias de uma fase: sempre matemática e inglês,
 * mais duas entre geografia, ciências e lógica, em ordem aleatória.
 */
export function planStage(rng: Rng, count = CHALLENGES_PER_STAGE): Subject[] {
  const extra = rng.sample(['geography', 'science', 'logic'] as Subject[], Math.max(0, count - 2))
  return rng.shuffle<Subject>(['math', 'english', ...extra]).slice(0, Math.max(3, Math.min(5, count)))
}

/**
 * Gera um desafio para o país, a matéria e o nível. Tenta os geradores do nível em ordem
 * aleatória; se nenhum servir para esse país (ex.: contar estrelas no Japão), desce de nível.
 * `avoid` evita repetir o mesmo tipo de pergunta na mesma fase.
 */
export function generateChallenge(
  country: Country,
  subject: Subject,
  level: Level,
  rng: Rng,
  avoid: Set<string> = new Set(),
  all: Country[] = COUNTRIES,
): Challenge {
  const table = GENERATORS[subject]
  for (let lv = level; lv >= 1; lv--) {
    const gens = rng.shuffle(table[lv as Level])
    let repeated: Challenge | null = null
    for (const gen of gens) {
      const ch = gen({ country, level: lv as Level, rng, all })
      if (!ch) continue
      if (!avoid.has(ch.id)) return ch
      repeated ??= ch
    }
    if (repeated) return repeated
  }
  // Nunca deveria chegar aqui: "qual é a bandeira" serve para qualquer país.
  return GEOGRAPHY[1][0]({ country, level: 1, rng, all })!
}

/** Todas as falas que um desafio pode narrar (usado pelo extrator de áudios e pelos testes). */
export function challengeUtterances(ch: Challenge): Utterance[] {
  const out: Utterance[] = [...ch.prompt, ...ch.hint, ...(ch.explain ?? [])]
  if (ch.kind === 'choice') for (const o of ch.options) if (o.say) out.push(o.say)
  return out
}
