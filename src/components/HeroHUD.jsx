import { ArrowUpRight, Languages, Mail, MapPin, Phone, Radio, Target } from 'lucide-react'
import { credentials, experience, profile, projects } from '../data/portfolioData'
import { useHud } from '../context/hud'
import CopyButton from './ui/CopyButton'

const certificationCount = credentials.find((c) => c.id === 'certifications')?.items.length ?? 0
const yearsInField = new Date().getFullYear() - profile.careerStartYear

const stats = [
  { label: 'Contracts deployed', value: projects.length },
  { label: 'Campaigns served', value: experience.length },
  { label: 'Certifications', value: certificationCount },
  { label: 'Years in the field', value: `${yearsInField}+` },
]

function Reticle() {
  return (
    <div className="relative flex size-28 shrink-0 items-center justify-center md:size-32" aria-hidden="true">
      <svg viewBox="0 0 100 100" className="reticle-spin absolute inset-0 size-full text-cyan/70">
        <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
        <path d="M50 0v10M50 90v10M0 50h10M90 50h10" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <svg viewBox="0 0 100 100" className="absolute inset-3 text-foreground/20">
        <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="1" />
      </svg>
      <span className="glow-cyan font-mono text-3xl font-bold text-cyan md:text-4xl">{profile.handle}</span>
    </div>
  )
}

export default function HeroHUD() {
  const { play } = useHud()

  return (
    <section id="player" aria-labelledby="player-title" className="scroll-mt-20 px-4 pb-16 pt-28 md:px-6 md:pt-36">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col gap-6 lg:col-span-7">
          <p className="rise flex items-center gap-3 font-mono text-xs uppercase tracking-[0.3em] text-muted" style={{ '--i': 0 }}>
            <span className="pulse-dot size-2 rounded-full bg-cyan" aria-hidden="true" />
            Player_01 // Online — Available for contracts
          </p>

          <h1
            id="player-title"
            className="rise text-balance text-5xl font-bold leading-none tracking-tight text-foreground sm:text-6xl md:text-7xl"
            style={{ '--i': 1 }}
          >
            {profile.name}
          </h1>

          <p className="rise font-mono text-sm uppercase tracking-[0.2em] text-cyan md:text-base" style={{ '--i': 2 }}>
            <span className="text-muted">Class:</span> {profile.role}{' '}
            <span className="text-amber">[{profile.specialties.join(' · ')}]</span>
          </p>

          <p className="rise max-w-2xl text-pretty text-lg leading-relaxed text-foreground/80" style={{ '--i': 3 }}>
            {profile.summary}
          </p>

          <div className="rise flex flex-wrap gap-3" style={{ '--i': 4 }}>
            <a
              href="#contracts"
              onMouseEnter={() => play('hover')}
              onClick={() => play('click')}
              className="chamfer inline-flex items-center gap-2 bg-cyan px-6 py-3 font-mono text-sm font-bold uppercase tracking-wider text-background transition-transform hover:-translate-y-0.5"
            >
              <Target className="size-4" aria-hidden="true" />
              Select contract
            </a>
            <a
              href="#comms"
              onMouseEnter={() => play('hover')}
              onClick={() => play('click')}
              className="chamfer inline-flex items-center gap-2 border border-amber/70 px-6 py-3 font-mono text-sm font-bold uppercase tracking-wider text-amber transition-colors hover:bg-amber/10"
            >
              <Radio className="size-4" aria-hidden="true" />
              Open comms
            </a>
          </div>
        </div>

        <aside
          aria-label="Player card"
          className="rise brackets chamfer flex flex-col gap-6 border border-foreground/10 bg-surface/80 p-6 lg:col-span-5"
          style={{ '--i': 3 }}
        >
          <div className="flex items-center gap-5">
            <Reticle />
            <div className="flex min-w-0 flex-col gap-1">
              <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Player card</p>
              <p className="text-xl font-semibold text-foreground">{profile.name}</p>
              <p className="font-mono text-xs uppercase tracking-wider text-amber">LVL {yearsInField} · {profile.role}</p>
            </div>
          </div>

          <dl className="grid gap-4 border-t border-foreground/10 pt-5 font-mono text-sm">
            <div className="flex items-start gap-3">
              <dt className="flex w-24 shrink-0 items-center gap-2 text-[11px] uppercase tracking-wider text-muted">
                <MapPin className="size-4 text-cyan" aria-hidden="true" /> Base
              </dt>
              <dd className="text-foreground">{profile.location}</dd>
            </div>
            <div className="flex items-start gap-3">
              <dt className="flex w-24 shrink-0 items-center gap-2 text-[11px] uppercase tracking-wider text-muted">
                <Languages className="size-4 text-cyan" aria-hidden="true" /> Lang
              </dt>
              <dd className="flex flex-wrap gap-1.5">
                {profile.languages.map((lang) => (
                  <span key={lang} className="border border-foreground/15 px-2 py-0.5 text-xs text-foreground">
                    {lang}
                  </span>
                ))}
              </dd>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <dt className="flex w-24 shrink-0 items-center gap-2 text-[11px] uppercase tracking-wider text-muted">
                <Mail className="size-4 text-cyan" aria-hidden="true" /> Mail
              </dt>
              <dd className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2">
                <a href={`mailto:${profile.email}`} className="break-all text-foreground hover:text-cyan">
                  {profile.email}
                </a>
                <CopyButton value={profile.email} label="email address" />
              </dd>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <dt className="flex w-24 shrink-0 items-center gap-2 text-[11px] uppercase tracking-wider text-muted">
                <Phone className="size-4 text-cyan" aria-hidden="true" /> Call
              </dt>
              <dd className="flex flex-1 flex-wrap items-center justify-between gap-2">
                <a href={`tel:+91${profile.phone}`} className="text-foreground hover:text-cyan">
                  {profile.phone}
                </a>
                <CopyButton value={profile.phone} label="phone number" />
              </dd>
            </div>
          </dl>

          <ul className="grid grid-cols-3 gap-2 border-t border-foreground/10 pt-5">
            {profile.links.map((link) => (
              <li key={link.id}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => play('hover')}
                  className="chamfer-sm sweep flex flex-col gap-1 border border-foreground/10 bg-background px-3 py-2.5 transition-colors hover:border-cyan/60"
                >
                  <span className="flex items-center justify-between font-mono text-[10px] tracking-widest text-cyan">
                    {link.tag}
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </span>
                  <span className="text-sm text-foreground">{link.label}</span>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <dl className="mx-auto mt-12 grid max-w-7xl grid-cols-2 border border-foreground/10 bg-surface/50 md:grid-cols-4">
        {stats.map((stat, i) => (
          <div
            key={stat.label}
            className={`rise flex flex-col gap-1 p-5 ${i > 0 ? 'border-foreground/10 md:border-l' : ''} ${
              i % 2 === 1 ? 'border-l' : ''
            } ${i > 1 ? 'border-t md:border-t-0' : ''}`}
            style={{ '--i': 5 + i }}
          >
            <dt className="order-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">{stat.label}</dt>
            <dd className="order-1 font-mono text-3xl font-bold text-foreground">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
