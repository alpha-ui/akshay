import { Suspense, lazy, useCallback, useMemo, useRef, useState } from 'react'
import { ChevronRight, Filter, RotateCcw } from 'lucide-react'
import { industryFilters, projects, stackFilters } from '../data/portfolioData'
import { useHud } from '../context/hud'
import SectionHeader from './ui/SectionHeader'

const ProjectDossierModal = lazy(() => import('./ProjectDossierModal'))

const matches = (project, stack, industry) =>
  (stack === 'All' || project.stack === stack) && (industry === 'All' || project.industry === industry)

function FilterGroup({ label, options, value, onChange, countFor }) {
  const { play } = useHud()
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
        <Filter className="size-3.5 text-cyan" aria-hidden="true" />
        {label}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = value === option
          const count = countFor(option)
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              onMouseEnter={() => play('hover')}
              onClick={() => {
                play('click')
                onChange(option)
              }}
              className={`chamfer-sm flex items-center gap-2 border px-3 py-1.5 font-mono text-xs transition-colors ${
                selected
                  ? 'border-cyan bg-cyan/10 text-cyan'
                  : count === 0
                    ? 'border-foreground/10 text-muted/60'
                    : 'border-foreground/15 text-foreground/80 hover:border-foreground/40 hover:text-foreground'
              }`}
            >
              {option}
              <span className={`text-[10px] ${selected ? 'text-cyan' : 'text-muted'}`}>{count}</span>
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

function ProjectCard({ project, tabIndex, onOpen, onFocus, cardRef }) {
  const { play } = useHud()
  return (
    <button
      ref={cardRef}
      type="button"
      tabIndex={tabIndex}
      onFocus={onFocus}
      onMouseEnter={() => play('hover')}
      onClick={onOpen}
      aria-haspopup="dialog"
      className="group brackets sweep chamfer flex h-full w-full flex-col gap-5 border border-foreground/10 bg-surface/80 p-5 text-left transition-[transform,border-color,background-color] duration-200 [--bracket:transparent] hover:-translate-y-1 hover:border-cyan/50 hover:bg-surface hover:[--bracket:var(--color-cyan)] focus-visible:-translate-y-1 focus-visible:[--bracket:var(--color-cyan)]"
    >
      <div className="flex items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-widest">
        <span className="text-muted">{project.code}</span>
        <span className="border border-amber/40 px-2 py-0.5 text-amber">{project.stackLabel}</span>
      </div>
      <div className="flex flex-1 flex-col gap-2">
        <h3 className="break-words text-xl font-semibold text-foreground transition-colors group-hover:text-cyan">
          {project.domain}
        </h3>
        <p className="text-sm leading-relaxed text-muted">{project.description}</p>
      </div>
      <div className="flex items-center justify-between border-t border-foreground/10 pt-4 font-mono text-[11px] uppercase tracking-wider">
        <span className="text-foreground/70">{project.industry}</span>
        <span className="flex items-center gap-1 text-cyan">
          Dossier
          <ChevronRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </span>
      </div>
    </button>
  )
}

export default function LoadoutProjects() {
  const { play } = useHud()
  const [stack, setStack] = useState('All')
  const [industry, setIndustry] = useState('All')
  const [activeIndex, setActiveIndex] = useState(0)
  const [openId, setOpenId] = useState(null)
  const gridRef = useRef(null)
  const cardRefs = useRef(new Map())

  const filtered = useMemo(() => projects.filter((p) => matches(p, stack, industry)), [stack, industry])
  const safeActive = Math.min(activeIndex, Math.max(filtered.length - 1, 0))
  const openIndex = filtered.findIndex((p) => p.id === openId)

  const focusCard = (index) => {
    const project = filtered[index]
    if (!project) return
    setActiveIndex(index)
    cardRefs.current.get(project.id)?.focus()
  }

  const handleGridKeyDown = (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) return
    const columns = gridRef.current
      ? getComputedStyle(gridRef.current).gridTemplateColumns.split(' ').filter(Boolean).length
      : 1
    const last = filtered.length - 1
    const moves = {
      ArrowLeft: safeActive - 1,
      ArrowRight: safeActive + 1,
      ArrowUp: safeActive - columns,
      ArrowDown: safeActive + columns,
      Home: 0,
      End: last,
    }
    const next = moves[e.key]
    if (next < 0 || next > last) return
    e.preventDefault()
    play('hover')
    focusCard(next)
  }

  const openProject = (project, index) => {
    play('open')
    setActiveIndex(index)
    setOpenId(project.id)
  }

  const step = useCallback(
    (delta) => {
      if (openIndex === -1) return
      const nextIndex = (openIndex + delta + filtered.length) % filtered.length
      play('click')
      setOpenId(filtered[nextIndex].id)
      setActiveIndex(nextIndex)
    },
    [openIndex, filtered, play],
  )

  const closeModal = useCallback(() => {
    const id = openId
    setOpenId(null)
    requestAnimationFrame(() => cardRefs.current.get(id)?.focus())
  }, [openId])

  const resetFilters = () => {
    setStack('All')
    setIndustry('All')
    setActiveIndex(0)
    play('click')
  }

  return (
    <section id="contracts" aria-labelledby="contracts-title" className="scroll-mt-20 px-4 py-20 md:px-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-10">
        <SectionHeader
          id="contracts-title"
          code="SYS.CONTRACT_SELECT"
          title="Contract loadout"
          description="Every site shipped to date. Filter by tech stack or industry, move with arrow keys, and press Enter to open the mission dossier."
          aside={
            <p className="font-mono text-sm text-muted" aria-live="polite">
              <span className="text-2xl font-bold text-cyan">{String(filtered.length).padStart(2, '0')}</span>
              <span> / {String(projects.length).padStart(2, '0')} contracts</span>
            </p>
          }
        />

        <div className="grid gap-6 border border-foreground/10 bg-surface/40 p-5 md:grid-cols-2 md:p-6">
          <FilterGroup
            label="Tech stack"
            options={stackFilters}
            value={stack}
            onChange={(v) => {
              setStack(v)
              setActiveIndex(0)
            }}
            countFor={(option) => projects.filter((p) => matches(p, option, industry)).length}
          />
          <FilterGroup
            label="Industry"
            options={industryFilters}
            value={industry}
            onChange={(v) => {
              setIndustry(v)
              setActiveIndex(0)
            }}
            countFor={(option) => projects.filter((p) => matches(p, stack, option)).length}
          />
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-4 border border-dashed border-foreground/20 px-6 py-16 text-center">
            <p className="font-mono text-sm uppercase tracking-widest text-amber">No contracts match this loadout</p>
            <button
              type="button"
              onClick={resetFilters}
              className="chamfer-sm inline-flex items-center gap-2 border border-cyan px-4 py-2 font-mono text-xs uppercase tracking-wider text-cyan hover:bg-cyan/10"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Reset filters
            </button>
          </div>
        ) : (
          <ul
            ref={gridRef}
            aria-label="Projects"
            onKeyDown={handleGridKeyDown}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filtered.map((project, index) => (
              <li key={project.id}>
                <ProjectCard
                  project={project}
                  tabIndex={index === safeActive ? 0 : -1}
                  onFocus={() => setActiveIndex(index)}
                  onOpen={() => openProject(project, index)}
                  cardRef={(el) => {
                    if (el) cardRefs.current.set(project.id, el)
                    else cardRefs.current.delete(project.id)
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      {openIndex !== -1 ? (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 font-mono text-xs uppercase tracking-[0.3em] text-cyan">
              <span className="caret">Decrypting dossier</span>
            </div>
          }
        >
          <ProjectDossierModal
            project={filtered[openIndex]}
            index={openIndex}
            total={filtered.length}
            onClose={closeModal}
            onPrev={() => step(-1)}
            onNext={() => step(1)}
          />
        </Suspense>
      ) : null}
    </section>
  )
}
