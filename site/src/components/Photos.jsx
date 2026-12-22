import { useEffect, useRef } from 'react'
import linz from '../photos/linz.webp'
import pool from '../photos/pool.webp'
import climb from '../photos/climb.webp'
import river from '../photos/frankfurt-river.webp'
import treadmill from '../photos/treadmill.webp'
import bike from '../photos/almere-bike.webp'

const PHOTOS = [
  { id: 'linz', src: linz, ratio: 1.5 },
  { id: 'pool', src: pool, ratio: 0.8 },
  { id: 'climb', src: climb, ratio: 0.8 },
  { id: 'river', src: river, ratio: 1.25 },
  { id: 'treadmill', src: treadmill, ratio: 0.8 },
  { id: 'bike', src: bike, ratio: 0.8 },
]

// The photos ride a wave. With a mouse, scrolling carries them past. On touch screens you swipe them.
export default function Photos({ t }) {
  const section = useRef(null)
  const strip = useRef(null)
  const waves = useRef(null)

  useEffect(() => {
    const swipe = window.matchMedia('(max-aspect-ratio: 1/1), (max-width: 860px) and (min-height: 500px)') // the same as in styles.css
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let travel = 0

    const measure = () => {
      travel = swipe.matches ? 0 : Math.max(0, strip.current.scrollWidth - window.innerWidth)
      section.current.style.height = swipe.matches ? '' : `${window.innerHeight + travel}px`
      queue()
    }
    const draw = () => {
      frame = 0
      const el = section.current
      if (!el) return
      const box = el.getBoundingClientRect()
      const W = window.innerWidth, H = window.innerHeight
      if (box.bottom < -80 || box.top > H + 80) return
      const share = travel ? Math.min(1, Math.max(0, -box.top / travel)) : strip.current.scrollLeft / Math.max(1, strip.current.scrollWidth - W)
      const height = calm.matches ? 0 : Math.min(travel ? H * 0.055 : W * 0.1, 46)
      const long = Math.max(W * 0.92, 620)
      const phase = share * 2.4 + 0.4
      const y = (x) => height * Math.sin((x / long) * Math.PI * 2 + phase)
      const x0 = travel ? -share * travel : 0
      ;[...strip.current.children].forEach((photo) => {
        const x = photo.offsetLeft + photo.offsetWidth / 2 + (travel ? x0 : -strip.current.scrollLeft)
        const slope = (y(x + 40) - y(x - 40)) / 80
        photo.style.transform = `translate3d(${x0.toFixed(1)}px, ${y(x).toFixed(1)}px, 0) rotate(${(Math.atan(slope) * (travel ? 24 : 13)).toFixed(2)}deg)`
      })
      const cy = waves.current.clientHeight / 2
      const path = (dy, k) => Array.from({ length: 49 }, (_, i) => { const x = (i / 48) * (W + 40) - 20; return `${i ? 'L' : 'M'}${x.toFixed(1)} ${(cy + dy + y(x) * k).toFixed(1)}` }).join('')
      ;[...waves.current.children].forEach((line, i) => line.setAttribute('d', path((i - 1) * 26, 1.25 - Math.abs(i - 1) * 0.12)))
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(draw) }

    measure()
    const row = strip.current
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', measure)
    row.addEventListener('scroll', queue, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', measure)
      row.removeEventListener('scroll', queue)
    }
  }, [])

  return (
    <section className="photos" ref={section} aria-label={t.photos.label} data-stops="0,.5,1">
      <div className="photos-stage">
        <svg className="photos-waves" ref={waves} aria-hidden="true"><path /><path /><path /></svg>
        <div className="photos-strip" ref={strip} data-lenis-prevent-touch>
          {PHOTOS.map((p) => (
            <figure key={p.id} className={p.ratio > 1 ? 'is-wide' : undefined} style={{ '--ratio': p.ratio }}>
              <img className="soft" src={p.src} alt={t.photos[p.id]} loading="lazy" />
              <figcaption>{t.photos[p.id]}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
