import { useEffect, useRef } from 'react'
import { GOAL, STEPS } from '../content/races'
import { air, inkAt } from '../air/air'
import { glideTo } from '../scroll'
import running from '../photos/danyil-running.webp'

const ALL = [...STEPS, GOAL]
const LAST = ALL.length - 1 // the goal

// How far to scroll from one step to the next, in screen heights. The way to the goal is the long one,
// and the goal stays for a moment before the page moves on.
const WAY = ALL.map((_, i) => (i === LAST ? 0.55 : i === LAST - 1 ? 1.75 : 0.8))
const START = WAY.map((_, i) => WAY.slice(0, i).reduce((a, b) => a + b, 0))
const TOTAL = START[LAST] + WAY[LAST]
// Blue until the last race has left the screen, then the page turns yellow.
const TURN = (START[LAST - 1] + 1) * 100
const AIR = `blue 0, blue ${TURN + 2}vh, white ${TURN + 34}vh, white ${TURN + 39}vh, yellow ${TURN + 72}vh, yellow 1`

// On upright screens the next photo waits this far around the wheel, turned by .7 of that.
const NEXT = 0.62

const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
const ease = (n) => (n < 0.5 ? 4 * n ** 3 : 1 - (-2 * n + 2) ** 3 / 2)
const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(' ')})`

// ---- the year is made of reels, like an odometer. It only ever runs forward. ----
const REELS = [0, 1, 2, 3].map((at) => {
  const cells = []
  const stop = []
  ALL.forEach((step) => {
    const to = Number(String(step.year)[at])
    if (!cells.length) cells.push(to)
    while (cells[cells.length - 1] !== to) cells.push((cells[cells.length - 1] + 1) % 10)
    stop.push(cells.length - 1)
  })
  return { cells, stop }
})

// ---- the line: it climbs, and the ups and downs get smaller on the way ----
const place = (p) => 0.035 + (0.93 * p) / LAST
const climb = (u) => 0.86 - 1.78 * u ** 1.12 + Math.sin(u * 34 + 0.6) * 0.27 * (1 - u) ** 1.15
const LINE = Array.from({ length: 201 }, (_, i) => `${i ? 'L' : 'M'}${i * 5} ${(50 + 42 * climb(i / 200)).toFixed(2)}`).join('')
const YEARS = [...new Set(ALL.map((s) => s.year))].map((year) => {
  const at = ALL.flatMap((s, i) => (s.year === year ? [place(i) * 100] : []))
  return { year, first: `${at[0]}%`, middle: `${at.reduce((a, b) => a + b, 0) / at.length}%` }
})

export default function Journey({ t }) {
  const section = useRef(null)
  const stage = useRef(null)
  const wheel = useRef(null)
  const reels = useRef(null)
  const steps = useRef(null)
  const heads = useRef(null)
  const line = useRef(null)
  const cta = useRef(null)
  const j = t.journey

  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let size = null

    // Everything on the pinned screen is measured once, relative to that screen. Scrolling then only moves things.
    const measure = () => {
      const home = stage.current.getBoundingClientRect()
      const box = (b) => ({ x: b.left - home.left + b.width / 2, y: b.top - home.top + b.height / 2, a: b.width / 2, b: b.height / 2 })
      const words = (el) => { const range = document.createRange(); range.selectNodeContents(el); return range.getBoundingClientRect() }
      const area = wheel.current.getBoundingClientRect()
      const lines = steps.current.getBoundingClientRect()
      size = {
        stage: home.height,
        upright: area.width > home.width * 0.6,
        photos: [...wheel.current.children].map((el) => {
          const [w, h] = [el.offsetWidth, el.offsetHeight]
          const x = el.offsetLeft + w / 2
          const turned = (w * Math.cos(NEXT * 0.7) + h * Math.sin(NEXT * 0.7)) / 2
          const R = Math.max(640, (home.width - x + turned + 12) / Math.sin(NEXT)) // so it waits just outside the screen
          return { x, y: el.offsetTop + h / 2, w, h, R }
        }),
        heads: [...heads.current.children].map((el) => box(words(el))),
        digits: box(reels.current.getBoundingClientRect()),
        line: box(line.current.getBoundingClientRect()),
        steps: [...steps.current.children].map((el) => {
          const w = Math.max(...[...el.children].map((p) => words(p).width))
          return box({ left: lines.left, top: lines.top, width: w, height: el.offsetHeight })
        }),
      }
      queue()
    }

    const draw = () => {
      frame = 0
      if (!section.current) return
      const box = section.current.getBoundingClientRect()
      const H = size.stage
      air.rough = null
      if (box.bottom < -H * 0.2 || box.top > H * 1.2) { air.shapes = []; air.quiet = []; return }
      const top = Math.max(box.top, Math.min(0, box.bottom - size.stage)) // where the pinned screen is right now

      const at = clamp(-box.top / (box.height - H), 0, 1) * TOTAL
      let from = 0
      while (from < LAST - 1 && at >= START[from + 1]) from += 1
      const share = clamp((at - START[from]) / WAY[from], 0, 1)
      const rest = from === LAST - 1 ? 0.1 : 0.19 // each step stands still for a moment
      let moved = clamp((share - rest) / (1 - 2 * rest), 0, 1)
      if (calm.matches) moved = moved < 0.5 ? 0 : 1
      const p = from + ease(moved)

      // the year
      REELS.forEach((reel, n) => {
        const pos = reel.stop[from] + (reel.stop[from + 1] - reel.stop[from]) * ease(moved)
        reels.current.children[n].firstChild.style.transform = `translate3d(0, ${(-pos * 1.1).toFixed(4)}em, 0)`
      })

      // photos sit on a big wheel. Its hub is right of the screen, on upright screens below it.
      const { upright } = size
      const shapes = []
      size.photos.forEach((photo, i) => {
        const el = wheel.current.children[i]
        const away = i - p
        const hide = Math.abs(away) > 1.15
        el.style.visibility = hide ? 'hidden' : 'visible'
        if (hide) return
        const R = upright ? photo.R : H * 1.25
        const a = away * (upright ? NEXT : 0.88)
        const x = upright ? R * Math.sin(a) : R * (1 - Math.cos(a))
        const y = upright ? R * (1 - Math.cos(a)) : R * Math.sin(a)
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${(a * (upright ? 40 : 30)).toFixed(2)}deg)`
        const cut = i === LAST
        shapes.push({ x: photo.x + x, y: photo.y + top + y, a: photo.w * (cut ? 0.4 : 0.6), b: photo.h * (cut ? 0.5 : 0.58) })
      })
      air.shapes = shapes

      // the air gets smoother the further he comes
      air.rough = { top: box.top + window.scrollY, bottom: box.bottom + window.scrollY, value: (1 - p / LAST) ** 0.8 }

      // words
      ;[...steps.current.children].forEach((step, i) => {
        const seen = clamp(1.05 - Math.abs(i - p) * 2.6, 0, 1)
        step.style.opacity = seen
        step.style.visibility = seen ? 'visible' : 'hidden'
        step.style.transform = `translate3d(0, ${((i - p) * 64).toFixed(1)}px, 0)`
      })
      const turned = clamp((p - (LAST - 1)) * 1.6 - 0.3, 0, 1)
      heads.current.children[0].style.opacity = clamp(1 - turned * 2, 0, 1)
      heads.current.children[1].style.opacity = clamp(turned * 2 - 1, 0, 1)
      cta.current.style.opacity = clamp((p - LAST) * 5 + 1, 0, 1)
      cta.current.style.visibility = p > LAST - 0.2 ? 'visible' : 'hidden'

      // white on blue, black on yellow, each part as the colour reaches it
      air.quiet = [[heads, size.heads[turned > 0.5 ? 1 : 0]], [reels, size.digits], [steps, size.steps[Math.round(p)]], [line, size.line]].map(([ref, b]) => {
        const ink = inkAt(b.y + top + window.scrollY)
        ref.current.style.color = mix([255, 255, 255], [0, 0, 0], ink)
        if (ref === line) {
          const u = place(p)
          ref.current.style.setProperty('--now', `${(u * 100).toFixed(3)}%`)
          ref.current.style.setProperty('--rise', climb(u).toFixed(4))
          ref.current.style.setProperty('--run', mix([255, 208, 0], [11, 80, 207], ink))
        }
        return { ...b, y: b.y + top }
      })
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(draw) }

    measure()
    document.fonts?.ready.then(() => stage.current && measure())
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      cancelAnimationFrame(frame)
      air.shapes = []; air.quiet = []; air.rough = null
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', measure)
    }
  }, [])

  const goTo = (i) => {
    const box = section.current.getBoundingClientRect()
    glideTo(window.scrollY + box.top + (START[i] / TOTAL) * (box.height - stage.current.offsetHeight))
  }

  return (
    <section
      className="journey"
      id="path"
      ref={section}
      data-stops={START.map((s) => (s / TOTAL).toFixed(5)).join(',')}
      data-air={AIR}
      data-wind=".9"
      style={{ '--way': TOTAL }}
      aria-label={j.heading}
    >
      <div className="journey-stage" ref={stage}>
        <div className="journey-heads" ref={heads}>
          <h2>{j.heading}</h2>
          <p className="like-h2">{j.goalHeading}</p>
        </div>

        <div className="journey-wheel" ref={wheel} aria-hidden="true">
          {STEPS.map((step) => <img key={step.id} className="soft" src={step.img} alt="" decoding="async" fetchPriority="low" />)}
          <img className="journey-runner" src={running} width="417" height="1021" alt="" decoding="async" fetchPriority="low" />
        </div>

        <div className="journey-digits" ref={reels} aria-hidden="true">
          {REELS.map((reel, n) => (
            <span key={n} className="reel"><span className="reel-strip">{reel.cells.map((c, i) => <span key={i}>{c}</span>)}</span></span>
          ))}
        </div>

        <div className="journey-steps" ref={steps} aria-hidden="true">
          {ALL.map((step, i) => {
            const copy = j.steps[step.id]
            return (
              <div key={step.id} className={i === LAST ? 'is-goal' : undefined}>
                <p className="journey-name">{copy.title}</p>
                <p className="journey-note"><strong>{copy.when}.</strong> {copy.note}</p>
              </div>
            )
          })}
        </div>

        <a className="button button-black journey-cta" href="#partner" ref={cta}>{j.cta}</a>

        <div className="line" ref={line} role="group" aria-label={j.axis}>
          <svg className="line-all" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d={LINE} /></svg>
          <svg className="line-run" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d={LINE} /></svg>
          <span className="line-goal" aria-hidden="true">{j.goal}</span>
          {ALL.map((step, i) => (
            <button
              key={step.id}
              type="button"
              className="line-dot"
              style={{ left: `${place(i) * 100}%`, '--rise': climb(place(i)) }}
              onClick={() => goTo(i)}
              aria-label={`${step.year}, ${j.steps[step.id].title}`}
            />
          ))}
          <span className="line-now" />
          {YEARS.map((y) => <span key={y.year} className="line-year" style={{ '--first': y.first, '--middle': y.middle }}>{y.year}</span>)}
        </div>

        <ol className="visually-hidden">
          {ALL.map((step) => <li key={step.id}>{`${j.steps[step.id].title}. ${j.steps[step.id].when}. ${j.steps[step.id].note}`}</li>)}
        </ol>
      </div>
    </section>
  )
}
