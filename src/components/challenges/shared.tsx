import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Challenge } from '../../challenges/types'
import { pt, speak } from '../../lib/speech'
import { SpeakButton } from '../SpeakButton'

/** Moldura comum: enunciado com 🔊, tradução (inglês), conteúdo e botão "Próximo". */
export function ChallengeShell({
  challenge,
  solved,
  isLast,
  onNext,
  children,
}: {
  challenge: Challenge
  solved: boolean
  isLast: boolean
  onNext: () => void
  children: ReactNode
}) {
  const [showPt, setShowPt] = useState(false)
  const nextRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (solved) nextRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [solved])

  return (
    <div className={`challenge challenge-${challenge.kind}`}>
      <div className="prompt-row">
        <SpeakButton say={challenge.prompt} />
        <p
          className={`prompt-text ${challenge.subject === 'english' ? 'prompt-english' : ''}`}
          lang={challenge.prompt[0]?.lang}
        >
          {challenge.text}
        </p>
      </div>

      {challenge.translation && (
        <div className="translation-row">
          {showPt ? (
            <p className="translation">Em português: {challenge.translation}</p>
          ) : (
            <button
              type="button"
              className="translate-btn"
              onClick={() => {
                setShowPt(true)
                speak(pt(challenge.translation!))
              }}
            >
              Em português?
            </button>
          )}
        </div>
      )}

      {children}

      {solved && (
        <button ref={nextRef} type="button" className="big-btn next-btn" onClick={onNext}>
          {isLast ? 'Ganhar carimbo! 🛂' : 'Próximo ➜'}
        </button>
      )}
    </div>
  )
}
