import type { ReactNode } from 'react'

interface Props {
  onBack?: () => void
  backLabel?: string
  title?: ReactNode
  right?: ReactNode
}

export function TopBar({ onBack, backLabel = 'Voltar', title, right }: Props) {
  return (
    <header className="topbar">
      <div className="topbar-side">
        {onBack && (
          <button type="button" className="round-btn" onClick={onBack} aria-label={backLabel}>
            ⬅️
          </button>
        )}
      </div>
      <h1 className="topbar-title">{title}</h1>
      <div className="topbar-side topbar-right">{right}</div>
    </header>
  )
}
