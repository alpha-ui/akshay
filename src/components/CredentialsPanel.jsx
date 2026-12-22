import { useRef, useState } from 'react'
import { Award, BadgeCheck, GraduationCap, Medal, Trophy } from 'lucide-react'
import { credentials } from '../data/portfolioData'
import { useHud } from '../context/hud'
import SectionHeader from './ui/SectionHeader'

const ICONS = { trophy: Trophy, medal: Medal, badge: BadgeCheck, education: GraduationCap }

export default function CredentialsPanel() {
  const { play } = useHud()
  const [activeId, setActiveId] = useState(credentials[0].id)
  const tabRefs = useRef([])
  const active = credentials.find((c) => c.id === activeId)

  const select = (index) => {
    const tab = credentials[index]
    setActiveId(tab.id)
    tabRefs.current[index]?.focus()
    play('click')
  }

  const onKeyDown = (e, index) => {
    const last = credentials.length - 1
    const map = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowDown: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }
    if (!(e.key in map)) return
    e.preventDefault()
    select(map[e.key])
  }

  return (
    <section id="trophies" aria-labelledby="trophies-title" className="scroll-mt-20 px-4 py-20 md:px-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-10">
        <SectionHeader
          id="trophies-title"
          code="SYS.TROPHY_ROOM"
          title="Trophy room"
          description="Accomplishments, honors, certifications and training. Use arrow keys to switch cabinets."
        />

        <div className="grid gap-4 lg:grid-cols-12">
          <div
            role="tablist"
            aria-label="Credential categories"
            aria-orientation="vertical"
            className="flex gap-2 overflow-x-auto pb-1 lg:col-span-4 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {credentials.map((cat, i) => {
              const Icon = ICONS[cat.icon] ?? Award
              const selected = cat.id === activeId
              return (
                <button
                  key={cat.id}
                  ref={(el) => {
                    tabRefs.current[i] = el
                  }}
                  role="tab"
                  id={`tab-${cat.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${cat.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => select(i)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  onMouseEnter={() => play('hover')}
                  className={`chamfer-sm sweep flex shrink-0 items-center justify-between gap-4 border px-4 py-3.5 text-left transition-colors lg:w-full ${
                    selected
                      ? 'border-amber/70 bg-amber/10 text-amber'
                      : 'border-foreground/10 bg-surface/80 text-foreground/80 hover:border-foreground/30 hover:text-foreground'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="size-5" aria-hidden="true" />
                    <span className="whitespace-nowrap font-medium">{cat.label}</span>
                  </span>
                  <span className="font-mono text-xs">{String(cat.items.length).padStart(2, '0')}</span>
                </button>
              )
            })}
          </div>

          <div
            role="tabpanel"
            id={`panel-${active.id}`}
            aria-labelledby={`tab-${active.id}`}
            tabIndex={0}
            className="brackets brackets-amber chamfer border border-foreground/10 bg-surface/80 p-6 lg:col-span-8"
          >
            <ul key={active.id} className="grid gap-3 md:grid-cols-2">
              {active.items.map((item, i) => (
                <li
                  key={item.title}
                  className="rise flex items-start gap-3 border border-foreground/10 bg-background p-4"
                  style={{ '--i': i * 0.5 }}
                >
                  <span className="mt-0.5 font-mono text-[11px] text-amber" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="flex flex-col gap-1">
                    <span className="text-pretty leading-relaxed text-foreground">{item.title}</span>
                    {item.meta ? <span className="font-mono text-xs text-muted">{item.meta}</span> : null}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
