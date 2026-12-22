import nice from '../photos/nice-2025.webp'

export default function Title({ t }) {
  return (
    <section className="title" id="title" data-stop>
      <div className="title-text">
        <h2>{t.title.heading}</h2>
        <p className="lead">{t.title.text}</p>
        <dl className="splits">
          {t.title.splits.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{s.time}{s.note && <small>{s.note}</small>}</dd>
            </div>
          ))}
        </dl>
      </div>
      <img className="title-photo" src={nice} width="1440" height="1440" alt={t.title.alt} loading="lazy" />
    </section>
  )
}
