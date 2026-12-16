/** Nome do explorador, usado nas falas e na tela inicial. */
export const PLAYER_NAME = 'Rique'
export const GAME_TITLE = `Passaporte do Explorador ${PLAYER_NAME}`

/** Dificuldade adaptativa. */
export const LEVEL_UP_STREAK = 3 // acertos seguidos para subir
export const LEVEL_DOWN_MISSES = 2 // erros seguidos para descer

/** Quantos desafios por país. */
export const CHALLENGES_PER_STAGE = 4

/**
 * Países que aparecem liberados no mapa. Na entrega 1, só o Brasil;
 * `null` libera todos os países de countries.ts.
 */
export const AVAILABLE_COUNTRIES: string[] | null = ['br']

export function isAvailable(code: string): boolean {
  return AVAILABLE_COUNTRIES === null || AVAILABLE_COUNTRIES.includes(code)
}
