import { useEffect } from 'react'
import en from './content/en'
import de from './content/de'
import { startScroll } from './scroll'
import useStops from './useStops'
import Air from './air/Air'
import Header from './components/Header'
import Hero from './components/Hero'
import Journey from './components/Journey'
import Title from './components/Title'
import Story from './components/Story'
import Photos from './components/Photos'
import Results from './components/Results'
import Partner from './components/Partner'
import Contact from './components/Contact'

const COPY = { en, de }

export default function App({ lang }) {
  const t = COPY[lang] || en
  useEffect(startScroll, [])
  useStops()

  return (
    <>
      <Air />
      <a className="skip" href="#main">{t.skip}</a>
      <Header t={t} />
      <main id="main">
        <Hero t={t} />
        <Journey t={t} />
        <Title t={t} />
        <Story t={t} />
        <Photos t={t} />
        <Results t={t} />
        <Partner t={t} />
        <Contact t={t} />
      </main>
    </>
  )
}
