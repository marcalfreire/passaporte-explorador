import { useState } from 'react'
import { FRASES } from '../audio/frases'
import { Plane } from '../components/Plane'
import { SpeakButton } from '../components/SpeakButton'
import { GAME_TITLE } from '../config'
import { loadFalas, unlockAudio } from '../lib/falas'
import { pt, warmUpSpeech } from '../lib/speech'

/**
 * Primeira tela. Tablets e celulares só deixam tocar som depois de um toque,
 * então o botão "Começar" libera o áudio e carrega a lista de falas gravadas.
 */
export function Start({ onStart }: { onStart: () => void }) {
  const [loading, setLoading] = useState(false)

  const start = async () => {
    if (loading) return
    setLoading(true)
    unlockAudio()
    warmUpSpeech()
    // Espera a lista de falas (no máximo 4 s) para a próxima tela já falar com a voz gravada.
    await Promise.race([loadFalas(), new Promise((r) => setTimeout(r, 4000))])
    onStart()
  }

  return (
    <main className="screen start-screen">
      <div className="start-plane">
        <Plane />
      </div>
      <h1 className="start-title">{GAME_TITLE}</h1>
      <button type="button" className="big-btn play-btn start-btn" onClick={start} disabled={loading}>
        {loading ? '✈️ …' : '▶ Começar'}
      </button>
      <SpeakButton say={pt(FRASES.comecar)} />
    </main>
  )
}
