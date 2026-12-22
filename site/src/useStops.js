import { useEffect } from 'react'
import { glideTo } from './scroll'

// Lets someone present the page like slides: arrow keys glide from stop to stop.
// Presentation clickers send Page Up/Down, so those join in while the browser is full screen.
// data-stop is one stop at the top of a section. data-stops="0,.5,1" are several along a pinned section.
function stops() {
  const list = []
  document.querySelectorAll('[data-stop], [data-stops]').forEach((el) => {
    const top = el.getBoundingClientRect().top + window.scrollY
    if (!el.dataset.stops) { list.push(top); return }
    const travel = el.offsetHeight - el.firstElementChild.offsetHeight // the pinned screen inside it
    el.dataset.stops.split(',').forEach((share) => list.push(top + Number(share) * travel))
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
      reset = setTimeout(() => { target = null }, 1600)
      glideTo(to)
    }
    const stopPresenting = () => { document.documentElement.classList.remove('is-presenting'); target = null }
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
