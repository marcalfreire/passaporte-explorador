import { useState } from 'react'
import type { MapChallenge } from '../../challenges/types'
import {
  CONTINENTS,
  CONTINENT_BY_ID,
  MAP_HEIGHT,
  MAP_WIDTH,
  project,
  shapeToPath,
  viewBoxOf,
} from '../../data/continents'
import { COUNTRY_BY_CODE } from '../../data/countries'
import { FLAG_SQUARE } from '../../data/flagAssets'
import type { Continent } from '../../data/types'
import { ChallengeShell } from './shared'
import { useFeedback, type ChallengeProps } from './useFeedback'

export function MapView({ challenge, onAttempt, onNext, isLast }: ChallengeProps<MapChallenge>) {
  const { solved, succeed, fail } = useFeedback(challenge, onAttempt)
  const [wrong, setWrong] = useState<Set<string>>(new Set())

  const choose = (id: string) => {
    if (solved || wrong.has(id)) return
    if (id === challenge.answer) succeed()
    else {
      setWrong((w) => new Set(w).add(id))
      fail()
    }
  }

  const points = (challenge.points ?? []).map((code) => COUNTRY_BY_CODE[code])
  // Se todos os pontos estão no mesmo continente, aproxima o mapa nele.
  const sameContinent = points.length > 0 && points.every((p) => p.continent === points[0].continent)
  const viewBox = sameContinent
    ? viewBoxOf(CONTINENT_BY_ID[points[0].continent as Continent].view)
    : `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`
  const vbW = Number(viewBox.split(' ')[2])
  const vbH = Number(viewBox.split(' ')[3])
  const r = Math.max(vbW, vbH) * 0.028

  return (
    <ChallengeShell challenge={challenge} solved={solved} isLast={isLast} onNext={onNext}>
      <div className="map-wrap challenge-map">
        <svg className="world-map" viewBox={viewBox} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Mapa">
          <rect x={-2000} y={-2000} width={6000} height={6000} fill="#bde0fe" />
          {CONTINENTS.map((k) => {
            const isRight = solved && challenge.mode === 'continent' && k.id === challenge.answer
            const isWrong = challenge.mode === 'continent' && wrong.has(k.id)
            return (
              <g
                key={k.id}
                className={`continent ${isWrong ? 'continent-dim' : ''} ${isRight ? 'continent-right' : ''}`}
                onClick={challenge.mode === 'continent' ? () => choose(k.id) : undefined}
                role={challenge.mode === 'continent' ? 'button' : undefined}
                aria-label={challenge.mode === 'continent' ? `Continente ${k.colorName}` : undefined}
              >
                {k.shapes.map((s, i) => (
                  <path
                    key={i}
                    d={shapeToPath(s)}
                    fill={k.color}
                    stroke="#ffffff"
                    strokeWidth={sameContinent ? 0.6 : 2}
                  />
                ))}
              </g>
            )
          })}

          {points.map((c) => {
            const p = project(c.geo.lon, c.geo.lat)
            const isRight = solved && c.code === challenge.answer
            const isWrong = wrong.has(c.code)
            return (
              <g
                key={c.code}
                className={`map-dot ${isWrong ? 'map-dot-wrong' : ''}`}
                onClick={() => choose(c.code)}
                role="button"
                aria-label="Ponto no mapa"
              >
                {/* Área de toque maior que o ponto, para dedos pequenos. */}
                <circle cx={p.x} cy={p.y} r={r * 1.8} fill="transparent" />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={r}
                  fill={isRight ? '#16a34a' : isWrong ? '#94a3b8' : '#ef4444'}
                  stroke="#fff"
                  strokeWidth={r * 0.25}
                />
                {(isRight || isWrong) && (
                  <image
                    href={FLAG_SQUARE[c.code]}
                    x={p.x - r * 1.2}
                    y={p.y - r * 3.8}
                    width={r * 2.4}
                    height={r * 2.4}
                  />
                )}
              </g>
            )
          })}
        </svg>
      </div>
    </ChallengeShell>
  )
}
