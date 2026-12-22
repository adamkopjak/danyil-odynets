import { useEffect, useRef, useState } from 'react'
import { RESULTS } from '../content/races'

export default function Results({ t }) {
  const [photo, setPhoto] = useState(null)
  const [glow, setGlow] = useState(null)
  const preview = useRef(null)
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0, frame: 0 })
  const r = t.results

  // With a mouse, a soft highlight and the finish photo glide after the pointer.
  const step = () => {
    const p = pointer.current
    p.x += (p.tx - p.x) * 0.16
    p.y += (p.ty - p.y) * 0.16
    if (preview.current) preview.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) rotate(${Math.max(-7, Math.min(7, (p.tx - p.x) * 0.05))}deg)`
    p.frame = Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > 0.4 ? requestAnimationFrame(step) : 0
  }
  const follow = (e) => {
    const el = preview.current
    const p = pointer.current
    const flip = e.clientX > window.innerWidth * 0.62
    p.tx = flip ? e.clientX - el.offsetWidth - 34 : e.clientX + 34
    p.ty = Math.min(Math.max(e.clientY - el.offsetHeight / 2, 16), window.innerHeight - el.offsetHeight - 16)
    if (!photo) { p.x = p.tx; p.y = p.ty }
    if (!p.frame) p.frame = requestAnimationFrame(step)
  }
  useEffect(() => { const p = pointer.current; return () => cancelAnimationFrame(p.frame) }, [])
  const enter = (row) => (e) => { setPhoto(row.img || null); setGlow({ top: e.currentTarget.offsetTop, height: e.currentTarget.offsetHeight }) }

  return (
    <section className="results" id="results" data-stop data-air="white 0, white 1" onMouseMove={follow} onMouseLeave={() => { setPhoto(null); setGlow(null) }}>
      <h2>{r.heading}</h2>
      <div className="results-table">
        <span className={`results-glow${glow ? ' is-on' : ''}`} style={glow ? { transform: `translateY(${glow.top}px)`, height: glow.height } : undefined} aria-hidden="true" />
        <table>
          <thead className="visually-hidden">
            <tr><th scope="col">{t.lang === 'de' ? 'Jahr' : 'Year'}</th><th scope="col">{r.columns.race}</th><th scope="col">{r.columns.place}</th><th scope="col">{r.columns.time}</th></tr>
          </thead>
          <tbody>
            {RESULTS.map((row, i) => {
              const copy = r.rows[row.id]
              const newYear = i === 0 || RESULTS[i - 1].year !== row.year
              return (
                <tr key={row.id} className={newYear ? 'is-new-year' : undefined} onMouseEnter={enter(row)}>
                  <td className="results-year"><span className={newYear ? undefined : 'visually-hidden'}>{row.year}</span></td>
                  <th scope="row">
                    {copy.race}
                    <small>{copy.detail}{row.distance !== 'duathlon' && `, ${r.distance[row.distance]}`}</small>
                  </th>
                  <td className="results-place">
                    {row.best && <mark>{r.best}</mark>}
                    {copy.place && (row.win ? <mark>{copy.place}</mark> : copy.place)}
                  </td>
                  <td className="results-time">{row.time}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className={`results-photo${photo ? ' is-on' : ''}`} ref={preview} aria-hidden="true">
        {RESULTS.filter((row) => row.img).map((row) => <img key={row.id} className={`soft${row.img === photo ? ' is-on' : ''}`} src={row.img} alt="" loading="lazy" />)}
      </div>
    </section>
  )
}
