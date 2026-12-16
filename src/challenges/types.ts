import type { Continent, Country, FlagColor, FlagShape } from '../data/types'
import type { Level, Subject } from '../game/levels'
import type { Utterance } from '../lib/speech'
import type { Rng } from './random'

export interface Option {
  id: string
  /** Código do país: mostra a bandeira. */
  flag?: string
  emoji?: string
  /** Texto grande (número, palavra). */
  text?: string
  /** Texto pequeno embaixo (nome). */
  caption?: string
  /** Palavra escrita em inglês embaixo da opção (inglês falado E escrito). */
  word?: string
  color?: FlagColor
  shape?: FlagShape
  continent?: Continent
  /** Narração da opção (botão 🔊 da opção e ao tocar). */
  say?: Utterance
}

export interface Visual {
  /** Bandeiras grandes mostradas no enunciado. */
  flags?: string[]
  /** N cópias pequenas de uma bandeira (para contar). Pode ter dois grupos (soma). */
  groups?: { flag: string; count: number }[]
  /** Separador entre grupos: '+', '−', '×'. */
  op?: string
  /** Sequência lógica: bandeiras e um "?" no final. */
  sequence?: string[]
  /** Mostra a fila de bandeiras sem o "?" no final. */
  hideMissing?: boolean
  emoji?: string
  /** Palavra ou frase grande para ler (desafios de leitura em inglês). */
  read?: string
  /** Conta escrita, ex.: "3 + 4 = ?" */
  equation?: string
}

interface ChallengeBase {
  /** Identifica o tipo de pergunta para evitar repetir na mesma fase. */
  id: string
  subject: Subject
  level: Level
  /** Narrado ao abrir e no botão 🔊. */
  prompt: Utterance[]
  /** Texto exibido. Nos desafios de inglês é a frase completa, igual à falada. */
  text: string
  /** Tradução em português, mostrada no botão "Em português". */
  translation?: string
  hint: Utterance[]
  /** Narrado depois do acerto. */
  explain?: Utterance[]
}

export interface ChoiceChallenge extends ChallengeBase {
  kind: 'choice'
  visual?: Visual
  options: Option[]
  answer: string
}

export type Challenge = ChoiceChallenge

export interface GenContext {
  country: Country
  level: Level
  rng: Rng
  all: Country[]
}

export type Generator = (ctx: GenContext) => Challenge | null

export type GeneratorTable = Record<Level, Generator[]>
