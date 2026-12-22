// Soft wheel scrolling on desktop. Touch screens keep their own scrolling, and people who ask for less motion get none of this.
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

let lenis = null
const glide = (n) => (n < 0.5 ? 4 * n ** 3 : 1 - (-2 * n + 2) ** 3 / 2)

export function startScroll() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}
  lenis = new Lenis({ autoRaf: true, lerp: 0.105, anchors: { duration: 1.5, easing: glide } })
  return () => { lenis?.destroy(); lenis = null }
}

export function glideTo(y) {
  const way = Math.abs(y - window.scrollY) / window.innerHeight
  if (lenis) lenis.scrollTo(y, { duration: Math.min(0.9 + way * 0.75, 2.8), easing: glide, force: true })
  else window.scrollTo(0, y)
}
