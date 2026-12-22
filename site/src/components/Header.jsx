import { useEffect, useState } from 'react'

// Sits over the hero, hides while scrolling down, comes back when scrolling up.
export default function Header({ t }) {
  const [state, setState] = useState('top')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (y < 40) setState('top')
      else if (Math.abs(y - last) > 6) setState(y < last ? 'shown' : 'hidden')
      if (y > last) setOpen(false)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const links = ['times', 'story', 'results', 'partner', 'contact']
  return (
    <header className={`header is-${state}${open ? ' is-open' : ''}`}>
      <a className="header-name" href="#top">Danyil Odynets</a>
      <nav className="header-nav" id="menu">
        {links.map((id) => (
          <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{t.nav[id]}</a>
        ))}
      </nav>
      <div className="header-lang" role="group" aria-label={t.langLabel}>
        <a href="/de/" lang="de" hrefLang="de" data-lang="de" aria-current={t.lang === 'de' ? 'true' : undefined}>DE</a>
        <a href="/" lang="en" hrefLang="en" data-lang="en" aria-current={t.lang === 'en' ? 'true' : undefined}>EN</a>
      </div>
      <button type="button" className="header-menu" aria-expanded={open} aria-controls="menu" aria-label="Menu" onClick={() => setOpen(!open)}>
        <span /><span />
      </button>
    </header>
  )
}
