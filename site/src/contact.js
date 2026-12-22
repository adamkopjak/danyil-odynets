// Everything the contact form can do with a message.
import { CONTACT } from './content/races'

/** Subject and text, the way they arrive in Danyil's inbox. */
export function compose(c, topic, { name, company, email, message }) {
  const subject = [c.topics[topic], company || name].filter(Boolean).join(', ')
  const signature = [[c.name, name], [c.company, company], [c.email, email]].filter(([, value]) => value).map((pair) => pair.join(': '))
  return { subject, body: [message, '', ...signature].join('\n') }
}

const q = (values) => Object.entries(values).map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&')
export const links = ({ subject, body }) => ({
  app: `mailto:${CONTACT.email}?${q({ subject, body })}`,
  gmail: `https://mail.google.com/mail/?${q({ view: 'cm', fs: 1, to: CONTACT.email, su: subject, body })}`,
  outlook: `https://outlook.office.com/mail/deeplink/compose?${q({ to: CONTACT.email, subject, body })}`,
})

/** Sends straight to Danyil's inbox through Web3Forms. Resolves to true only when the service has accepted the message. */
export async function send(fields, topicLabel, subject) {
  const stop = new AbortController()
  const timer = setTimeout(() => stop.abort(), 15000)
  try {
    const answer = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: CONTACT.formKey, subject, from_name: fields.name, topic: topicLabel, ...fields }),
      signal: stop.signal,
    })
    const reply = await answer.json()
    return answer.ok && reply.success !== false
  } catch {
    return false
  } finally {
    clearTimeout(timer)
  }
}
