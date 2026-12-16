import { COUNTRY_BY_CODE } from '../data/countries'
import { FLAG_RECT, FLAG_SQUARE } from '../data/flagAssets'

interface Props {
  code: string
  square?: boolean
  /** Largura em px (ou qualquer unidade CSS). */
  width?: number | string
  silhouette?: boolean
  className?: string
}

export function Flag({ code, square, width, silhouette, className = '' }: Props) {
  const src = (square ? FLAG_SQUARE : FLAG_RECT)[code]
  const name = COUNTRY_BY_CODE[code]?.name.pt ?? code
  return (
    <img
      src={src}
      alt={silhouette ? 'Bandeira ainda não descoberta' : `Bandeira ${COUNTRY_BY_CODE[code]?.of ?? name}`}
      className={`flag ${square ? 'flag-square' : ''} ${silhouette ? 'flag-silhouette' : ''} ${className}`}
      style={width !== undefined ? { width } : undefined}
      draggable={false}
    />
  )
}
