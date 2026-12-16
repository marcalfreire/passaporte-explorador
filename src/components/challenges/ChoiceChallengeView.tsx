import { useEffect, useRef, useState } from 'react'
import type { ChoiceChallenge, Option, Visual } from '../../challenges/types'
import { usePlayerName } from '../../game/GameContext'
import { COLORS, ENCOURAGE, PRAISE, PRAISE_EN } from '../../data/vocab'
import { celebrate } from '../../lib/confetti'
import { en, pt, speak } from '../../lib/speech'
import { ContinentShape } from '../ContinentShape'
import { Flag } from '../Flag'
import { ShapeIcon } from '../ShapeIcon'
import { SpeakButton } from '../SpeakButton'

interface Props {
  challenge: ChoiceChallenge
  onAttempt: (correct: boolean, firstTry: boolean) => void
  onNext: () => void
  isLast: boolean
}

function randomOf<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)]
}

export function ChoiceChallengeView({ challenge, onAttempt, onNext, isLast }: Props) {
  const [wrong, setWrong] = useState<Set<string>>(new Set())
  const [solved, setSolved] = useState(false)
  const [shake, setShake] = useState<string | null>(null)
  const [showPt, setShowPt] = useState(false)
  const name = usePlayerName()
  const nextRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    speak(challenge.prompt)
  }, [challenge])

  useEffect(() => {
    if (solved) nextRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [solved])

  const choose = (opt: Option) => {
    if (solved || wrong.has(opt.id)) return
    if (opt.id === challenge.answer) {
      setSolved(true)
      celebrate()
      const praise =
        challenge.subject === 'english'
          ? en(randomOf(PRAISE_EN))
          : pt(randomOf(PRAISE).replace('{nome}', name))
      speak([praise, ...(challenge.explain ?? [])])
      onAttempt(true, wrong.size === 0)
    } else {
      setWrong((w) => new Set(w).add(opt.id))
      setShake(opt.id)
      setTimeout(() => setShake(null), 500)
      speak([pt(randomOf(ENCOURAGE)), ...challenge.hint])
      onAttempt(false, false)
    }
  }

  const isText = challenge.options.some((o) => o.text && !o.emoji && o.text.length > 3)

  return (
    <div className="challenge">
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

      {challenge.visual && <VisualView visual={challenge.visual} />}

      <div className={`options options-${challenge.options.length} ${isText ? 'options-text' : ''}`}>
        {challenge.options.map((opt) => {
          const isWrong = wrong.has(opt.id)
          const isRight = solved && opt.id === challenge.answer
          return (
            <div key={opt.id} className="option-wrap">
              <button
                type="button"
                className={`option ${isWrong ? 'option-wrong' : ''} ${isRight ? 'option-right' : ''} ${
                  shake === opt.id ? 'shake' : ''
                }`}
                onClick={() => choose(opt)}
                disabled={isWrong || (solved && !isRight)}
                aria-label={opt.say?.text ?? opt.caption ?? opt.text ?? opt.id}
              >
                <OptionContent opt={opt} />
              </button>
              {opt.say && (opt.caption || opt.word || (opt.text && opt.text.length > 2) || opt.color || opt.shape || opt.emoji) && (
                <div className="option-speak">
                  <SpeakButton say={opt.say} size="small" label={`Ouvir: ${opt.say.text}`} />
                </div>
              )}
            </div>
          )
        })}
      </div>

      {solved && (
        <button ref={nextRef} type="button" className="big-btn next-btn" onClick={onNext}>
          {isLast ? 'Ganhar carimbo! 🛂' : 'Próximo ➜'}
        </button>
      )}
    </div>
  )
}

function OptionContent({ opt }: { opt: Option }) {
  return (
    <>
      {opt.flag && <Flag code={opt.flag} className="option-flag" />}
      {opt.color && (
        <span
          className="swatch"
          style={{ background: COLORS[opt.color].hex }}
          aria-hidden="true"
        />
      )}
      {opt.shape && <ShapeIcon shape={opt.shape} />}
      {opt.continent && <ContinentShape id={opt.continent} />}
      {opt.emoji && <span className="option-emoji">{opt.emoji}</span>}
      {opt.text && <span className="option-text">{opt.text}</span>}
      {opt.caption && <span className="option-caption">{opt.caption}</span>}
      {opt.word && (
        <span className="option-word" lang="en">
          {opt.word}
        </span>
      )}
    </>
  )
}

function VisualView({ visual }: { visual: Visual }) {
  return (
    <div className="visual">
      {visual.flags && (
        <div className={`visual-flags visual-flags-${visual.flags.length}`}>
          {visual.flags.map((f, i) => (
            <Flag key={`${f}-${i}`} code={f} className="visual-flag" />
          ))}
        </div>
      )}
      {visual.groups && (
        <div className="visual-groups">
          {visual.groups.map((g, gi) => (
            <div key={gi} className="group-wrap">
              {gi > 0 && visual.op && <span className="group-op">{visual.op}</span>}
              <div className="group">
                {Array.from({ length: g.count }, (_, i) => (
                  <Flag key={i} code={g.flag} className="mini-flag" />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      {visual.sequence && (
        <div className="visual-sequence">
          {visual.sequence.map((f, i) => (
            <Flag key={i} code={f} className="seq-flag" />
          ))}
          {!visual.hideMissing && <span className="seq-missing">?</span>}
        </div>
      )}
      {visual.read && (
        <div className="read-row">
          <p className={`read-text ${visual.read.length > 20 ? 'read-long' : ''}`} lang="en">
            {visual.read}
          </p>
          <SpeakButton say={en(visual.read.toLowerCase())} size="small" label="Ouvir em inglês" />
        </div>
      )}
      {visual.emoji && <div className="visual-emoji">{visual.emoji}</div>}
      {visual.equation && <div className="equation">{visual.equation}</div>}
    </div>
  )
}
