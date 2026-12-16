/** Aviãozinho desenhado em SVG (aponta para a direita; gire com `angle`). */
export function Plane({ size = 64, angle = 0 }: { size?: number; angle?: number }) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      style={{ transform: `rotate(${angle}deg)` }}
      aria-hidden="true"
    >
      <g stroke="#1e3a8a" strokeWidth="3" strokeLinejoin="round">
        <path d="M45 50 L20 12 L32 12 L62 46 Z" fill="#60a5fa" />
        <path d="M45 50 L20 88 L32 88 L62 54 Z" fill="#60a5fa" />
        <path d="M8 40 L14 40 L24 50 L14 60 L8 60 L12 50 Z" fill="#f87171" />
        <path d="M12 44 Q12 50 12 56 L80 58 Q96 56 96 50 Q96 44 80 42 Z" fill="#ffffff" />
        <circle cx="82" cy="50" r="3.5" fill="#1e3a8a" stroke="none" />
        <circle cx="70" cy="49" r="2.5" fill="#93c5fd" stroke="none" />
        <circle cx="60" cy="49" r="2.5" fill="#93c5fd" stroke="none" />
      </g>
    </svg>
  )
}
