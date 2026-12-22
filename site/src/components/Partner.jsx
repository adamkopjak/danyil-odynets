import { useEffect, useState } from 'react'
import Suit from './Suit'

export default function Partner({ t }) {
  const [name, setName] = useState('')
  const [logo, setLogo] = useState(null)
  const p = t.partner

  useEffect(() => () => { if (logo) URL.revokeObjectURL(logo.url) }, [logo])

  // The file is only shown in this browser tab. It is never sent anywhere.
  const pickLogo = (e) => {
    const file = e.target.files?.[0]
    if (file?.type.startsWith('image/')) setLogo({ url: URL.createObjectURL(file), hasBackground: file.type === 'image/jpeg' })
    e.target.value = ''
  }

  return (
    <section className="partner" id="partner" data-stop data-air="white 0, yellow .4, yellow 1" data-wind=".8">
      <div className="partner-try" data-quiet>
        <h2>{p.heading}</h2>
        <p className="lead">{p.text}</p>
        <label className="partner-label" htmlFor="company-name">{p.inputLabel}</label>
        <input
          id="company-name"
          className="partner-input"
          type="text"
          maxLength="28"
          autoComplete="off"
          placeholder={p.placeholder}
          value={name}
          onChange={(e) => { setName(e.target.value); setLogo(null) }}
        />
        <p className="partner-logo">
          <input id="company-logo" className="visually-hidden" type="file" accept="image/*" onChange={pickLogo} />
          {logo
            ? <button type="button" className="link" onClick={() => setLogo(null)}>{p.remove}</button>
            : <label className="link" htmlFor="company-logo">{p.upload}</label>}
          <span>{p.privacy}</span>
        </p>
      </div>

      <div className="partner-suit"><Suit name={name} logo={logo} slot={p.slot} label={p.suit} /></div>

      <div className="partner-get" data-quiet>
        <h3>{p.getHeading}</h3>
        <ul>{p.get.map((item) => <li key={item}>{item}</li>)}</ul>
        <p>{p.budget}</p>
        <a className="button button-black" href="#contact">{p.cta}</a>
      </div>
    </section>
  )
}
