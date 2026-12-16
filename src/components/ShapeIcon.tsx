import type { FlagShape } from '../data/types'

const FILL = '#ff7a45'

/** Desenha formas geométricas simples (sem depender de emoji). */
export function ShapeIcon({ shape, size = 72 }: { shape: FlagShape; size?: number }) {
  const common = { fill: FILL, stroke: '#7c2d12', strokeWidth: 3, strokeLinejoin: 'round' as const }
  let el
  switch (shape) {
    case 'circle':
      el = <circle cx="50" cy="50" r="38" {...common} />
      break
    case 'rhombus':
      el = <polygon points="50,8 92,50 50,92 8,50" {...common} />
      break
    case 'triangle':
      el = <polygon points="50,10 92,88 8,88" {...common} />
      break
    case 'square':
      el = <rect x="14" y="14" width="72" height="72" {...common} />
      break
    case 'cross':
      el = <polygon points="38,8 62,8 62,38 92,38 92,62 62,62 62,92 38,92 38,62 8,62 8,38 38,38" {...common} />
      break
    case 'star':
      el = <polygon points="50,6 61,38 95,38 67,58 78,92 50,72 22,92 33,58 5,38 39,38" {...common} />
      break
    case 'crescent':
      el = <path d="M62 10 A40 40 0 1 0 62 90 A32 32 0 1 1 62 10 Z" {...common} />
      break
    default:
      el = <circle cx="50" cy="50" r="38" {...common} />
  }
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      {el}
    </svg>
  )
}
