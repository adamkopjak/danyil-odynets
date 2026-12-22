import en from './content/en'
import de from './content/de'
import useStops from './useStops'
import Header from './components/Header'
import Hero from './components/Hero'
import Clock from './components/Clock'
import Title from './components/Title'
import Story from './components/Story'
import Photos from './components/Photos'
import Results from './components/Results'
import Partner from './components/Partner'
import Contact from './components/Contact'

const COPY = { en, de }

export default function App({ lang }) {
  const t = COPY[lang] || en
  useStops()

  return (
    <>
      <a className="skip" href="#main">{t.skip}</a>
      <Header t={t} />
      <main id="main">
        <Hero t={t} />
        <Clock t={t} />
        <Title t={t} />
        <Story t={t} />
        <Photos t={t} />
        <Results t={t} />
        <Partner t={t} />
        <Contact t={t} />
      </main>
      <footer className="footer">
        <p>© 2026 Danyil Odynets</p>
        <p>{t.footer.study}</p>
        <p>{t.footer.photo}</p>
        <a href="#top">{t.footer.top}</a>
      </footer>
    </>
  )
}
