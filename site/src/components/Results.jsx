import { useRef, useState } from 'react'
import { RESULTS } from '../content/races'

export default function Results({ t }) {
  const [photo, setPhoto] = useState(null)
  const preview = useRef(null)
  const r = t.results

  // On devices with a mouse the finish photo follows the pointer.
  const follow = (e) => {
    const el = preview.current
    if (!el) return
    const flip = e.clientX > window.innerWidth * 0.62
    const x = flip ? e.clientX - el.offsetWidth - 28 : e.clientX + 28
    const y = Math.min(Math.max(e.clientY - el.offsetHeight / 2, 16), window.innerHeight - el.offsetHeight - 16)
    el.style.transform = `translate(${x}px, ${y}px)`
  }

  return (
    <section className="results" id="results" data-stop onMouseMove={follow} onMouseLeave={() => setPhoto(null)}>
      <h2>{r.heading}</h2>
      <table>
        <thead className="visually-hidden">
          <tr><th scope="col">{t.lang === 'de' ? 'Jahr' : 'Year'}</th><th scope="col">{r.columns.race}</th><th scope="col">{r.columns.place}</th><th scope="col">{r.columns.time}</th></tr>
        </thead>
        <tbody>
          {RESULTS.map((row, i) => {
            const copy = r.rows[row.id]
            const newYear = i === 0 || RESULTS[i - 1].year !== row.year
            return (
              <tr key={row.id} className={newYear ? 'is-new-year' : undefined} onMouseEnter={() => setPhoto(row.img || null)}>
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
      <div className={`results-photo${photo ? ' is-on' : ''}`} ref={preview} aria-hidden="true">
        {photo && <img src={photo} alt="" />}
      </div>
    </section>
  )
}
