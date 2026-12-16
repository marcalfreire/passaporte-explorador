/** Nome do jogo (cada jogador tem o seu passaporte: "Passaporte da Ana" etc.). */
export const GAME_TITLE = 'Passaporte do Rique'

/** Dificuldade adaptativa. */
export const LEVEL_UP_STREAK = 3 // acertos seguidos para subir
export const LEVEL_DOWN_MISSES = 2 // erros seguidos para descer

/** Pontos: acerto de primeira, acerto depois de tentar de novo, carimbo novo e país repetido. */
export const POINTS = { firstTry: 10, retry: 5, newStamp: 50, revisit: 20 } as const

/** Quantos desafios por país. */
export const CHALLENGES_PER_STAGE = 4

/**
 * Países liberados no mapa. `null` libera todos os países de countries.ts;
 * uma lista (ex.: ['br']) deixa só esses abertos.
 */
export const AVAILABLE_COUNTRIES: string[] | null = null

export function isAvailable(code: string): boolean {
  return AVAILABLE_COUNTRIES === null || AVAILABLE_COUNTRIES.includes(code)
}

/**
 * Nomes de jogadores que têm MP3 gravado ("Muito bem, Rique!").
 * Para outros nomes, a narração gravada pula o nome. Depois de mudar, rode
 * `npm run falas` e `python scripts/gerar_audios.py`.
 */
export const NOMES_GRAVADOS: readonly string[] = ['Rique']
