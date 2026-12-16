import { CONTINENT_BY_ID, shapeToPath, viewBoxOf } from '../data/continents'
import type { Continent } from '../data/types'

/** Silhueta de um continente, recortada na área dele. */
export function ContinentShape({ id, size = 90 }: { id: Continent; size?: number }) {
  const c = CONTINENT_BY_ID[id]
  return (
    <svg viewBox={viewBoxOf(c.view)} width={size} height={size} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {c.shapes.map((s, i) => (
        <path key={i} d={shapeToPath(s)} fill={c.color} stroke="#ffffff" strokeWidth={1.5} />
      ))}
    </svg>
  )
}
