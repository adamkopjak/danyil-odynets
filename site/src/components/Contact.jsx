import { useEffect, useRef, useState } from 'react'
import { CONTACT } from '../content/races'
import { compose, links, send } from '../contact'

const EMPTY = { name: '', company: '', email: '', message: '' }
const DIRECT = Boolean(CONTACT.formKey) // without a key the form opens the visitor's mail app

export default function Contact({ t }) {
  const [topic, setTopic] = useState('partner')
  const [fields, setFields] = useState(EMPTY)
  const [state, setState] = useState('idle') // idle, sending, sent, failed, app
  const [copied, setCopied] = useState(false)
  const [replyTo, setReplyTo] = useState('')
  const result = useRef(null)
  const c = t.contact
  const set = (key) => (e) => { setFields({ ...fields, [key]: e.target.value }); if (state === 'sent') setState('idle') }
  const text = compose(c, topic, fields)
  const other = links(text)

  useEffect(() => { if (state === 'sent' || state === 'failed') result.current?.focus() }, [state])

  const submit = async (e) => {
    e.preventDefault()
    setCopied(false)
    if (!DIRECT) { setState('app'); window.location.href = other.app; return }
    setState('sending')
    const ok = await send(fields, c.topics[topic], text.subject)
    if (ok) { setReplyTo(fields.email); setFields(EMPTY) }
    setState(ok ? 'sent' : 'failed')
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(`${CONTACT.email}\n\n${text.subject}\n\n${text.body}`); setCopied(true) } catch { setCopied(false) }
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
        {DIRECT && <div className="field field-wide"><label htmlFor="email">{c.email}</label><input id="email" type="email" required autoComplete="email" value={fields.email} onChange={set('email')} /></div>}
        <div className="field field-wide"><label htmlFor="message">{c.message}</label><textarea id="message" rows="4" required value={fields.message} onChange={set('message')} /></div>
        <div className="field-wide send">
          <button type="submit" className="button button-yellow" disabled={state === 'sending'}>{state === 'sending' ? c.sending : DIRECT ? c.sendNow : c.send}</button>
          <span>{DIRECT ? c.privacy : c.hint}</span>
        </div>
        <div className="field-wide sent" ref={result} tabIndex="-1" role="status">
          {state === 'sent' && <><p className="sent-title">{c.sent}</p><p>{c.sentNote} {replyTo}</p></>}
          {(state === 'failed' || state === 'app') && (
            <>
              <p>{state === 'failed' ? c.failed : c.noApp}</p>
              <p className="sent-ways">
                {state === 'failed' && <a className="button button-soft" href={other.app}>{c.app}</a>}
                <a className="button button-soft" href={other.gmail} target="_blank" rel="noopener">Gmail</a>
                <a className="button button-soft" href={other.outlook} target="_blank" rel="noopener">Outlook</a>
                <button type="button" className="button button-soft" onClick={copy}>{copied ? c.copied : c.copy}</button>
              </p>
            </>
          )}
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
