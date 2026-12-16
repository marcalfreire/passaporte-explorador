import { FRASES } from '../audio/frases'
import { useEffect, useState } from 'react'
import { ParentGate } from '../components/ParentGate'
import { TopBar } from '../components/TopBar'
import { useGame, type Screen } from '../game/GameContext'
import {
  en,
  getVoiceSettings,
  listVoices,
  onVoicesChanged,
  pt,
  setVoiceSettings,
  speak,
  type Lang,
} from '../lib/speech'

const SPEEDS = [
  { label: '🐢 Devagar', value: 0.85 },
  { label: '🙂 Normal', value: 1 },
  { label: '🐇 Rápido', value: 1.15 },
]

const NARRATION = [
  { label: '🎙️ Voz gravada', value: 1 },
  { label: '📱 Voz do aparelho', value: 0 },
]

const PITCHES = [
  { label: 'Calma', value: 1 },
  { label: 'Animada', value: 1.2 },
  { label: 'Muito animada', value: 1.4 },
]

export function ParentsArea({ back }: { back?: Screen }) {
  const { go, players, removePlayer } = useGame()
  const [unlocked, setUnlocked] = useState(false)
  const leave = () => go(back ?? { name: 'players' })

  if (!unlocked) {
    return (
      <main className="screen">
        <ParentGate onPass={() => setUnlocked(true)} onCancel={leave} />
      </main>
    )
  }

  return (
    <main className="screen parents">
      <TopBar onBack={leave} title="Área dos Pais" />

      <section className="panel">
        <h2>🔊 Voz da narração</h2>
        <SettingButtons
          title="Narração"
          options={NARRATION}
          current={getVoiceSettings().narration === 'device' ? 0 : 1}
          onPick={(v) => {
            setVoiceSettings({ narration: v ? 'recorded' : 'device' })
            speak(pt(FRASES.testeVozPt))
          }}
        />
        <p className="field-help">
          A voz gravada (Francisca e Ana) funciona igual em qualquer aparelho. As opções abaixo valem para a voz do
          aparelho, que é usada quando falta alguma gravação. A velocidade vale para as duas.
        </p>
        <VoicePicker lang="pt-BR" label="Voz em português" sample={FRASES.testeVozPt} />
        <VoicePicker lang="en-US" label="Voz em inglês" sample={FRASES.testeVozEn} />
        <SettingButtons
          title="Velocidade"
          options={SPEEDS}
          current={getVoiceSettings().rate}
          onPick={(rate) => {
            setVoiceSettings({ rate })
            speak(pt(FRASES.testeVelocidade))
          }}
        />
        <SettingButtons
          title="Jeito de falar"
          options={PITCHES}
          current={getVoiceSettings().pitch}
          onPick={(pitch) => {
            setVoiceSettings({ pitch })
            speak(pt(FRASES.testeAnimacao))
          }}
        />
        <details className="tips">
          <summary>Como deixar a voz mais natural no Android</summary>
          <ol>
            <li>
              Abra <b>Configurações → Acessibilidade → Saída de conversão de texto em voz</b> (em alguns aparelhos fica
              em <b>Gerenciamento geral → Idioma</b>).
            </li>
            <li>
              Em <b>Mecanismo preferencial</b>, escolha <b>Serviços de fala do Google</b>.
            </li>
            <li>
              Toque na engrenagem ⚙️ → <b>Instalar dados de voz</b> → <b>Português (Brasil)</b>. Baixe e escolha a voz
              que mais gostar (ouça as opções). Faça o mesmo para <b>English (United States)</b>.
            </li>
            <li>
              Se o app <b>Serviços de fala do Google</b> estiver desatualizado, atualize na Play Store: as versões novas
              trazem vozes bem mais naturais.
            </li>
            <li>Feche o Chrome por completo, abra o jogo de novo e teste aqui.</li>
          </ol>
        </details>
      </section>

      <section className="panel">
        <h2>👥 Jogadores</h2>
        {players.length === 0 && <p>Nenhum jogador ainda.</p>}
        <ul className="player-list">
          {players.map((p) => (
            <li key={p.id}>
              <span>
                {p.avatar} {p.name}
              </span>
              <button
                type="button"
                className="danger-btn"
                onClick={() => {
                  if (window.confirm(`Apagar ${p.name} e todo o progresso? Não dá para desfazer.`)) removePlayer(p.id)
                }}
              >
                Apagar
              </button>
            </li>
          ))}
        </ul>
        <p className="muted">Estatísticas por matéria chegam na próxima entrega.</p>
      </section>
    </main>
  )
}

function VoicePicker({ lang, label, sample }: { lang: Lang; label: string; sample: string }) {
  const [voices, setVoices] = useState(() => listVoices(lang))
  const key = lang === 'pt-BR' ? 'ptVoice' : 'enVoice'
  const [value, setValue] = useState(getVoiceSettings()[key])

  useEffect(() => onVoicesChanged(() => setVoices(listVoices(lang))), [lang])

  return (
    <div className="voice-row">
      <label className="field-label" htmlFor={`voice-${lang}`}>
        {label}
      </label>
      <div className="voice-controls">
        <select
          id={`voice-${lang}`}
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            setVoiceSettings({ [key]: e.target.value })
            speak(lang === 'pt-BR' ? pt(sample) : en(sample))
          }}
        >
          <option value="">Automática (a mais natural: {voices[0]?.name ?? 'nenhuma encontrada'})</option>
          {voices.map((v) => (
            <option key={v.voiceURI} value={v.voiceURI}>
              {v.name}
              {v.localService ? '' : ' (online)'}
            </option>
          ))}
        </select>
        <button type="button" className="test-btn" onClick={() => speak(lang === 'pt-BR' ? pt(sample) : en(sample))}>
          ▶️ Testar
        </button>
      </div>
      {voices.length === 0 && <p className="muted">Nenhuma voz neste idioma. Veja as dicas abaixo para instalar.</p>}
    </div>
  )
}

function SettingButtons({
  title,
  options,
  current,
  onPick,
}: {
  title: string
  options: { label: string; value: number }[]
  current: number
  onPick: (v: number) => void
}) {
  const [value, setValue] = useState(current)
  return (
    <div className="voice-row">
      <span className="field-label">{title}</span>
      <div className="choice-row">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            className={`choice-btn small ${Math.abs(value - o.value) < 0.01 ? 'selected' : ''}`}
            onClick={() => {
              setValue(o.value)
              onPick(o.value)
            }}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}
