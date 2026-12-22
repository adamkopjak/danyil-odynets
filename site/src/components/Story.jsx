import flag from '../photos/nice-2023.webp'

export default function Story({ t }) {
  return (
    <>
      <section className="story" id="story" data-stop data-air="white 0, white 1">
        <img className="story-photo soft" src={flag} width="1079" height="1348" alt={t.story.alt} loading="lazy" />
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
