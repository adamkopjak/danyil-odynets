import { useEffect } from 'react'

// Lets someone present the page like slides: arrow keys step from stop to stop.
// Presentation clickers send Page Up/Down, so those join in while the browser is full screen.
function stops() {
  const list = []
  document.querySelectorAll('[data-stop], [data-steps]').forEach((el) => {
    const top = el.getBoundingClientRect().top + window.scrollY
    if (!el.dataset.steps) { list.push(top); return }
    const last = Number(el.dataset.steps) - 1
    const travel = el.offsetHeight - window.innerHeight
    for (let i = 0; i <= last; i += 1) list.push(top + (i / last) * travel)
  })
  const end = document.documentElement.scrollHeight - window.innerHeight
  return list.map((y) => Math.min(Math.round(y), end)).sort((a, b) => a - b)
}

export default function useStops() {
  useEffect(() => {
    let target = null
    let reset = 0
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input, textarea, select')) return
      const full = Boolean(document.fullscreenElement) || window.innerHeight >= window.screen.height - 1
      const next = e.key === 'ArrowRight' || (full && e.key === 'PageDown')
      const back = e.key === 'ArrowLeft' || (full && e.key === 'PageUp')
      if (!next && !back) return
      const from = target ?? window.scrollY
      const list = stops()
      const to = next ? list.find((y) => y > from + 8) : list.reverse().find((y) => y < from - 8)
      if (to === undefined) return
      e.preventDefault()
      document.documentElement.classList.add('is-presenting') // keeps the menu bar out of the way
      target = to
      clearTimeout(reset)
      reset = setTimeout(() => { target = null }, 900)
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      window.scrollTo({ top: to, behavior: calm ? 'auto' : 'smooth' })
    }
    const stopPresenting = () => document.documentElement.classList.remove('is-presenting')
    window.addEventListener('keydown', onKey)
    window.addEventListener('wheel', stopPresenting, { passive: true })
    window.addEventListener('touchstart', stopPresenting, { passive: true })
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('wheel', stopPresenting)
      window.removeEventListener('touchstart', stopPresenting)
      clearTimeout(reset)
    }
  }, [])
}
