import { useEffect, useState } from 'react'
import { SpeakButton } from '../components/SpeakButton'
import { TopBar } from '../components/TopBar'
import { useGame } from '../game/GameContext'
import type { Level } from '../game/levels'
import { AVATARS } from '../game/players'
import { pt, speak } from '../lib/speech'

const LEVELS: { level: Level; icon: string; label: string; say: string }[] = [
  { level: 1, icon: '🌱', label: 'Começando', say: 'Começando: contas até 20 e as primeiras palavras em inglês.' },
  { level: 2, icon: '🚀', label: 'Craque', say: 'Craque: contas até 50, números e animais em inglês.' },
  { level: 3, icon: '🏆', label: 'Desafio máximo', say: 'Desafio máximo: multiplicação, divisão, capitais e frases em inglês.' },
]

export function NewPlayer() {
  const { players, createPlayer, go } = useGame()
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState(AVATARS[0])
  const [gender, setGender] = useState<'o' | 'a'>('o')
  const [level, setLevel] = useState<Level>(2)

  const intro = pt('Vamos criar o seu passaporte! Escreva o seu nome e escolha um bichinho.')
  useEffect(() => {
    speak(intro)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const valid = name.trim().length >= 2

  return (
    <main className="screen new-player">
      <TopBar
        onBack={players.length ? () => go({ name: 'players' }) : undefined}
        title="Novo passaporte"
        right={<SpeakButton say={intro} size="small" />}
      />

      <label className="field">
        <span className="field-label">Qual é o seu nome?</span>
        <input
          className="name-input"
          value={name}
          maxLength={16}
          autoComplete="off"
          placeholder="Nome"
          onChange={(e) => setName(e.target.value)}
        />
      </label>

      <div className="field">
        <span className="field-label">Escolha o seu bichinho</span>
        <div className="avatar-grid">
          {AVATARS.map((a) => (
            <button
              key={a}
              type="button"
              className={`avatar-btn ${a === avatar ? 'selected' : ''}`}
              onClick={() => setAvatar(a)}
              aria-label={`Bichinho ${a}`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <span className="field-label">Você é</span>
        <div className="choice-row">
          {(
            [
              ['o', '🧒', 'Explorador'],
              ['a', '👧', 'Exploradora'],
            ] as const
          ).map(([gid, icon, label]) => (
            <button
              key={gid}
              type="button"
              className={`choice-btn ${gender === gid ? 'selected' : ''}`}
              onClick={() => {
                setGender(gid)
                speak(pt(label))
              }}
            >
              {icon} {label}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <span className="field-label">Nível para começar (depois ele se ajusta sozinho)</span>
        <div className="choice-row">
          {LEVELS.map((l) => (
            <button
              key={l.level}
              type="button"
              className={`choice-btn ${level === l.level ? 'selected' : ''}`}
              onClick={() => {
                setLevel(l.level)
                speak(pt(l.say))
              }}
            >
              {l.icon} {l.label}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        className="big-btn play-btn"
        disabled={!valid}
        onClick={() => {
          speak(pt(`Passaporte criado! Boa viagem, ${name.trim()}!`))
          createPlayer(name, avatar, level, gender)
        }}
      >
        Criar passaporte! 🛂
      </button>
    </main>
  )
}
