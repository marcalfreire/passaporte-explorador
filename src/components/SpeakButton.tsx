import { speak, type Utterance } from '../lib/speech'

interface Props {
  say: Utterance | Utterance[]
  size?: 'big' | 'small'
  label?: string
}

/** Botão 🔊 que repete a narração. */
export function SpeakButton({ say, size = 'big', label = 'Ouvir de novo' }: Props) {
  return (
    <button
      type="button"
      className={`speak-btn speak-${size}`}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation()
        speak(say)
      }}
    >
      🔊
    </button>
  )
}
