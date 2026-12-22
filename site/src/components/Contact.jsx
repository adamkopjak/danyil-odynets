import { useState } from 'react'
import { CONTACT } from '../content/races'

export default function Contact({ t }) {
  const [topic, setTopic] = useState('partner')
  const [fields, setFields] = useState({ name: '', company: '', message: '' })
  const c = t.contact
  const set = (key) => (e) => setFields({ ...fields, [key]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    const subject = [c.topics[topic], fields.company || fields.name].filter(Boolean).join(', ')
    const signature = [fields.name && `${c.mail.name}: ${fields.name}`, fields.company && `${c.mail.company}: ${fields.company}`].filter(Boolean)
    const body = [fields.message, '', ...signature].join('\n')
    window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  return (
    <section className="contact" id="contact" data-stop data-air="yellow 0, blue 1" data-wind=".9">
      <div className="contact-direct" data-air="white .62, white 1">
        <div data-quiet>
        <h2>{c.heading}</h2>
        <ul>
          <li><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
          <li><a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`}>{CONTACT.phone}</a></li>
          <li><a href={`https://www.instagram.com/${CONTACT.instagram}/`} target="_blank" rel="noopener">Instagram @{CONTACT.instagram}</a></li>
          <li>{c.place}</li>
        </ul>
        </div>
      </div>

      <form onSubmit={submit} data-quiet data-air="blue 0, blue 1">
        <fieldset>
          <legend>{c.topicLabel}</legend>
          <div className="topics">
            {Object.entries(c.topics).map(([key, label]) => (
              <label key={key}>
                <input type="radio" name="topic" value={key} checked={topic === key} onChange={() => setTopic(key)} />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="field"><label htmlFor="name">{c.name}</label><input id="name" required autoComplete="name" value={fields.name} onChange={set('name')} /></div>
        <div className="field"><label htmlFor="company">{c.company}</label><input id="company" autoComplete="organization" value={fields.company} onChange={set('company')} /></div>
        <div className="field field-wide"><label htmlFor="message">{c.message}</label><textarea id="message" rows="4" required value={fields.message} onChange={set('message')} /></div>
        <div className="field-wide send">
          <button type="submit" className="button button-yellow">{c.send}</button>
          <span>{c.hint}</span>
        </div>
      </form>

      <footer className="footer" data-quiet>
        <p>© 2026 Danyil Odynets</p>
        <p>{t.footer.study}</p>
        <p>{t.footer.photo}</p>
        <a href="#top">{t.footer.top}</a>
      </footer>
    </section>
  )
}
