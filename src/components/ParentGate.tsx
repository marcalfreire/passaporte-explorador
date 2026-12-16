import { useState } from 'react'

/** Trava simples para adultos: uma conta da tabuada. */
export function ParentGate({ onPass, onCancel }: { onPass: () => void; onCancel: () => void }) {
  const [[a, b]] = useState(() => [6 + Math.floor(Math.random() * 4), 6 + Math.floor(Math.random() * 4)])
  const [value, setValue] = useState('')
  const [error, setError] = useState(false)

  const press = (d: string) => {
    setError(false)
    if (d === '⌫') return setValue((v) => v.slice(0, -1))
    if (d === 'OK') {
      if (Number(value) === a * b) onPass()
      else {
        setError(true)
        setValue('')
      }
      return
    }
    setValue((v) => (v.length < 3 ? v + d : v))
  }

  return (
    <div className="gate">
      <h2>Área dos Pais</h2>
      <p className="gate-q">
        Quanto é {a} × {b}?
      </p>
      <div className={`gate-display ${error ? 'shake' : ''}`}>{value || ' '}</div>
      <div className="keypad">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'OK'].map((d) => (
          <button key={d} type="button" className="key" onClick={() => press(d)}>
            {d}
          </button>
        ))}
      </div>
      <button type="button" className="link-btn" onClick={onCancel}>
        Voltar
      </button>
    </div>
  )
}
