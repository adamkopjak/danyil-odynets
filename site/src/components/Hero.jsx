import medal from '../photos/danyil-medal.webp'

// He stands in the wind: the streamlines behind him are the real airflow around his outline (see air/).
export default function Hero({ t }) {
  return (
    <section className="hero" id="top" data-stop data-air="yellow 0, yellow 20vh, white 43vh, white 47vh, blue 70vh, blue 1" data-air-tall="yellow 0, yellow 13vh, white 31vh, white 33vh, blue 50vh, blue 1" data-air-low="yellow 0, yellow 7vh, white 24vh, white 27vh, blue 47vh, blue 1" data-wind="1">
      <h1 className="hero-name" aria-label="Danyil Odynets"><span aria-hidden="true">Odynets</span></h1>
      <div className="hero-man">
        <img src={medal} width="722" height="1810" alt={t.hero.alt} fetchPriority="high" data-shape="man" />
      </div>
      <div className="hero-text">
        <div className="hero-who" data-quiet>
          <p className="hero-title">{t.hero.title}</p>
          <p>{t.hero.lead}</p>
          <a className="button button-yellow" href="#partner">{t.hero.cta}</a>
        </div>
        <div className="hero-goal" data-quiet>
          <p className="hero-title">{t.hero.goal[0]} <span>{t.hero.goal[1]}</span></p>
          <p>{t.hero.goalNote}</p>
        </div>
      </div>
    </section>
  )
}
