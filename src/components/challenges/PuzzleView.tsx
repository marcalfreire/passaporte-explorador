import { useEffect, useState } from 'react'
import type { PuzzleChallenge } from '../../challenges/types'
import { FLAG_RECT } from '../../data/flagAssets'
import { speak } from '../../lib/speech'
import { Flag } from '../Flag'
import { ChallengeShell } from './shared'
import { useFeedback, type ChallengeProps } from './useFeedback'

const PEEK_MS = 2000

export function PuzzleView({ challenge, onAttempt, onNext, isLast }: ChallengeProps<PuzzleChallenge>) {
  const { rows, cols } = challenge
  const { solved, succeed } = useFeedback(challenge, onAttempt)
  const [order, setOrder] = useState(challenge.start)
  const [selected, setSelected] = useState<number | null>(null)
  const [peeking, setPeeking] = useState(false)

  useEffect(() => {
    if (!peeking) return
    const t = setTimeout(() => setPeeking(false), PEEK_MS)
    return () => clearTimeout(t)
  }, [peeking])

  const tap = (pos: number) => {
    if (solved) return
    if (selected === null) {
      setSelected(pos)
      return
    }
    if (selected === pos) {
      setSelected(null)
      return
    }
    const next = [...order]
    ;[next[selected], next[pos]] = [next[pos], next[selected]]
    setOrder(next)
    setSelected(null)
    if (next.every((piece, i) => piece === i)) succeed()
  }

  const src = FLAG_RECT[challenge.flag]
  const showChecks = challenge.level < 3

  return (
    <ChallengeShell challenge={challenge} solved={solved} isLast={isLast} onNext={onNext}>
      <div className="puzzle-area">
        {(challenge.reference || peeking) && <Flag code={challenge.flag} className="puzzle-ref" />}
        <div
          className={`puzzle-board ${solved ? 'puzzle-solved' : ''}`}
          style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}
        >
          {order.map((piece, pos) => {
            const r = Math.floor(piece / cols)
            const c = piece % cols
            return (
              <button
                key={pos}
                type="button"
                aria-label={`Peça ${pos + 1}`}
                className={`puzzle-piece ${selected === pos ? 'piece-selected' : ''} ${
                  showChecks && piece === pos && !solved ? 'piece-ok' : ''
                }`}
                style={{
                  backgroundImage: `url("${src}")`,
                  backgroundSize: `${cols * 100}% ${rows * 100}%`,
                  backgroundPosition: `${cols > 1 ? (c / (cols - 1)) * 100 : 0}% ${rows > 1 ? (r / (rows - 1)) * 100 : 0}%`,
                }}
                onClick={() => tap(pos)}
              />
            )
          })}
        </div>
      </div>
      {!solved && (
        <div className="paint-actions">
          {!challenge.reference && (
            <button type="button" className="choice-btn" onClick={() => setPeeking(true)} disabled={peeking}>
              👀 Espiar
            </button>
          )}
          <button type="button" className="choice-btn" onClick={() => speak(challenge.hint)}>
            💡 Dica
          </button>
        </div>
      )}
    </ChallengeShell>
  )
}
