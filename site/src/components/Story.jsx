import flag from '../photos/nice-2023.webp'

export default function Story({ t }) {
  return (
    <>
      <section className="story" id="story" data-stop>
        <img className="story-photo" src={flag} width="1079" height="1348" alt={t.story.alt} loading="lazy" />
        <div className="story-text">
          <h2>{t.story.heading}</h2>
          {t.story.paragraphs.map((p) => <p key={p}>{p}</p>)}
        </div>
      </section>
      <figure className="quote" data-stop>
        <blockquote>{t.quote.text}</blockquote>
        <figcaption>{t.quote.who}</figcaption>
      </figure>
    </>
  )
}
