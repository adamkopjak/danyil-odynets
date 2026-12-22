import finish from '../photos/klagenfurt-2024.webp'

export default function Story({ t }) {
  return (
    <>
      <section className="story" id="story" data-stop data-air="white 0, white 1">
        <img className="story-photo soft" src={finish} width="960" height="1200" alt={t.story.alt} loading="lazy" />
        <div className="story-text">
          <h2>{t.story.heading}</h2>
          {t.story.paragraphs.map((p) => <p key={p}>{p}</p>)}
        </div>
      </section>
      <figure className="quote" data-stop data-air="white 0, yellow .42, yellow .58, white 1" data-wind=".8">
        <blockquote data-quiet>{t.quote.text}</blockquote>
        <figcaption>{t.quote.who}</figcaption>
      </figure>
    </>
  )
}
