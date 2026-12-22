import { useEffect, useRef } from 'react'
import { BESTS, GOALS, toSeconds } from '../content/races'
import { air, inkAt } from '../air/air'
import { glideTo } from '../scroll'
import running from '../photos/danyil-running.webp'

const STEPS = [...BESTS, ...GOALS].map((step) => ({ ...step, sec: toSeconds(step.time), text: step.shown || step.time }))
const LAST = STEPS.length - 1
const GOAL = BESTS.length // first goal

// How far to scroll from one race to the next, in screen heights. Breaking eight hours is the long one.
const WAY = STEPS.map((s, i) => (i === LAST ? 0 : i === GOAL - 1 ? 1.75 : i === GOAL ? 0.8 : 0.66))
const START = WAY.map((_, i) => WAY.slice(0, i).reduce((a, b) => a + b, 0))
const TOTAL = START[LAST]
// Blue until the last best has left the screen, then the page turns yellow.
const TURN = (START[GOAL - 1] + 1) * 100
const AIR = `blue 0, blue ${TURN + 2}vh, white ${TURN + 34}vh, white ${TURN + 39}vh, yellow ${TURN + 72}vh, yellow 1`

const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
const ease = (n) => (n < 0.5 ? 4 * n ** 3 : 1 - (-2 * n + 2) ** 3 / 2)
const mod = (n, m) => ((n % m) + m) % m
const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(' ')})`

// ---- the digits are reels, like an odometer ----
const PLACES = [0, 2, 3, 5, 6]
const REELS = PLACES.map((at) => {
  const cells = []
  const stop = []
  STEPS.forEach((s, i) => {
    const to = s.text[at]
    if (i === 0) cells.push(to)
    else {
      const from = cells[cells.length - 1]
      if (from !== to || at > 3) {
        const base = at === 2 || at === 5 ? 6 : 10
        const turns = to === 'X' ? 3 : mod(Number(from) - Number(to), base) + (at > 3 ? base : 0)
        if (from !== 'X') {
          for (let n = 1; n <= turns; n += 1) cells.push(String(mod(Number(from) - n, base)))
          if (to === 'X') cells.push('X')
        }
      }
    }
    stop.push(cells.length - 1)
  })
  return { cells, stop }
})

// ---- the time line: a wave that calms down towards eight hours ----
const FROM = toSeconds('10:02:00')
const TO = toSeconds('7:36:00')
const place = (sec) => (FROM - sec) / (FROM - TO)
const EIGHT = place(8 * 3600)
const wave = (u) => (u >= EIGHT ? 0 : Math.sin(u * 40 + 0.6) * (1 - u / EIGHT) ** 1.15)
const LINE = Array.from({ length: 201 }, (_, i) => `${i ? 'L' : 'M'}${i * 5} ${(50 + 42 * wave(i / 200)).toFixed(2)}`).join('')
const YEARS = [
  { year: 2022, sec: toSeconds('9:53:51') },
  { year: 2024, sec: toSeconds('9:02:47') },
  { year: 2025, sec: toSeconds('8:34:49') },
  { year: 2026, sec: toSeconds('8:16:40') },
  { year: 2027, sec: toSeconds('7:45:00') },
]

export default function Clock({ t }) {
  const section = useRef(null)
  const stage = useRef(null)
  const wheel = useRef(null)
  const reels = useRef(null)
  const races = useRef(null)
  const heads = useRef(null)
  const line = useRef(null)
  const cta = useRef(null)

  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let size = null

    // Everything on the pinned screen is measured once, relative to that screen. Scrolling then only moves things.
    const measure = () => {
      const home = stage.current.getBoundingClientRect()
      const box = (b) => ({ x: b.left - home.left + b.width / 2, y: b.top - home.top + b.height / 2, a: b.width / 2, b: b.height / 2 })
      const words = (el) => { const range = document.createRange(); range.selectNodeContents(el); return range.getBoundingClientRect() }
      const lines = races.current.getBoundingClientRect()
      const area = wheel.current.getBoundingClientRect()
      size = {
        stage: home.height,
        area: { w: area.width, upright: area.width > home.width * 0.6 },
        photos: [...wheel.current.children].map((el) => ({ x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2, w: el.offsetWidth, h: el.offsetHeight })),
        heads: [...heads.current.children].map((el) => box(words(el))),
        digits: box(reels.current.getBoundingClientRect()),
        line: box(line.current.getBoundingClientRect()),
        races: [...races.current.children].map((el) => {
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
      const rest = from === GOAL - 1 ? 0.1 : 0.17 // each race stands still for a moment
      let moved = clamp((share - rest) / (1 - 2 * rest), 0, 1)
      if (calm.matches) moved = moved < 0.5 ? 0 : 1
      const p = from + ease(moved)
      const sec = STEPS[from].sec + (STEPS[from + 1].sec - STEPS[from].sec) * ease(moved)

      // digits, the later ones follow a touch behind
      REELS.forEach((reel, n) => {
        const own = ease(clamp(moved * 1.22 - n * 0.055, 0, 1))
        const pos = reel.stop[from] + (reel.stop[from + 1] - reel.stop[from]) * own
        reels.current.children[n + (n > 0) + (n > 2)].firstChild.style.transform = `translate3d(0, ${(-pos * 1.1).toFixed(4)}em, 0)`
      })

      // photos sit on a big wheel. Its hub is right of the screen, on upright screens below it.
      const { w: wide, upright } = size.area
      const R = upright ? Math.max(wide * 1.5, 640) : H * 1.25
      const shapes = []
      size.photos.forEach((photo, i) => {
        const el = wheel.current.children[i]
        const away = i - Math.min(p, GOAL)
        const hide = Math.abs(away) > 1.15
        el.style.visibility = hide ? 'hidden' : 'visible'
        if (hide) return
        const a = away * (upright ? 0.62 : 0.88)
        const x = upright ? R * Math.sin(a) : R * (1 - Math.cos(a))
        const y = upright ? R * (1 - Math.cos(a)) : R * Math.sin(a)
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${(a * (upright ? 40 : 30)).toFixed(2)}deg)`
        const cut = i === GOAL
        shapes.push({ x: photo.x + x, y: photo.y + top + y, a: photo.w * (cut ? 0.4 : 0.6), b: photo.h * (cut ? 0.5 : 0.58) })
      })
      air.shapes = shapes

      // the air gets smoother as he gets faster
      const value = clamp((sec - 8 * 3600) / (STEPS[0].sec - 8 * 3600), 0, 1) ** 0.8
      air.rough = { top: box.top + window.scrollY, bottom: box.bottom + window.scrollY, value }

      // words
      ;[...races.current.children].forEach((race, i) => {
        const seen = clamp(1.05 - Math.abs(i - p) * 2.6, 0, 1)
        race.style.opacity = seen
        race.style.visibility = seen ? 'visible' : 'hidden'
        race.style.transform = `translate3d(0, ${((i - p) * 64).toFixed(1)}px, 0)`
      })
      const turned = clamp((p - (GOAL - 1)) * 1.6 - 0.3, 0, 1)
      heads.current.children[0].style.opacity = clamp(1 - turned * 2, 0, 1)
      heads.current.children[1].style.opacity = clamp(turned * 2 - 1, 0, 1)
      cta.current.style.opacity = clamp((p - GOAL) * 5 + 1, 0, 1)
      cta.current.style.visibility = p > GOAL - 0.2 ? 'visible' : 'hidden'

      // white on blue, black on yellow, each part as the colour reaches it
      air.quiet = [[heads, size.heads[turned > 0.5 ? 1 : 0]], [reels, size.digits], [races, size.races[Math.round(p)]], [line, size.line]].map(([ref, b]) => {
        const ink = inkAt(b.y + top + window.scrollY)
        ref.current.style.color = mix([255, 255, 255], [0, 0, 0], ink)
        if (ref === line) {
          const u = place(sec)
          ref.current.style.setProperty('--now', `${(u * 100).toFixed(3)}%`)
          ref.current.style.setProperty('--rise', wave(u).toFixed(4))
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

  const digit = (n) => (
    <span className="reel"><span className="reel-strip">{REELS[n].cells.map((c, i) => <span key={i} className={c === 'X' ? 'is-x' : undefined}>{c}</span>)}</span></span>
  )

  return (
    <section
      className="clock"
      id="times"
      ref={section}
      data-stops={START.map((s) => (s / TOTAL).toFixed(5)).join(',')}
      data-air={AIR}
      data-wind=".9"
      style={{ '--way': TOTAL }}
      aria-label={t.clock.heading}
    >
      <div className="clock-stage" ref={stage}>
        <div className="clock-heads" ref={heads}>
          <h2>{t.clock.heading}</h2>
          <p className="like-h2">{t.clock.goalsHeading}</p>
        </div>

        <div className="clock-wheel" ref={wheel} aria-hidden="true">
          {BESTS.map((best) => <img key={best.id} className="soft" src={best.img} alt="" decoding="async" fetchPriority="low" />)}
          <img className="clock-runner" src={running} width="417" height="1021" alt="" decoding="async" fetchPriority="low" />
        </div>

        <div className="clock-digits" ref={reels} aria-hidden="true">
          {digit(0)}<span className="colon">:</span>{digit(1)}{digit(2)}<span className="colon">:</span>{digit(3)}{digit(4)}
        </div>

        <div className="clock-races" ref={races} aria-hidden="true">
          {STEPS.map((s) => {
            const copy = t.clock.steps[s.id]
            return (
              <div key={s.id}>
                <p className="clock-name">{copy.race}</p>
                <p className="clock-note"><strong>{copy.when}.</strong> {copy.note}</p>
              </div>
            )
          })}
        </div>

        <a className="button button-black clock-cta" href="#partner" ref={cta}>{t.clock.cta}</a>

        <div className="line" ref={line} role="group" aria-label={t.clock.axis}>
          <svg className="line-all" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d={LINE} /></svg>
          <svg className="line-run" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d={LINE} /></svg>
          <span className="line-dream" style={{ left: `${place(toSeconds('7:49:59')) * 100}%`, right: `${100 - place(toSeconds('7:40:00')) * 100}%` }} />
          <span className="line-eight" style={{ left: `${EIGHT * 100}%` }}>8:00:00</span>
          {STEPS.slice(0, GOAL).map((s, i) => (
            <button
              key={s.id}
              type="button"
              className="line-dot"
              style={{ left: `${place(s.sec) * 100}%`, '--rise': wave(place(s.sec)) }}
              onClick={() => goTo(i)}
              aria-label={`${s.text}, ${t.clock.steps[s.id].race}, ${t.clock.steps[s.id].when}`}
            />
          ))}
          <button type="button" className="line-goal" style={{ left: `${EIGHT * 100}%` }} onClick={() => goTo(GOAL)} aria-label={`${STEPS[GOAL].text}, ${t.clock.steps.sub8.race}, ${t.clock.steps.sub8.when}`} />
          <button type="button" className="line-goal" style={{ left: `${place(toSeconds('7:45:00')) * 100}%` }} onClick={() => goTo(LAST)} aria-label={`${STEPS[LAST].text}, ${t.clock.steps.dream.race}, ${t.clock.steps.dream.when}`} />
          <span className="line-now" />
          {YEARS.map((y) => <span key={y.year} className="line-year" style={{ left: `${place(y.sec) * 100}%` }}>{y.year}</span>)}
        </div>

        <ol className="visually-hidden">
          {STEPS.map((s) => (
            <li key={s.id}>{`${s.text}. ${t.clock.steps[s.id].race}, ${t.clock.steps[s.id].when}. ${t.clock.steps[s.id].note}`}</li>
          ))}
        </ol>
      </div>
    </section>
  )
}
