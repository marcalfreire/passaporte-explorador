import { useEffect, useState } from 'react'
import type { Challenge } from '../../challenges/types'
import { ENCOURAGE, PRAISE, PRAISE_EN } from '../../data/vocab'
import { usePlayerName } from '../../game/GameContext'
import { celebrate } from '../../lib/confetti'
import { en, pt, speak, type Utterance } from '../../lib/speech'

export interface ChallengeProps<C extends Challenge = Challenge> {
  challenge: C
  onAttempt: (correct: boolean, firstTry: boolean) => void
  onNext: () => void
  isLast: boolean
}

function randomOf<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)]
}

/**
 * Acerto e erro iguais para todos os tipos de desafio: confete e elogio no acerto;
 * no erro, incentivo + dica, sem punição.
 */
export function useFeedback(challenge: Challenge, onAttempt: ChallengeProps['onAttempt']) {
  const [solved, setSolved] = useState(false)
  const [mistakes, setMistakes] = useState(0)
  const name = usePlayerName()

  useEffect(() => {
    speak(challenge.prompt)
  }, [challenge])

  const succeed = () => {
    if (solved) return
    setSolved(true)
    celebrate()
    const praise =
      challenge.subject === 'english' ? en(randomOf(PRAISE_EN)) : pt(randomOf(PRAISE).replace('{nome}', name))
    speak([praise, ...(challenge.explain ?? [])])
    onAttempt(true, mistakes === 0)
  }

  const fail = (extra: Utterance[] = []) => {
    setMistakes((m) => m + 1)
    speak([pt(randomOf(ENCOURAGE)), ...extra, ...challenge.hint])
    onAttempt(false, false)
  }

  return { solved, mistakes, succeed, fail }
}

