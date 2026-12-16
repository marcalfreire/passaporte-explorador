import type { Challenge } from '../../challenges/types'
import { ChoiceChallengeView } from './ChoiceChallengeView'
import { MapView } from './MapView'
import { PaintView } from './PaintView'
import { PuzzleView } from './PuzzleView'
import type { ChallengeProps } from './useFeedback'

/** Mostra o desafio com a tela certa para o tipo dele. */
export function ChallengeView(props: ChallengeProps<Challenge>) {
  const { challenge } = props
  switch (challenge.kind) {
    case 'paint':
      return <PaintView {...props} challenge={challenge} />
    case 'puzzle':
      return <PuzzleView {...props} challenge={challenge} />
    case 'map':
      return <MapView {...props} challenge={challenge} />
    default:
      return <ChoiceChallengeView {...props} challenge={challenge} />
  }
}
