import { useState } from 'react'
import { Loader2, Mail, Phone, Send, Terminal } from 'lucide-react'
import { contact, profile } from '../data/portfolioData'
import { useHud } from '../context/hud'
import CopyButton from './ui/CopyButton'
import SectionHeader from './ui/SectionHeader'

const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY
const FORMSPREE_ENDPOINT = import.meta.env.VITE_FORMSPREE_ENDPOINT

const LIMITS = { name: 80, email: 120, message: 2000 }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Callsign required.'
  if (!EMAIL_RE.test(values.email.trim())) errors.email = 'Enter a valid email address.'
  if (!contact.scopes.includes(values.scope)) errors.scope = 'Select a project scope.'
  if (values.message.trim().length < 10) errors.message = 'Message needs at least 10 characters.'
  return errors
}

async function transmit(values) {
  const payload = {
    name: values.name.trim(),
    email: values.email.trim(),
    scope: values.scope,
    message: values.message.trim(),
  }

  if (WEB3FORMS_KEY) {
    const res = await fetch(contact.web3formsEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY,
        subject: `Portfolio transmission: ${payload.scope}`,
        from_name: payload.name,
        botcheck: values.botcheck,
        ...payload,
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || data.success === false) throw new Error(data.message || 'Transmission failed.')
    return 'sent'
  }

  if (FORMSPREE_ENDPOINT) {
    const res = await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...payload, _gotcha: values.botcheck }),
    })
    if (!res.ok) throw new Error('Transmission failed.')
    return 'sent'
  }

  const subject = encodeURIComponent(`Portfolio enquiry: ${payload.scope}`)
  const body = encodeURIComponent(`${payload.message}\n\n— ${payload.name} (${payload.email})`)
  window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`
  return 'mailto'
}

const initial = { name: '', email: '', scope: '', message: '', botcheck: '' }

function Field({ id, label, error, children }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
        <span className="text-cyan" aria-hidden="true">
          {'> '}
        </span>
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="font-mono text-xs text-amber">
          {'! '}
          {error}
        </p>
      ) : null}
    </div>
  )
}

const inputClass = (hasError) =>
  `w-full border bg-background px-3 py-3 font-mono text-sm text-foreground placeholder:text-muted/60 outline-none transition-colors focus:border-cyan focus-visible:outline-none ${
    hasError ? 'border-amber/70' : 'border-foreground/15'
  }`

export default function ContactTerminal() {
  const { play } = useHud()
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState({ state: 'idle', message: '' })

  const update = (field) => (e) => {
    const value = e.target.value.slice(0, LIMITS[field] ?? 200)
    setValues((v) => ({ ...v, [field]: value }))
    if (errors[field]) setErrors((err) => ({ ...err, [field]: undefined }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) {
      play('close')
      document.getElementById(`contact-${Object.keys(found)[0]}`)?.focus()
      return
    }
    if (values.botcheck) return

    setStatus({ state: 'sending', message: 'Encrypting and transmitting…' })
    play('click')
    try {
      const result = await transmit(values)
      play('success')
      setValues(initial)
      setStatus({
        state: 'success',
        message:
          result === 'mailto'
            ? 'Mail client opened with your transmission prefilled.'
            : 'Transmission received. Expect a reply within 24 hours.',
      })
    } catch (err) {
      setStatus({ state: 'error', message: `${err.message} Try copying the email address instead.` })
    }
  }

  const describedBy = (field) => (errors[field] ? `contact-${field}-error` : undefined)

  return (
    <section id="comms" aria-labelledby="comms-title" className="scroll-mt-20 px-4 py-20 md:px-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-10">
        <SectionHeader
          id="comms-title"
          code="SYS.COMMS_TERMINAL"
          title="Open a channel"
          description="Brief a new website, redesign, WordPress or Shopify build, or a UI/UX audit."
        />

        <div className="grid gap-4 lg:grid-cols-12">
          <div className="brackets chamfer flex flex-col border border-foreground/10 bg-surface/80 lg:col-span-8">
            <div className="flex items-center justify-between gap-3 border-b border-foreground/10 px-5 py-3">
              <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-foreground">
                <Terminal className="size-4 text-cyan" aria-hidden="true" />
                send_transmission.sh
              </p>
              <span className="flex gap-1.5" aria-hidden="true">
                <span className="size-2 bg-foreground/20" />
                <span className="size-2 bg-foreground/20" />
                <span className="size-2 bg-cyan" />
              </span>
            </div>

            <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5 p-5 md:p-6">
              <div className="grid gap-5 md:grid-cols-2">
                <Field id="contact-name" label="Callsign / Name" error={errors.name}>
                  <input
                    id="contact-name"
                    name="name"
                    autoComplete="name"
                    value={values.name}
                    onChange={update('name')}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={describedBy('name')}
                    placeholder="Jane Doe"
                    className={inputClass(errors.name)}
                  />
                </Field>
                <Field id="contact-email" label="Return frequency / Email" error={errors.email}>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={values.email}
                    onChange={update('email')}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={describedBy('email')}
                    placeholder="jane@company.com"
                    className={inputClass(errors.email)}
                  />
                </Field>
              </div>

              <Field id="contact-scope" label="Project scope" error={errors.scope}>
                <select
                  id="contact-scope"
                  name="scope"
                  value={values.scope}
                  onChange={update('scope')}
                  aria-invalid={Boolean(errors.scope)}
                  aria-describedby={describedBy('scope')}
                  className={`${inputClass(errors.scope)} appearance-none bg-[length:12px] bg-[right_12px_center] bg-no-repeat`}
                  style={{
                    backgroundImage:
                      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%2300E5FF' stroke-width='1.5'/%3E%3C/svg%3E\")",
                  }}
                >
                  <option value="" disabled>
                    Select mission type…
                  </option>
                  {contact.scopes.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </Field>

              <Field id="contact-message" label="Payload / Message" error={errors.message}>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  value={values.message}
                  onChange={update('message')}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={describedBy('message')}
                  placeholder="Goals, timeline, budget, reference sites…"
                  className={`${inputClass(errors.message)} resize-y leading-relaxed`}
                />
                <span className="self-end font-mono text-[10px] text-muted">
                  {values.message.length}/{LIMITS.message}
                </span>
              </Field>

              <input
                type="text"
                name="botcheck"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={values.botcheck}
                onChange={update('botcheck')}
                className="hidden"
              />

              <div className="flex flex-col gap-4 border-t border-foreground/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p
                  role="status"
                  className={`font-mono text-xs ${
                    status.state === 'error' ? 'text-amber' : status.state === 'success' ? 'text-cyan' : 'text-muted'
                  }`}
                >
                  {status.message || 'Status: channel idle.'}
                </p>
                <button
                  type="submit"
                  disabled={status.state === 'sending'}
                  onMouseEnter={() => play('hover')}
                  className="chamfer inline-flex items-center justify-center gap-2 bg-cyan px-6 py-3 font-mono text-sm font-bold uppercase tracking-wider text-background transition-transform hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-70"
                >
                  {status.state === 'sending' ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="size-4" aria-hidden="true" />
                  )}
                  Send transmission
                </button>
              </div>
            </form>
          </div>

          <aside aria-label="Direct lines" className="flex flex-col gap-4 lg:col-span-4">
            {[
              { icon: Mail, label: 'Email', value: profile.email, href: `mailto:${profile.email}`, copy: 'email address' },
              { icon: Phone, label: 'Phone', value: profile.phone, href: `tel:+91${profile.phone}`, copy: 'phone number' },
            ].map((line) => (
              <div key={line.label} className="chamfer flex flex-col gap-4 border border-foreground/10 bg-surface/80 p-5">
                <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
                  <line.icon className="size-4 text-amber" aria-hidden="true" />
                  Direct line · {line.label}
                </p>
                <a href={line.href} className="break-all font-mono text-lg text-foreground hover:text-cyan">
                  {line.value}
                </a>
                <CopyButton value={line.value} label={line.copy} className="self-start" />
              </div>
            ))}
            <div className="chamfer flex flex-col gap-2 border border-dashed border-foreground/15 p-5 font-mono text-xs leading-relaxed text-muted">
              <p className="uppercase tracking-[0.2em] text-foreground">Base of operations</p>
              <p>{profile.location}</p>
              <p>Comms in {profile.languages.join(', ')}.</p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
