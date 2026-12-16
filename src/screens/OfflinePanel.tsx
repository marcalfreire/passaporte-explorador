import { useCallback, useEffect, useState } from 'react'
import { allFalas, loadFalas } from '../lib/falas'

/** Quantos MP3 já estão guardados no aparelho (cache do service worker). */
async function countCachedAudio(): Promise<number | null> {
  if (typeof caches === 'undefined') return null
  try {
    let n = 0
    for (const name of await caches.keys()) {
      if (!name.startsWith('workbox-precache')) continue
      const keys = await (await caches.open(name)).keys()
      n += keys.filter((r) => r.url.includes('/audio/') && r.url.includes('.mp3')).length
    }
    return n
  } catch {
    return null
  }
}

/**
 * O service worker guarda o jogo inteiro (vozes incluídas) na primeira abertura com internet.
 * Aqui os pais só conferem se já terminou.
 */
export function OfflinePanel() {
  const [total, setTotal] = useState(0)
  const [cached, setCached] = useState<number | null>(null)
  const hasWorker = typeof navigator !== 'undefined' && !!navigator.serviceWorker?.controller

  const check = useCallback(() => {
    void countCachedAudio().then(setCached)
  }, [])

  useEffect(() => {
    void loadFalas().then(() => setTotal(allFalas().length))
    check()
    // Enquanto baixa, atualiza a contagem sozinho.
    const t = setInterval(check, 4000)
    return () => clearInterval(t)
  }, [check])

  const complete = cached !== null && total > 0 && cached >= total

  return (
    <section className="panel">
      <h2>📶 Jogar sem internet</h2>
      <p>
        Na primeira vez que o jogo abre com internet, ele se guarda inteiro no tablet, vozes incluídas (uns 95 MB;
        use o Wi-Fi e deixe o jogo aberto alguns minutos). Depois disso funciona 100% offline.
      </p>
      {!hasWorker ? (
        <p className="muted">
          Ainda não está guardado. Abra o jogo pelo link publicado; se acabou de abrir, feche e abra de novo.
        </p>
      ) : complete ? (
        <p className="offline-ok">✅ Pronto para jogar sem internet.</p>
      ) : (
        <>
          <p className="field-help">Guardando as vozes no aparelho…</p>
          {cached !== null && total > 0 && (
            <span className="meter meter-wide">
              <span className="meter-fill" style={{ width: `${(Math.min(cached, total) / total) * 100}%` }} />
              <span className="meter-text">
                {Math.min(cached, total)} / {total}
              </span>
            </span>
          )}
        </>
      )}
    </section>
  )
}
