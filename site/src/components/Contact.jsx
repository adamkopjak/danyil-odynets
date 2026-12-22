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
    <section className="contact" id="contact" data-stop>
      <div className="contact-direct">
        <h2>{c.heading}</h2>
        <p><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
        <p><a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`}>{CONTACT.phone}</a></p>
        <p><a href={`https://www.instagram.com/${CONTACT.instagram}/`} target="_blank" rel="noopener">Instagram @{CONTACT.instagram}</a></p>
        <p>{c.place}</p>
      </div>

      <form onSubmit={submit}>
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
    </section>
  )
}
