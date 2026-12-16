import { LEVEL_DOWN_MISSES, LEVEL_UP_STREAK } from '../config'

export type Subject = 'math' | 'english' | 'geography' | 'science' | 'logic'
export type Level = 1 | 2 | 3

export const SUBJECTS: Subject[] = ['math', 'english', 'geography', 'science', 'logic']

export const SUBJECT_NAMES: Record<Subject, string> = {
  math: 'Matemática',
  english: 'Inglês',
  geography: 'Geografia',
  science: 'Ciências e cultura',
  logic: 'Lógica e arte',
}

export const SUBJECT_ICONS: Record<Subject, string> = {
  math: '🔢',
  english: '🔤',
  geography: '🌎',
  science: '🔬',
  logic: '🧩',
}

export interface LevelState {
  level: Level
  /** Acertos seguidos (só acerto de primeira conta). */
  streak: number
  /** Erros seguidos. */
  misses: number
}

export const INITIAL_LEVEL: LevelState = { level: 1, streak: 0, misses: 0 }

/**
 * Registra uma tentativa. Regras:
 * - acerto de primeira: streak+1; ao chegar em LEVEL_UP_STREAK, sobe um nível (até 3).
 * - acerto depois de errar: zera os erros, mas não soma no streak.
 * - erro: zera o streak; ao chegar em LEVEL_DOWN_MISSES erros seguidos, desce (até 1).
 */
export function applyAttempt(
  state: LevelState,
  correct: boolean,
  firstTry: boolean,
): LevelState {
  if (correct) {
    if (!firstTry) return { ...state, misses: 0 }
    const streak = state.streak + 1
    if (streak >= LEVEL_UP_STREAK && state.level < 3) {
      return { level: (state.level + 1) as Level, streak: 0, misses: 0 }
    }
    return { ...state, streak, misses: 0 }
  }
  const misses = state.misses + 1
  if (misses >= LEVEL_DOWN_MISSES && state.level > 1) {
    return { level: (state.level - 1) as Level, streak: 0, misses: 0 }
  }
  return { ...state, streak: 0, misses }
}
