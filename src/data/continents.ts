import type { Bilingual, Continent } from './types'

/**
 * Mapa-múndi bem simplificado, desenhado à mão em coordenadas [longitude, latitude].
 * Não é um mapa preciso: é um mapa "de livro infantil", com contornos reconhecíveis.
 */
type LonLat = [number, number]

export interface ContinentInfo {
  id: Continent
  name: Bilingual
  color: string
  /** Nome da cor do continente no mapa, usado nas dicas. */
  colorName: string
  /** Um ou mais polígonos (ilhas incluídas). */
  shapes: LonLat[][]
  /** Área exibida quando o continente é aberto: [lonMin, latMax, lonMax, latMin]. */
  view: [number, number, number, number]
  /** Onde o nome aparece no mapa-múndi. */
  label: LonLat
}

// Projeção equiretangular recortada.
export const MAP = { lonMin: -170, lonMax: 180, latMax: 80, latMin: -58, scale: 3 }
export const MAP_WIDTH = (MAP.lonMax - MAP.lonMin) * MAP.scale
export const MAP_HEIGHT = (MAP.latMax - MAP.latMin) * MAP.scale

export function project(lon: number, lat: number): { x: number; y: number } {
  return { x: (lon - MAP.lonMin) * MAP.scale, y: (MAP.latMax - lat) * MAP.scale }
}

export function shapeToPath(points: LonLat[]): string {
  return (
    points
      .map(([lon, lat], i) => {
        const { x, y } = project(lon, lat)
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
      })
      .join(' ') + ' Z'
  )
}

export function viewBoxOf(view: ContinentInfo['view']): string {
  const a = project(view[0], view[1])
  const b = project(view[2], view[3])
  return `${a.x} ${a.y} ${b.x - a.x} ${b.y - a.y}`
}

export const CONTINENTS: ContinentInfo[] = [
  {
    id: 'americas-norte',
    name: { pt: 'América do Norte', en: 'North America' },
    color: '#f4a261',
    colorName: 'laranja',
    label: [-103, 48],
    view: [-140, 75, -50, 5],
    shapes: [
      [
        [-165, 68], [-140, 70], [-110, 73], [-85, 70], [-80, 63], [-65, 60], [-55, 52],
        [-60, 46], [-70, 42], [-76, 36], [-81, 31], [-80, 25], [-83, 29], [-90, 30],
        [-97, 27], [-97, 21], [-90, 21], [-87, 16], [-83, 10], [-79, 8], [-85, 12],
        [-92, 15], [-105, 20], [-110, 24], [-115, 30], [-118, 34], [-124, 40], [-125, 48],
        [-133, 55], [-145, 60], [-155, 58], [-165, 60],
      ],
      [[-55, 80], [-30, 81], [-20, 75], [-25, 68], [-42, 60], [-52, 65], [-58, 75]],
      [[-85, 22], [-78, 22], [-74, 20], [-78, 20], [-84, 21]],
    ],
  },
  {
    id: 'americas-sul',
    name: { pt: 'América do Sul', en: 'South America' },
    color: '#2a9d8f',
    colorName: 'verde',
    label: [-60, -15],
    view: [-90, 15, -28, -57],
    shapes: [
      [
        [-80, 9], [-72, 12], [-62, 11], [-52, 5], [-35, -5], [-35, -10], [-40, -22],
        [-48, -28], [-58, -38], [-65, -42], [-68, -52], [-72, -50], [-74, -40], [-71, -30],
        [-70, -18], [-76, -14], [-81, -5], [-80, 1], [-77, 7],
      ],
    ],
  },
  {
    id: 'europa',
    name: { pt: 'Europa', en: 'Europe' },
    color: '#8e7dbe',
    colorName: 'roxo',
    label: [18, 54],
    view: [-14, 62, 32, 33],
    shapes: [
      [
        [-10, 36], [-9, 43], [-2, 44], [-5, 48], [2, 51], [8, 54], [10, 58], [5, 60],
        [5, 62], [15, 69], [25, 71], [30, 70], [40, 67], [45, 60], [50, 50], [40, 46],
        [30, 45], [28, 41], [26, 38], [23, 36], [20, 40], [18, 40], [16, 38], [12, 44],
        [8, 44], [3, 43], [-2, 37],
      ],
      [[-5, 50], [1, 51], [2, 53], [-2, 56], [-2, 58], [-5, 58], [-6, 55], [-3, 54], [-5, 52]],
      [[-10, 52], [-6, 52], [-6, 55], [-8, 55], [-10, 54]],
      [[-22, 64], [-14, 65], [-15, 66.5], [-22, 66.5]],
    ],
  },
  {
    id: 'africa',
    name: { pt: 'África', en: 'Africa' },
    color: '#e9c46a',
    colorName: 'amarelo',
    label: [20, 5],
    view: [-22, 39, 56, -37],
    shapes: [
      [
        [-17, 21], [-10, 30], [-6, 35], [10, 37], [20, 32], [32, 31], [34, 28], [43, 12],
        [51, 12], [42, -2], [40, -10], [40, -16], [35, -24], [32, -29], [25, -34],
        [18, -35], [15, -27], [12, -17], [13, -10], [9, -1], [9, 4], [4, 6], [-8, 4],
        [-13, 8], [-17, 14],
      ],
      [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17]],
    ],
  },
  {
    id: 'asia',
    name: { pt: 'Ásia', en: 'Asia' },
    color: '#e76f51',
    colorName: 'vermelho',
    label: [95, 50],
    view: [24, 58, 150, 0],
    shapes: [
      [
        [40, 67], [60, 70], [80, 73], [100, 77], [120, 73], [140, 72], [160, 70], [180, 68],
        [180, 65], [170, 60], [160, 58], [156, 51], [142, 54], [135, 44], [128, 39],
        [126, 35], [122, 40], [118, 38], [122, 30], [120, 25], [110, 20], [108, 15],
        [109, 11], [104, 9], [100, 13], [100, 7], [104, 1], [98, 8], [98, 16], [94, 17],
        [90, 22], [86, 20], [80, 15], [77, 8], [73, 17], [70, 22], [66, 25], [57, 25],
        [56, 27], [52, 27], [48, 30], [56, 24], [59, 22], [52, 16], [44, 13], [39, 21],
        [35, 28], [34, 32], [36, 36], [30, 37], [26, 39], [27, 41], [30, 45], [40, 46],
        [50, 50], [45, 60],
      ],
      [
        [130, 31], [132, 34], [136, 34], [140, 35], [141, 38], [142, 42], [145, 44],
        [141, 45], [140, 41], [137, 37], [133, 35], [130, 33],
      ],
      [[109, 1], [117, 7], [119, 1], [116, -4], [110, -3]],
      [[95, 5], [98, 4], [106, -6], [102, -4]],
      [[80, 9], [82, 7], [81, 6], [80, 7]],
    ],
  },
  {
    id: 'oceania',
    name: { pt: 'Oceania', en: 'Oceania' },
    color: '#4ea8de',
    colorName: 'azul',
    label: [134, -27],
    view: [108, -5, 180, -50],
    shapes: [
      [
        [114, -22], [114, -34], [118, -35], [123, -34], [131, -31], [135, -35], [138, -35],
        [141, -38], [147, -39], [150, -37], [153, -28], [153, -25], [146, -19], [143, -11],
        [141, -13], [136, -12], [136, -15], [131, -12], [126, -14], [122, -18],
      ],
      [[173, -35], [176, -37], [178, -38], [175, -41], [174, -39]],
      [[174, -41], [172, -41], [167, -46], [169, -47], [173, -43]],
      [[141, -3], [150, -6], [147, -10], [141, -9]],
    ],
  },
]

export const CONTINENT_BY_ID: Record<Continent, ContinentInfo> = Object.fromEntries(
  CONTINENTS.map((c) => [c.id, c]),
) as Record<Continent, ContinentInfo>
