import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Continent } from '../data/types'
import { applyAttempt, type Subject } from './levels'
import { clearProgress, emptyProgress, loadProgress, saveProgress, type Progress } from './progress'

export type Screen =
  | { name: 'home' }
  | { name: 'map'; continent?: Continent }
  | { name: 'stage'; country: string }
  | { name: 'collection' }
  | { name: 'passport' }
  | { name: 'parents' }

interface GameApi {
  progress: Progress
  screen: Screen
  go: (s: Screen) => void
  recordAttempt: (subject: Subject, correct: boolean, firstTry: boolean) => void
  completeCountry: (code: string) => void
  setLastCountry: (code: string) => void
  resetProgress: () => void
}

const GameCtx = createContext<GameApi | null>(null)

const TICK_SECONDS = 15

export function GameProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(() => loadProgress())
  const [screen, setScreen] = useState<Screen>({ name: 'home' })

  useEffect(() => saveProgress(progress), [progress])

  // Tempo jogado: conta só com a aba visível.
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') {
        setProgress((p) => ({ ...p, playSeconds: p.playSeconds + TICK_SECONDS }))
      }
    }, TICK_SECONDS * 1000)
    return () => clearInterval(id)
  }, [])

  const go = useCallback((s: Screen) => {
    setScreen(s)
    window.scrollTo?.(0, 0)
  }, [])

  const recordAttempt = useCallback((subject: Subject, correct: boolean, firstTry: boolean) => {
    setProgress((p) => {
      const stat = p.stats[subject]
      return {
        ...p,
        levels: { ...p.levels, [subject]: applyAttempt(p.levels[subject], correct, firstTry) },
        stats: {
          ...p.stats,
          [subject]: correct
            ? { ...stat, correct: stat.correct + 1 }
            : { ...stat, wrong: stat.wrong + 1 },
        },
      }
    })
  }, [])

  const completeCountry = useCallback((code: string) => {
    setProgress((p) => ({
      ...p,
      lastCountry: code,
      completed: p.completed.includes(code) ? p.completed : [...p.completed, code],
      stampDates: p.stampDates[code]
        ? p.stampDates
        : { ...p.stampDates, [code]: new Date().toISOString() },
    }))
  }, [])

  const setLastCountry = useCallback((code: string) => {
    setProgress((p) => ({ ...p, lastCountry: code }))
  }, [])

  const resetProgress = useCallback(() => {
    clearProgress()
    setProgress(emptyProgress())
  }, [])

  const api = useMemo(
    () => ({ progress, screen, go, recordAttempt, completeCountry, setLastCountry, resetProgress }),
    [progress, screen, go, recordAttempt, completeCountry, setLastCountry, resetProgress],
  )

  return <GameCtx.Provider value={api}>{children}</GameCtx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useGame(): GameApi {
  const ctx = useContext(GameCtx)
  if (!ctx) throw new Error('useGame precisa estar dentro de <GameProvider>')
  return ctx
}
