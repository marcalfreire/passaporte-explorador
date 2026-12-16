import { useEffect, useState } from 'react'
import { FRASES } from '../audio/frases'
import { allFalas, audioUrl, loadFalas } from '../lib/falas'
import { pt, speak } from '../lib/speech'

/** Mesmo nome do cache configurado em vite.config.ts (runtimeCaching). */
const AUDIO_CACHE = 'audio'
const PARALLEL = 6

async function countCached(): Promise<number | null> {
  if (typeof caches === 'undefined') return null
  try {
    const cache = await caches.open(AUDIO_CACHE)
    return (await cache.keys()).length
  } catch {
    return null
  }
}

/**
 * O jogo e as bandeiras já ficam guardados no aparelho na primeira visita.
 * As vozes são muitas (uns 95 MB), então os pais baixam quando quiserem.
 */
export function OfflinePanel() {
  const [total, setTotal] = useState(0)
  const [cached, setCached] = useState<number | null>(null)
  const [progress, setProgress] = useState<number | null>(null)
  const hasWorker = typeof navigator !== 'undefined' && !!navigator.serviceWorker?.controller

  useEffect(() => {
    void loadFalas().then(() => setTotal(allFalas().length))
    void countCached().then(setCached)
  }, [])

  const download = async () => {
    await loadFalas()
    const urls = allFalas().map(audioUrl)
    setTotal(urls.length)
    let done = 0
    setProgress(0)
    let next = 0
    // Baixa algumas por vez; o service worker guarda cada uma no cache.
    const worker = async () => {
      while (next < urls.length) {
        const url = urls[next++]
        try {
          await fetch(url)
        } catch {
          // Sem internet no meio: as que faltarem baixam na próxima vez.
        }
        done++
        if (done % 25 === 0 || done === urls.length) setProgress(done)
      }
    }
    await Promise.all(Array.from({ length: PARALLEL }, worker))
    // Segunda passada só para as que falharam (rede instável).
    if (typeof caches !== 'undefined') {
      const cache = await caches.open(AUDIO_CACHE)
      for (const url of urls) {
        if (!(await cache.match(url))) await fetch(url).catch(() => {})
      }
    }
    setCached(await countCached())
    setProgress(null)
    speak(pt(FRASES.vozesBaixadas))
  }

  const complete = cached !== null && total > 0 && cached >= total

  return (
    <section className="panel">
      <h2>📶 Jogar sem internet</h2>
      <p>
        O jogo e as bandeiras ficam guardados no tablet depois da primeira visita. Para as vozes gravadas também
        funcionarem sem internet, baixe todas de uma vez (uns 95 MB; use o Wi-Fi).
      </p>
      {!hasWorker && (
        <p className="muted">
          Disponível no jogo publicado. Se acabou de abrir o jogo pela primeira vez, feche e abra de novo.
        </p>
      )}
      {cached !== null && total > 0 && (
        <p className="field-help">
          Vozes no aparelho: {Math.min(cached, total)} de {total}
          {complete ? ' ✅' : ''}
        </p>
      )}
      {progress !== null ? (
        <div className="download-progress">
          <span className="meter meter-wide">
            <span className="meter-fill" style={{ width: `${total ? (progress / total) * 100 : 0}%` }} />
            <span className="meter-text">
              {progress} / {total}
            </span>
          </span>
        </div>
      ) : (
        <button type="button" className="test-btn" onClick={download} disabled={!hasWorker || complete}>
          {complete ? 'Vozes baixadas ✅' : '📥 Baixar vozes'}
        </button>
      )}
    </section>
  )
}
