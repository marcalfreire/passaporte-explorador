import type { FlagColor, FlagShape } from './types'

export const COLORS: Record<FlagColor, { pt: string; en: string; hex: string }> = {
  red: { pt: 'vermelho', en: 'red', hex: '#d62828' },
  white: { pt: 'branco', en: 'white', hex: '#ffffff' },
  blue: { pt: 'azul', en: 'blue', hex: '#1d4ed8' },
  lightblue: { pt: 'azul-claro', en: 'light blue', hex: '#74acdf' },
  green: { pt: 'verde', en: 'green', hex: '#15803d' },
  yellow: { pt: 'amarelo', en: 'yellow', hex: '#facc15' },
  black: { pt: 'preto', en: 'black', hex: '#111111' },
  orange: { pt: 'laranja', en: 'orange', hex: '#f97316' },
}

/** Formas que viram desafio de geometria (as outras são só descritivas). */
export const SHAPES: Partial<Record<FlagShape, { pt: string; article: string }>> = {
  circle: { pt: 'círculo', article: 'um' },
  rhombus: { pt: 'losango', article: 'um' },
  star: { pt: 'estrela', article: 'uma' },
  cross: { pt: 'cruz', article: 'uma' },
  triangle: { pt: 'triângulo', article: 'um' },
  square: { pt: 'quadrado', article: 'um' },
  crescent: { pt: 'lua crescente', article: 'uma' },
}

export const NUMBERS_EN = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen',
  'nineteen', 'twenty',
]

export const PRAISE = [
  'Muito bem, {nome}!',
  'Isso aí, {nome}!',
  'Acertou! Que explorador!',
  'Uhuu! Você é demais!',
  'Perfeito, {nome}!',
  'Mandou bem!',
]

export const ENCOURAGE = [
  'Quase! Vamos tentar de novo.',
  'Boa tentativa! Olha a dica.',
  'Tudo bem errar, explorador. Tenta outra vez!',
  'Hmm, não foi essa. Você consegue!',
]

export const PRAISE_EN = ['Great job!', 'Well done!', 'Awesome!', 'Yes! You got it!']
