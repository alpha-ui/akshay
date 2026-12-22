import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, Globe, Layers, Sparkles, Tag, X } from 'lucide-react'
import { useHud } from '../context/hud'

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

export default function ProjectDossierModal({ project, index, total, onClose, onPrev, onNext }) {
  const { reducedMotion, play } = useHud()
  const [visible, setVisible] = useState(false)
  const panelRef = useRef(null)
  const closeRef = useRef(null)
  const closingRef = useRef(false)

  useEffect(() => {
    const frame = requestAnimationFrame(() => setVisible(true))
    closeRef.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      cancelAnimationFrame(frame)
      document.body.style.overflow = previousOverflow
    }
  }, [])

  const requestClose = useCallback(() => {
    if (closingRef.current) return
    closingRef.current = true
    play('close')
    setVisible(false)
    window.setTimeout(onClose, reducedMotion ? 0 : 280)
  }, [onClose, play, reducedMotion])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        requestClose()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        onNext()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        onPrev()
      } else if (e.key === 'Tab' && panelRef.current) {
        const nodes = [...panelRef.current.querySelectorAll(FOCUSABLE)]
        if (nodes.length === 0) return
        const first = nodes[0]
        const last = nodes[nodes.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [requestClose, onNext, onPrev])

  const rows = [
    { icon: Globe, label: 'Site URL', value: project.domain, href: project.url },
    { icon: Layers, label: 'Stack', value: project.stackLabel },
    { icon: Tag, label: 'Category', value: `${project.industry} — ${project.description}` },
  ]

  return (
    <div className="fixed inset-0 z-50" role="presentation">
      <div
        aria-hidden="true"
        onClick={requestClose}
        className={`absolute inset-0 bg-background/75 backdrop-blur-sm transition-opacity duration-300 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dossier-title"
        className={`absolute inset-y-0 right-0 flex w-full max-w-xl flex-col border-l border-cyan/30 bg-surface transition-[transform,opacity] duration-300 ease-out ${
          visible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
        }`}
      >
        <header className="flex items-center justify-between gap-4 border-b border-foreground/10 px-6 py-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-cyan">
            Mission dossier <span className="text-muted">// {project.code}</span>
          </p>
          <button
            ref={closeRef}
            type="button"
            onClick={requestClose}
            className="chamfer-sm flex items-center gap-2 border border-foreground/15 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-muted hover:border-cyan hover:text-cyan"
          >
            <span>Esc</span>
            <X className="size-4" aria-hidden="true" />
            <span className="sr-only">Close dossier</span>
          </button>
        </header>

        <div key={project.id} className="rise flex flex-1 flex-col gap-8 overflow-y-auto px-6 py-8">
          <div className="flex flex-col gap-3">
            <p className="font-mono text-xs uppercase tracking-widest text-amber">{project.name}</p>
            <h2 id="dossier-title" className="glow-cyan break-words text-3xl font-bold text-foreground md:text-4xl">
              {project.domain}
            </h2>
            <p className="leading-relaxed text-muted">{project.description}</p>
          </div>

          <dl className="flex flex-col border border-foreground/10">
            {rows.map((row, i) => (
              <div
                key={row.label}
                className={`flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:gap-4 ${
                  i > 0 ? 'border-t border-foreground/10' : ''
                }`}
              >
                <dt className="flex w-32 shrink-0 items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted">
                  <row.icon className="size-4 text-cyan" aria-hidden="true" />
                  {row.label}
                </dt>
                <dd className="font-mono text-sm text-foreground">
                  {row.href ? (
                    <a href={row.href} target="_blank" rel="noopener noreferrer" className="underline decoration-cyan/50 underline-offset-4 hover:text-cyan">
                      {row.value}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    row.value
                  )}
                </dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-col gap-3">
            <h3 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
              <Sparkles className="size-4 text-amber" aria-hidden="true" />
              UX / UI highlights
            </h3>
            <ul className="flex flex-wrap gap-2">
              {project.highlights.map((h) => (
                <li key={h} className="chamfer-sm border border-cyan/40 bg-cyan/5 px-3 py-1.5 font-mono text-xs text-cyan">
                  {h}
                </li>
              ))}
            </ul>
          </div>

          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => play('click')}
            className="chamfer inline-flex items-center justify-center gap-2 self-start bg-cyan px-6 py-3 font-mono text-sm font-bold uppercase tracking-wider text-background transition-transform hover:-translate-y-0.5"
          >
            Launch site
            <ArrowUpRight className="size-4" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>

        <footer className="flex items-center justify-between gap-4 border-t border-foreground/10 px-6 py-4 font-mono text-xs uppercase tracking-wider">
          <button
            type="button"
            onClick={onPrev}
            className="flex items-center gap-1 text-muted hover:text-cyan"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            Prev
          </button>
          <span className="text-muted" aria-live="polite">
            <span className="text-foreground">{String(index + 1).padStart(2, '0')}</span> / {String(total).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={onNext}
            className="flex items-center gap-1 text-muted hover:text-cyan"
          >
            Next
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </footer>
      </aside>
    </div>
  )
}
