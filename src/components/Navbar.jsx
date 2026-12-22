import { useEffect, useState } from 'react'
import { Crosshair, Menu, Volume2, VolumeX, X, Zap, ZapOff } from 'lucide-react'
import { navLinks, profile } from '../data/portfolioData'
import { useHud } from '../context/hud'

function HudToggle({ pressed, onClick, onLabel, offLabel, OnIcon, OffIcon, title }) {
  const Icon = pressed ? OnIcon : OffIcon
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      title={title}
      className={`chamfer-sm flex items-center gap-2 border px-2.5 py-2 font-mono text-[11px] uppercase tracking-wider transition-colors ${
        pressed ? 'border-amber/60 text-amber' : 'border-foreground/15 text-muted hover:text-foreground'
      }`}
    >
      <Icon className="size-4" aria-hidden="true" />
      <span className="hidden xl:inline">{pressed ? onLabel : offLabel}</span>
      <span className="sr-only xl:hidden">{title}</span>
    </button>
  )
}

export default function Navbar() {
  const { reducedMotion, toggleReducedMotion, soundOn, toggleSound, play } = useHud()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(navLinks[0].id)

  useEffect(() => {
    const sections = navLinks.map((l) => document.getElementById(l.id)).filter(Boolean)
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    sections.forEach((s) => observer.observe(s))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const linkClass = (id) =>
    `relative px-3 py-2 font-mono text-xs uppercase tracking-[0.2em] transition-colors ${
      active === id ? 'text-cyan' : 'text-muted hover:text-foreground'
    }`

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-foreground/10 bg-background/85 backdrop-blur-md">
      <nav aria-label="Primary" className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
        <a
          href="#player"
          className="flex items-center gap-2 font-mono text-sm font-bold uppercase tracking-[0.2em] text-foreground"
          onClick={() => play('click')}
        >
          <Crosshair className="size-5 text-cyan" aria-hidden="true" />
          <span>
            {profile.handle}
            <span className="text-cyan">{'//'}</span>HUD
          </span>
        </a>

        <ul className="hidden items-center lg:flex">
          {navLinks.map((link) => (
            <li key={link.id}>
              <a
                href={`#${link.id}`}
                className={linkClass(link.id)}
                aria-current={active === link.id ? 'true' : undefined}
                onMouseEnter={() => play('hover')}
                onClick={() => play('click')}
              >
                {active === link.id ? (
                  <span aria-hidden="true" className="absolute inset-x-3 -bottom-[13px] h-0.5 bg-cyan" />
                ) : null}
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <HudToggle
            pressed={reducedMotion}
            onClick={() => {
              toggleReducedMotion()
              play('click')
            }}
            onLabel="Motion: Reduced"
            offLabel="Motion: Full"
            OnIcon={ZapOff}
            OffIcon={Zap}
            title="Reduce motion"
          />
          <HudToggle
            pressed={soundOn}
            onClick={toggleSound}
            onLabel="SFX: On"
            offLabel="SFX: Muted"
            OnIcon={Volume2}
            OffIcon={VolumeX}
            title="Interface sound effects"
          />
          <button
            type="button"
            className="chamfer-sm flex items-center border border-foreground/15 p-2 text-foreground lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => {
              setOpen((v) => !v)
              play('click')
            }}
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          </button>
        </div>
      </nav>

      <div
        id="mobile-menu"
        hidden={!open}
        className="border-t border-foreground/10 bg-background/95 lg:hidden"
      >
        <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-1 px-4 py-4 sm:grid-cols-3">
          {navLinks.map((link) => (
            <li key={link.id}>
              <a
                href={`#${link.id}`}
                onClick={() => {
                  setOpen(false)
                  play('click')
                }}
                className={`chamfer-sm flex border px-3 py-3 font-mono text-xs uppercase tracking-[0.2em] ${
                  active === link.id ? 'border-cyan/60 text-cyan' : 'border-foreground/10 text-muted'
                }`}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  )
}
