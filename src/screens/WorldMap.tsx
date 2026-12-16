import { continenteAberto, FRASES, paisBloqueado, voandoPara } from '../audio/frases'
import { useState } from 'react'
import { isAvailable } from '../config'
import { Plane } from '../components/Plane'
import { SpeakButton } from '../components/SpeakButton'
import { TopBar } from '../components/TopBar'
import {
  CONTINENTS,
  CONTINENT_BY_ID,
  MAP_HEIGHT,
  MAP_WIDTH,
  project,
  shapeToPath,
  viewBoxOf,
} from '../data/continents'
import { COUNTRIES, COUNTRY_BY_CODE } from '../data/countries'
import { FLAG_SQUARE } from '../data/flagAssets'
import type { Continent, Country } from '../data/types'
import { useGame } from '../game/GameContext'
import { pt, speak } from '../lib/speech'

const FLY_MS = 1400

/**
 * Onde a bandeira fica no mapa. Na Europa os países são pequenos e as bandeiras se
 * encostam, então algumas saem um pouco do lugar exato (só no desenho).
 */
const PIN_NUDGE: Record<string, [number, number]> = {
  pt: [-2, -1.8],
  es: [2, 0.3],
  de: [0, 2.2],
  ch: [-0.8, -0.6],
  fr: [-1.5, 0],
  it: [1.5, -1.5],
  gb: [-1, 0.5],
}

function pinPos(c: Country) {
  const [dLon, dLat] = PIN_NUDGE[c.code] ?? [0, 0]
  return project(c.geo.lon + dLon, c.geo.lat + dLat)
}

export function WorldMap({ continent }: { continent?: Continent }) {
  const { go, progress, setLastCountry } = useGame()
  const [flyingTo, setFlyingTo] = useState<Country | null>(null)

  const info = continent ? CONTINENT_BY_ID[continent] : null
  const viewBox = info ? viewBoxOf(info.view) : `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`
  const [, , vbWidth, vbHeight] = viewBox.split(' ').map(Number)
  const pinR = Math.max(vbWidth, vbHeight) * (continent === 'europa' ? 0.04 : 0.045)
  const planeSize = info ? pinR * 2.6 : vbWidth * 0.05
  // Parado, o avião fica um pouco acima do alfinete para não cobrir a bandeira.
  const lift = info && !flyingTo ? pinR * 1.9 : 0

  const home = COUNTRY_BY_CODE[progress.lastCountry ?? 'br']
  const from = pinPos(home)
  const target = flyingTo ? pinPos(flyingTo) : from
  const angle = flyingTo ? (Math.atan2(target.y - from.y, target.x - from.x) * 180) / Math.PI : -15

  const countries = continent ? COUNTRIES.filter((c) => c.continent === continent) : []

  const openContinent = (id: Continent) => {
    const c = CONTINENT_BY_ID[id]
    const total = COUNTRIES.filter((x) => x.continent === id).length
    speak(pt(continenteAberto(c.name.pt, total)))
    go({ name: 'map', continent: id })
  }

  const travel = (c: Country) => {
    if (flyingTo) return
    if (!isAvailable(c.code)) {
      speak(pt(paisBloqueado(c)))
      return
    }
    setFlyingTo(c)
    speak(pt(voandoPara(c)))
    setTimeout(() => {
      setLastCountry(c.code)
      go({ name: 'stage', country: c.code })
    }, FLY_MS)
  }

  const doneIn = (id: Continent) =>
    COUNTRIES.filter((c) => c.continent === id && progress.completed.includes(c.code)).length
  const totalIn = (id: Continent) => COUNTRIES.filter((c) => c.continent === id).length

  return (
    <main className="screen map-screen">
      <TopBar
        onBack={() => go(continent ? { name: 'map' } : { name: 'home' })}
        title={info ? info.name.pt : 'Mapa-múndi'}
        right={<SpeakButton say={[pt(info ? FRASES.toqueBandeira : FRASES.toqueContinente)]} />}
      />
      <p className="map-tip">{info ? FRASES.toqueBandeira : FRASES.toqueContinente}</p>

      <div className="map-wrap">
        <svg className="world-map" viewBox={viewBox} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Mapa">
          <rect x={-2000} y={-2000} width={6000} height={6000} fill="#bde0fe" />
          {CONTINENTS.map((k) => {
            const dim = info && info.id !== k.id
            return (
              <g
                key={k.id}
                className={`continent ${dim ? 'continent-dim' : ''}`}
                onClick={() => (info ? info.id !== k.id && openContinent(k.id) : openContinent(k.id))}
                role="button"
                aria-label={k.name.pt}
              >
                {k.shapes.map((s, i) => (
                  <path key={i} d={shapeToPath(s)} fill={k.color} stroke="#ffffff" strokeWidth={info ? 0.6 : 2} />
                ))}
              </g>
            )
          })}

          {!info &&
            CONTINENTS.map((k) => {
              const p = project(k.label[0], k.label[1])
              return (
                <g key={k.id} className="continent-label" onClick={() => openContinent(k.id)}>
                  <text x={p.x} y={p.y} textAnchor="middle" className="map-label">
                    {k.name.pt}
                  </text>
                  <text x={p.x} y={p.y + 30} textAnchor="middle" className="map-sublabel">
                    🛂 {doneIn(k.id)}/{totalIn(k.id)}
                  </text>
                </g>
              )
            })}

          {countries.map((c) => {
            const p = pinPos(c)
            const done = progress.completed.includes(c.code)
            const open = isAvailable(c.code)
            const clipId = `clip-${c.code}`
            return (
              <g
                key={c.code}
                className={`pin ${open ? '' : 'pin-locked'}`}
                onClick={() => travel(c)}
                role="button"
                aria-label={c.name.pt}
              >
                <clipPath id={clipId}>
                  <circle cx={p.x} cy={p.y} r={pinR} />
                </clipPath>
                <circle cx={p.x} cy={p.y} r={pinR * 1.18} fill={done ? '#16a34a' : '#ffffff'} />
                <image
                  href={FLAG_SQUARE[c.code]}
                  x={p.x - pinR}
                  y={p.y - pinR}
                  width={pinR * 2}
                  height={pinR * 2}
                  clipPath={`url(#${clipId})`}
                  preserveAspectRatio="xMidYMid slice"
                  opacity={open ? 1 : 0.35}
                />
                {done && (
                  <text x={p.x + pinR * 0.8} y={p.y - pinR * 0.6} fontSize={pinR} textAnchor="middle">
                    ✅
                  </text>
                )}
                {!open && (
                  <text x={p.x} y={p.y + pinR * 0.35} fontSize={pinR} textAnchor="middle">
                    🔒
                  </text>
                )}
                <text x={p.x} y={p.y + pinR * 1.9} textAnchor="middle" fontSize={pinR * 0.7} className="pin-name">
                  {c.name.pt}
                </text>
              </g>
            )
          })}

          <g
            className="plane-marker"
            style={{
              transform: `translate(${target.x}px, ${target.y - lift}px)`,
              transition: flyingTo ? `transform ${FLY_MS}ms ease-in-out` : 'none',
            }}
          >
            <foreignObject
              x={-planeSize / 2}
              y={-planeSize / 2}
              width={planeSize}
              height={planeSize}
              style={{ overflow: 'visible', pointerEvents: 'none' }}
            >
              <div style={{ width: '100%', height: '100%' }}>
                <Plane size={planeSize} angle={angle} />
              </div>
            </foreignObject>
          </g>
        </svg>
      </div>
    </main>
  )
}
