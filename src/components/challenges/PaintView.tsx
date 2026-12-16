import { FRASES } from '../../audio/frases'
import { useEffect, useState } from 'react'
import type { PaintChallenge } from '../../challenges/types'
import { PAINT_LAYOUTS } from '../../data/paintLayouts'
import type { FlagColor } from '../../data/types'
import { COLORS } from '../../data/vocab'
import { pt, speak } from '../../lib/speech'
import { Flag } from '../Flag'
import { ChallengeShell } from './shared'
import { useFeedback, type ChallengeProps } from './useFeedback'

const EMPTY = '#e2e8f0'
/** Quanto tempo a bandeira fica à vista antes de pintar de memória. */
const LOOK_MS = 5000
const PEEK_MS = 2000

const colorName = (c: FlagColor) => COLORS[c].pt.charAt(0).toUpperCase() + COLORS[c].pt.slice(1)

export function PaintView({ challenge, onAttempt, onNext, isLast }: ChallengeProps<PaintChallenge>) {
  const layout = PAINT_LAYOUTS[challenge.flag]
  const { solved, succeed, fail } = useFeedback(challenge, onAttempt)
  const [brush, setBrush] = useState<FlagColor | null>(null)
  const [fills, setFills] = useState<Record<string, FlagColor>>({})
  const [wrong, setWrong] = useState<Set<string>>(new Set())
  // Memória: primeiro olha a bandeira, depois pinta.
  const [looking, setLooking] = useState(challenge.mode !== 'copy')
  const [peeking, setPeeking] = useState(false)

  useEffect(() => {
    if (!looking) return
    const t = setTimeout(() => setLooking(false), LOOK_MS)
    return () => clearTimeout(t)
  }, [looking])

  useEffect(() => {
    if (!peeking) return
    const t = setTimeout(() => setPeeking(false), PEEK_MS)
    return () => clearTimeout(t)
  }, [peeking])

  const pick = (c: FlagColor) => {
    setBrush(c)
    speak(pt(colorName(c)))
  }

  const paintRegion = (id: string) => {
    if (solved) return
    if (!brush) {
      speak(pt(FRASES.escolhaCor))
      return
    }
    setFills((f) => ({ ...f, [id]: brush }))
    setWrong((w) => {
      const next = new Set(w)
      next.delete(id)
      return next
    })
  }

  const allPainted = layout.regions.every((r) => fills[r.id])

  const check = () => {
    const bad = layout.regions.filter((r) => fills[r.id] !== r.color).map((r) => r.id)
    if (bad.length === 0) succeed()
    else {
      setWrong(new Set(bad))
      fail()
    }
  }

  const showModel = challenge.mode === 'copy' || looking || peeking || solved

  return (
    <ChallengeShell challenge={challenge} solved={solved} isLast={isLast} onNext={onNext}>
      {looking ? (
        <div className="paint-look">
          <Flag code={challenge.flag} className="paint-look-flag" />
          <button type="button" className="big-btn" onClick={() => setLooking(false)}>
            Já decorei! 🎨
          </button>
        </div>
      ) : (
        <>
          <div className="paint-area">
            {showModel && <Flag code={challenge.flag} className="paint-model" />}
            <svg
              className="paint-canvas"
              viewBox={`0 0 ${layout.width} ${layout.height}`}
              role="img"
              aria-label="Bandeira para pintar"
            >
              {layout.regions.map((r) => {
                const color = fills[r.id] ? COLORS[fills[r.id]].hex : EMPTY
                const cls = `paint-region ${wrong.has(r.id) ? 'paint-wrong' : ''}`
                return r.stroke ? (
                  // Linha grossa (faixa, X): contorno escuro por baixo para dar para ver antes de pintar.
                  <g key={r.id} className={cls} onClick={() => paintRegion(r.id)}>
                    <path d={r.d} fill="none" stroke="#334155" strokeWidth={r.stroke + 2.4} />
                    <path d={r.d} fill="none" stroke={color} strokeWidth={r.stroke} />
                  </g>
                ) : (
                  <path
                    key={r.id}
                    d={r.d}
                    className={cls}
                    fill={color}
                    fillRule={r.evenOdd ? 'evenodd' : undefined}
                    stroke="#334155"
                    strokeWidth={1.2}
                    onClick={() => paintRegion(r.id)}
                  />
                )
              })}
            </svg>
          </div>

          {!solved && (
            <>
              <div className="palette" role="radiogroup" aria-label="Cores">
                {challenge.palette.map((c) => (
                  <button
                    key={c}
                    type="button"
                    role="radio"
                    aria-checked={brush === c}
                    aria-label={colorName(c)}
                    className={`palette-color ${brush === c ? 'palette-selected' : ''}`}
                    style={{ background: COLORS[c].hex }}
                    onClick={() => pick(c)}
                  />
                ))}
              </div>
              <div className="paint-actions">
                {challenge.mode === 'memory' && (
                  <button type="button" className="choice-btn" onClick={() => setPeeking(true)} disabled={peeking}>
                    👀 Espiar
                  </button>
                )}
                <button type="button" className="big-btn play-btn" onClick={check} disabled={!allPainted}>
                  Pronto! ✅
                </button>
              </div>
            </>
          )}
        </>
      )}
    </ChallengeShell>
  )
}
