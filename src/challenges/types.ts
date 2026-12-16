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
  /** Bandeira com "erro" de propósito (desafio "ache o erro"). */
  variant?: FlagVariant
}

/** Erros que dá para mostrar numa bandeira só com CSS. */
export type FlagVariant = 'hue' | 'hue2' | 'mirror' | 'flip' | 'gray'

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

/** Pintar a bandeira: toca numa cor e depois na parte da bandeira. */
export interface PaintChallenge extends ChallengeBase {
  kind: 'paint'
  flag: string
  /** copy: modelo sempre à vista; memory: some depois de olhar, dá para espiar; hard: sem espiar. */
  mode: 'copy' | 'memory' | 'hard'
  palette: FlagColor[]
}

/** Quebra-cabeça: troca as peças de lugar até a bandeira ficar certa. */
export interface PuzzleChallenge extends ChallengeBase {
  kind: 'puzzle'
  flag: string
  rows: number
  cols: number
  /** Ordem inicial das peças (índice da peça em cada posição). */
  start: number[]
  /** Mostra a bandeira pronta ao lado. */
  reference: boolean
}

/** Tocar no mapa: o continente (mode continent) ou o ponto certo entre vários (mode point). */
export interface MapChallenge extends ChallengeBase {
  kind: 'map'
  mode: 'continent' | 'point'
  /** Resposta: id do continente ou código do país. */
  answer: string
  /** Países que aparecem como pontos (mode point). */
  points?: string[]
}

export type Challenge = ChoiceChallenge | PaintChallenge | PuzzleChallenge | MapChallenge

export interface GenContext {
  country: Country
  level: Level
  rng: Rng
  all: Country[]
}

export type Generator = (ctx: GenContext) => Challenge | null

export type GeneratorTable = Record<Level, Generator[]>
