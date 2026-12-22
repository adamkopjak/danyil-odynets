import linz from '../photos/linz.webp'
import pool from '../photos/pool.webp'
import treadmill from '../photos/treadmill.webp'
import river from '../photos/frankfurt-river.webp'
import bike from '../photos/almere-bike.webp'

// Each row keeps one height; the ratio decides how much width a photo gets.
const ROWS = [
  [{ id: 'linz', src: linz, ratio: 1.5 }, { id: 'pool', src: pool, ratio: 0.8 }],
  [{ id: 'treadmill', src: treadmill, ratio: 0.8 }, { id: 'river', src: river, ratio: 1.25 }, { id: 'bike', src: bike, ratio: 0.8 }],
]

export default function Photos({ t }) {
  return (
    <section className="photos" aria-label={t.photos.label} data-stop>
      {ROWS.map((row) => (
        <div className="photos-row" key={row[0].id}>
          {row.map((p) => (
            <figure key={p.id} style={{ '--ratio': p.ratio }}>
              <img src={p.src} alt={t.photos[p.id]} loading="lazy" />
              <figcaption>{t.photos[p.id]}</figcaption>
            </figure>
          ))}
        </div>
      ))}
    </section>
  )
}
