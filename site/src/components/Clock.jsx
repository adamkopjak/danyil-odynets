import { useEffect, useRef, useState } from 'react'
import { BESTS, GOALS, toSeconds } from '../content/races'
import running from '../photos/danyil-running.webp'

const STEPS = [...BESTS, ...GOALS].map((step) => ({ ...step, sec: toSeconds(step.time) }))
const LAST = STEPS.length - 1
const EIGHT_HOURS = 8 * 3600
const HOLD = 0.4 // share of every step during which the clock stands still

// Time axis: faster is further right.
const AXIS_FROM = toSeconds('10:00:00')
const AXIS_TO = toSeconds('7:35:00')
const onAxis = (sec) => `${((AXIS_FROM - sec) / (AXIS_FROM - AXIS_TO)) * 100}%`
const YEARS = [
  { year: 2022, sec: toSeconds('9:53:51') },
  { year: 2024, sec: toSeconds('9:02:47') },
  { year: 2025, sec: toSeconds('8:34:49') },
  { year: 2026, sec: toSeconds('8:16:40') },
  { year: 2027, sec: toSeconds('7:47:30') },
]

const pad = (n) => String(n).padStart(2, '0')
const format = (sec) => `${Math.floor(sec / 3600)}:${pad(Math.floor((sec % 3600) / 60))}:${pad(Math.floor(sec % 60))}`
const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
const ease = (n) => (n < 0.5 ? 2 * n * n : 1 - (-2 * n + 2) ** 2 / 2)

export default function Clock({ t }) {
  const section = useRef(null)
  const digits = useRef(null)
  const now = useRef(null)
  const [active, setActive] = useState(0)
  const [goal, setGoal] = useState(false)

  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let shown = ''

    const draw = () => {
      frame = 0
      const box = section.current.getBoundingClientRect()
      const travel = box.height - window.innerHeight
      const position = clamp(-box.top / travel, 0, 1) * LAST
      const from = Math.min(Math.floor(position), LAST - 1)
      const moved = clamp((position - from - HOLD / 2) / (1 - HOLD), 0, 1)
      const step = moved < 0.5 ? from : from + 1
      const sec = calm.matches
        ? STEPS[step].sec
        : STEPS[from].sec + (STEPS[from + 1].sec - STEPS[from].sec) * ease(moved)
      const settled = moved > 0.98 || calm.matches
      const text = (settled && STEPS[step].shown) || format(sec)

      if (text !== shown) {
        const cells = digits.current.children
        for (let i = 0; i < cells.length; i += 1) if (cells[i].textContent !== text[i]) cells[i].textContent = text[i]
        shown = text
      }
      now.current.style.left = onAxis(sec)
      setActive(step)
      setGoal(sec < EIGHT_HOURS)
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(draw) }

    draw()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
    }
  }, [])

  const goTo = (i) => {
    const box = section.current.getBoundingClientRect()
    const top = window.scrollY + box.top + (i / LAST) * (box.height - window.innerHeight)
    window.scrollTo({ top, behavior: 'smooth' })
  }

  const step = STEPS[active]
  const copy = t.clock.steps[step.id]

  return (
    <section
      className={`clock${goal ? ' is-goal' : ''}`}
      id="times"
      ref={section}
      data-steps={STEPS.length}
      style={{ '--steps': LAST }}
      aria-label={t.clock.heading}
    >
      <div className="clock-stage">
        <h2 className="clock-heading">{goal ? t.clock.goalsHeading : t.clock.heading}</h2>

        {goal && <a className="button button-black clock-cta" href="#partner">{t.clock.cta}</a>}

        <div className="clock-photo" aria-hidden="true">
          {BESTS.map((best, i) => (
            <img key={best.id} src={best.img} alt="" decoding="async" className={i === active && !goal ? 'is-active' : undefined} />
          ))}
        </div>
        <img className="clock-runner" src={running} width="417" height="1021" alt="" aria-hidden="true" />

        <p className="clock-digits" ref={digits} aria-hidden="true">
          {format(STEPS[0].sec).split('').map((c, i) => <span key={i} className={c === ':' ? 'is-colon' : undefined}>{c}</span>)}
        </p>

        <div className="clock-race" aria-hidden="true">
          <p className="clock-name">{copy.race}</p>
          <p className="clock-note"><strong>{copy.when}.</strong> {copy.note}</p>
        </div>

        <div className="axis" role="group" aria-label={t.clock.axis}>
          <div className="axis-line" />
          <div className="axis-dream" style={{ left: onAxis(toSeconds('7:49:59')), right: `calc(100% - ${onAxis(toSeconds('7:40:00'))})` }} />
          <div className="axis-eight" style={{ left: onAxis(EIGHT_HOURS) }}><span>8:00:00</span></div>
          {STEPS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className={`axis-dot${i === active ? ' is-active' : ''}${i >= BESTS.length ? ' is-goal' : ''}`}
              style={{ left: s.id === 'dream' ? onAxis(toSeconds('7:45:00')) : s.id === 'sub8' ? onAxis(EIGHT_HOURS) : onAxis(s.sec) }}
              onClick={() => goTo(i)}
              aria-label={`${s.shown || s.time}, ${t.clock.steps[s.id].race}, ${t.clock.steps[s.id].when}`}
              aria-current={i === active ? 'step' : undefined}
            />
          ))}
          <div className="axis-now" ref={now} />
          {YEARS.map((y) => <span key={y.year} className="axis-year" style={{ left: onAxis(y.sec) }}>{y.year}</span>)}
        </div>

        <ol className="visually-hidden">
          {STEPS.map((s) => (
            <li key={s.id}>{`${s.shown || s.time}. ${t.clock.steps[s.id].race}, ${t.clock.steps[s.id].when}. ${t.clock.steps[s.id].note}`}</li>
          ))}
        </ol>
      </div>
    </section>
  )
}
