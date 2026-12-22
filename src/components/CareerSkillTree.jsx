import { useState } from 'react'
import { Briefcase, ChevronDown, MapPin } from 'lucide-react'
import { experience } from '../data/portfolioData'
import { useHud } from '../context/hud'
import SectionHeader from './ui/SectionHeader'

const NODE_Y = 40

const toMonths = (mmYYYY) => {
  const [m, y] = mmYYYY.split('/').map(Number)
  return y * 12 + (m - 1)
}

const formatDuration = (start, end) => {
  const total = toMonths(end) - toMonths(start) + 1
  const years = Math.floor(total / 12)
  const months = total % 12
  return [years ? `${years}Y` : null, months ? `${months}M` : null].filter(Boolean).join(' ')
}

function Connector({ isFirst, isLast, active }) {
  return (
    <svg aria-hidden="true" className="absolute inset-y-0 left-0 h-full w-12 overflow-visible">
      {!isFirst ? (
        <line x1="20" y1="0" x2="20" y2={NODE_Y} stroke="currentColor" strokeWidth="1.5" className="text-foreground/20" />
      ) : null}
      {!isLast ? (
        <line
          x1="20"
          y1={NODE_Y}
          x2="20"
          y2="100%"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          className="text-foreground/20"
        />
      ) : null}
      <path
        d={`M20 ${NODE_Y} H34 L40 ${NODE_Y - 6} H48`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className={`transition-colors duration-300 ${active ? 'text-cyan' : 'text-foreground/25'}`}
      />
    </svg>
  )
}

function QuestNode({ job, index, isFirst, isLast, expanded, onToggle }) {
  const { play } = useHud()
  const panelId = `quest-log-${job.id}`

  return (
    <li className="relative pb-8 pl-12 last:pb-0">
      <Connector isFirst={isFirst} isLast={isLast} active={expanded} />
      <span
        aria-hidden="true"
        style={{ top: NODE_Y - 7 }}
        className={`absolute left-[13px] size-3.5 rotate-45 border-2 transition-colors ${
          expanded ? 'border-cyan bg-cyan shadow-[0_0_12px_var(--color-cyan)]' : 'border-foreground/40 bg-background'
        }`}
      />

      <div
        className={`brackets chamfer border bg-surface/80 transition-colors ${
          expanded ? 'border-cyan/40' : 'border-foreground/10 [--bracket:transparent]'
        }`}
      >
        <h3>
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={panelId}
            onMouseEnter={() => play('hover')}
            onClick={() => {
              play(expanded ? 'close' : 'open')
              onToggle()
            }}
            className="flex w-full flex-col gap-3 p-5 text-left md:flex-row md:items-center md:justify-between md:p-6"
          >
            <span className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-amber">
                Campaign {String(index + 1).padStart(2, '0')} · {job.start} — {job.end}
              </span>
              <span className="text-xl font-semibold text-foreground md:text-2xl">{job.role}</span>
              <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                <span className="flex items-center gap-1.5">
                  <Briefcase className="size-4 text-cyan" aria-hidden="true" />
                  {job.company}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="size-4 text-cyan" aria-hidden="true" />
                  {job.location}
                </span>
              </span>
            </span>
            <span className="flex items-center gap-3 self-start font-mono text-xs uppercase tracking-wider md:self-center">
              <span className="border border-foreground/15 px-2 py-1 text-foreground">{formatDuration(job.start, job.end)}</span>
              <span className="flex items-center gap-1 text-cyan">
                {expanded ? 'Collapse log' : 'Mission log'}
                <ChevronDown
                  className={`size-4 transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </span>
            </span>
          </button>
        </h3>

        <div
          id={panelId}
          className={`grid transition-[grid-template-rows] duration-300 ease-out ${
            expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
          }`}
        >
          <div className="overflow-hidden" inert={expanded ? undefined : ''}>
            <ol className="flex flex-col gap-3 border-t border-foreground/10 px-5 py-5 md:px-6">
              {job.logs.map((log, i) => (
                <li key={log} className="flex gap-3 font-mono text-sm leading-relaxed text-foreground/85">
                  <span className="shrink-0 text-cyan" aria-hidden="true">
                    [{String(i + 1).padStart(2, '0')}]
                  </span>
                  <span>{log}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </li>
  )
}

export default function CareerSkillTree() {
  const [expanded, setExpanded] = useState(() => new Set([experience[0].id]))

  const toggle = (id) =>
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <section id="quest" aria-labelledby="quest-title" className="scroll-mt-20 px-4 py-20 md:px-6">
      <div className="mx-auto flex max-w-5xl flex-col gap-10">
        <SectionHeader
          id="quest-title"
          code="SYS.CAREER_QUEST"
          title="Career quest line"
          description="Campaigns completed so far, newest first. Expand a node to read its mission log."
        />
        <ol className="flex flex-col">
          {experience.map((job, i) => (
            <QuestNode
              key={job.id}
              job={job}
              index={experience.length - 1 - i}
              isFirst={i === 0}
              isLast={i === experience.length - 1}
              expanded={expanded.has(job.id)}
              onToggle={() => toggle(job.id)}
            />
          ))}
        </ol>
      </div>
    </section>
  )
}
