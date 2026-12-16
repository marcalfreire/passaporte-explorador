import { useEffect, useRef, useState } from 'react'
import { onCaption, type Utterance } from '../lib/speech'

/**
 * Legenda: enquanto o jogo fala em inglês, a frase aparece escrita embaixo da tela
 * (às vezes a criança não entende o áudio, mas consegue ler). Um português no meio
 * ("Muito bem!") tira a legenda.
 */
export function Caption() {
  const [u, setU] = useState<Utterance | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(
    () =>
      onCaption((next) => {
        clearTimeout(timer.current)
        // Quando a fala termina, a legenda fica mais um pouco para dar tempo de ler.
        if (next) setU(next)
        else timer.current = setTimeout(() => setU(null), 2500)
      }),
    [],
  )
  if (!u || u.lang !== 'en-US') return null
  return (
    <div className="caption" role="status" aria-live="polite">
      <p className="caption-en" lang="en">
        {u.text}
      </p>
      {u.tr && <p className="caption-pt">{u.tr}</p>}
    </div>
  )
}
