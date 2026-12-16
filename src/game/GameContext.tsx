import { POINTS } from '../config'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Continent } from '../data/types'
import { applyAttempt, type Level, type Subject } from './levels'
import {
  loadCurrentPlayerId,
  loadPlayers,
  newPlayer,
  saveCurrentPlayerId,
  savePlayers,
  type Player,
} from './players'
import { clearProgress, emptyProgress, loadProgress, saveProgress, type Progress } from './progress'

export type Screen =
  | { name: 'players' }
  | { name: 'new-player' }
  | { name: 'home' }
  | { name: 'map'; continent?: Continent }
  | { name: 'stage'; country: string }
  | { name: 'collection' }
  | { name: 'passport' }
  | { name: 'parents'; back?: Screen }

interface GameApi {
  players: Player[]
  player: Player | null
  progress: Progress
  screen: Screen
  go: (s: Screen) => void
  selectPlayer: (id: string) => void
  createPlayer: (name: string, avatar: string, startLevel: Level, gender: 'o' | 'a') => void
  removePlayer: (id: string) => void
  recordAttempt: (subject: Subject, correct: boolean, firstTry: boolean) => void
  completeCountry: (code: string) => void
  setLastCountry: (code: string) => void
  /** Zera o progresso de um jogador (o atual, se não passar o id). */
  resetProgress: (playerId?: string) => void
}

const GameCtx = createContext<GameApi | null>(null)

const TICK_SECONDS = 15

export function GameProvider({ children }: { children: ReactNode }) {
  const [players, setPlayers] = useState<Player[]>(() => loadPlayers())
  const [playerId, setPlayerId] = useState<string | null>(() => {
    const id = loadCurrentPlayerId()
    return id && loadPlayers().some((p) => p.id === id) ? id : null
  })
  const player = players.find((p) => p.id === playerId) ?? null
  const [progress, setProgress] = useState<Progress>(() =>
    player ? loadProgress(player.id, player.startLevel) : emptyProgress(),
  )
  // Sempre começa na escolha do jogador: no tablet a família pode revezar.
  const [screen, setScreen] = useState<Screen>(() => (players.length ? { name: 'players' } : { name: 'new-player' }))

  useEffect(() => {
    if (playerId) saveProgress(playerId, progress)
  }, [playerId, progress])

  useEffect(() => savePlayers(players), [players])
  useEffect(() => saveCurrentPlayerId(playerId), [playerId])

  // Tempo jogado: conta só com a aba visível e um jogador escolhido.
  useEffect(() => {
    if (!playerId) return
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') {
        setProgress((p) => ({ ...p, playSeconds: p.playSeconds + TICK_SECONDS }))
      }
    }, TICK_SECONDS * 1000)
    return () => clearInterval(id)
  }, [playerId])

  const go = useCallback((s: Screen) => {
    setScreen(s)
    window.scrollTo?.(0, 0)
  }, [])

  const selectPlayer = useCallback(
    (id: string) => {
      const p = players.find((x) => x.id === id)
      if (!p) return
      setPlayerId(id)
      setProgress(loadProgress(id, p.startLevel))
      go({ name: 'home' })
    },
    [players, go],
  )

  const createPlayer = useCallback(
    (name: string, avatar: string, startLevel: Level, gender: 'o' | 'a') => {
      const p = newPlayer(name, avatar, startLevel, gender)
      setPlayers((list) => [...list, p])
      setPlayerId(p.id)
      setProgress(emptyProgress(startLevel))
      go({ name: 'home' })
    },
    [go],
  )

  const removePlayer = useCallback(
    (id: string) => {
      clearProgress(id)
      setPlayers((list) => list.filter((p) => p.id !== id))
      if (id === playerId) {
        setPlayerId(null)
        setProgress(emptyProgress())
      }
    },
    [playerId],
  )

  const recordAttempt = useCallback((subject: Subject, correct: boolean, firstTry: boolean) => {
    setProgress((p) => {
      const stat = p.stats[subject]
      return {
        ...p,
        points: p.points + (correct ? (firstTry ? POINTS.firstTry : POINTS.retry) : 0),
        levels: { ...p.levels, [subject]: applyAttempt(p.levels[subject], correct, firstTry) },
        stats: {
          ...p.stats,
          [subject]: correct ? { ...stat, correct: stat.correct + 1 } : { ...stat, wrong: stat.wrong + 1 },
        },
      }
    })
  }, [])

  const completeCountry = useCallback((code: string) => {
    setProgress((p) => ({
      ...p,
      lastCountry: code,
      points: p.points + (p.completed.includes(code) ? POINTS.revisit : POINTS.newStamp),
      completed: p.completed.includes(code) ? p.completed : [...p.completed, code],
      stampDates: p.stampDates[code] ? p.stampDates : { ...p.stampDates, [code]: new Date().toISOString() },
    }))
  }, [])

  const setLastCountry = useCallback((code: string) => {
    setProgress((p) => ({ ...p, lastCountry: code }))
  }, [])

  const resetProgress = useCallback(
    (playerId?: string) => {
      const id = playerId ?? player?.id
      if (!id) return
      clearProgress(id)
      if (player && id === player.id) setProgress(emptyProgress(player.startLevel))
    },
    [player],
  )

  const api = useMemo(
    () => ({
      players,
      player,
      progress,
      screen,
      go,
      selectPlayer,
      createPlayer,
      removePlayer,
      recordAttempt,
      completeCountry,
      setLastCountry,
      resetProgress,
    }),
    [players, player, progress, screen, go, selectPlayer, createPlayer, removePlayer, recordAttempt, completeCountry, setLastCountry, resetProgress],
  )

  return <GameCtx.Provider value={api}>{children}</GameCtx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useGame(): GameApi {
  const ctx = useContext(GameCtx)
  if (!ctx) throw new Error('useGame precisa estar dentro de <GameProvider>')
  return ctx
}

/** Nome do jogador atual (para as falas). */
// eslint-disable-next-line react-refresh/only-export-components
export function usePlayerName(): string {
  return useGame().player?.name ?? 'explorador'
}
