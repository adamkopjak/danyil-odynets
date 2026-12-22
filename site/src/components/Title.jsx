import nice from '../photos/nice-2025.webp'

export default function Title({ t }) {
  return (
    <section className="title" id="title" data-stop data-air="yellow 0, white .55, white 1">
      <div className="title-text">
        <h2>{t.title.heading}</h2>
        <p className="lead">{t.title.text}</p>
      </div>
      <img className="title-photo soft" src={nice} width="1440" height="1440" alt={t.title.alt} loading="lazy" />
    </section>
  )
}
