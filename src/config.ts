/** Nome do jogo (cada jogador tem o seu passaporte: "Passaporte da Ana" etc.). */
export const GAME_TITLE = 'Passaporte do Rique'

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

/**
 * Nomes de jogadores que têm MP3 gravado ("Muito bem, Rique!").
 * Para outros nomes, a narração gravada pula o nome. Depois de mudar, rode
 * `npm run falas` e `python scripts/gerar_audios.py`.
 */
export const NOMES_GRAVADOS: readonly string[] = ['Rique']
