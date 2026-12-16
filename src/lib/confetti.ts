import confetti from 'canvas-confetti'

export function celebrate(big = false) {
  const base = { disableForReducedMotion: true, zIndex: 1000 }
  confetti({ ...base, particleCount: big ? 160 : 90, spread: big ? 100 : 70, origin: { y: 0.65 } })
  if (big) {
    setTimeout(() => confetti({ ...base, particleCount: 80, angle: 60, spread: 60, origin: { x: 0 } }), 250)
    setTimeout(() => confetti({ ...base, particleCount: 80, angle: 120, spread: 60, origin: { x: 1 } }), 400)
  }
}
