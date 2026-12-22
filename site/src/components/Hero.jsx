import medal from '../photos/danyil-medal.webp'

// The page is cut from his national race suit: yellow shoulders, white chest, blue legs.
export default function Hero({ t }) {
  return (
    <section className="hero" id="top" data-stop>
      <h1 className="hero-name" aria-label="Danyil Odynets"><span aria-hidden="true">ODYNETS</span></h1>
      <div className="hero-man">
        <img src={medal} width="722" height="1810" alt={t.hero.alt} fetchPriority="high" />
      </div>
      <div className="hero-text">
        <div className="hero-who">
          <p className="hero-title">{t.hero.title}</p>
          <p>{t.hero.lead}</p>
          <a className="button button-yellow" href="#partner">{t.hero.cta}</a>
        </div>
        <div className="hero-best">
          <p className="hero-time">{t.hero.time}</p>
          <p>{t.hero.timeNote}</p>
        </div>
      </div>
    </section>
  )
}
