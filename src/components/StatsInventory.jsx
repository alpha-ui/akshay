import { Code2, Cpu, Package } from 'lucide-react'
import { skills } from '../data/portfolioData'
import { useHud } from '../context/hud'
import SectionHeader from './ui/SectionHeader'

const MAX_LEVEL = 5

function StatBar({ name, level, tier }) {
  return (
    <li className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3 font-mono text-sm">
        <span className="text-foreground">{name}</span>
        <span className={`text-[11px] uppercase tracking-wider ${level >= 4 ? 'text-cyan' : level <= 1 ? 'text-amber' : 'text-muted'}`}>
          {tier}
        </span>
      </div>
      <div
        role="meter"
        aria-label={`${name} proficiency`}
        aria-valuemin={0}
        aria-valuemax={MAX_LEVEL}
        aria-valuenow={level}
        aria-valuetext={`${tier}, ${level} of ${MAX_LEVEL}`}
        className="grid grid-cols-5 gap-1"
      >
        {Array.from({ length: MAX_LEVEL }, (_, i) => (
          <span
            key={i}
            className={`h-2 -skew-x-12 ${
              i < level
                ? level <= 1
                  ? 'bg-amber shadow-[0_0_8px_rgb(255_176_32/0.5)]'
                  : 'bg-cyan shadow-[0_0_8px_rgb(0_229_255/0.45)]'
                : 'bg-foreground/10'
            }`}
          />
        ))}
      </div>
    </li>
  )
}

function Panel({ icon: Icon, title, meta, children, className = '' }) {
  return (
    <div className={`brackets chamfer flex flex-col gap-6 border border-foreground/10 bg-surface/80 p-6 ${className}`}>
      <div className="flex items-center justify-between gap-3 border-b border-foreground/10 pb-4">
        <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-foreground">
          <Icon className="size-4 text-cyan" aria-hidden="true" />
          {title}
        </h3>
        <span className="font-mono text-[11px] uppercase tracking-wider text-muted">{meta}</span>
      </div>
      {children}
    </div>
  )
}

export default function StatsInventory() {
  const { play } = useHud()
  const softwareCount = skills.software.reduce((n, g) => n + g.items.length, 0)

  return (
    <section id="inventory" aria-labelledby="inventory-title" className="scroll-mt-20 px-4 py-20 md:px-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-10">
        <SectionHeader
          id="inventory-title"
          code="SYS.INVENTORY"
          title="Stats & inventory"
          description="Equipped languages, core perks and the full software arsenal."
        />

        <div className="grid gap-4 lg:grid-cols-12">
          <Panel icon={Code2} title="Equip loadout" meta={`${skills.coding.length} slots`} className="lg:col-span-5">
            <ul className="flex flex-col gap-5">
              {skills.coding.map((s) => (
                <StatBar key={s.name} {...s} />
              ))}
            </ul>
          </Panel>

          <Panel icon={Cpu} title="Core perks" meta={`${skills.core.length} unlocked`} className="lg:col-span-7">
            <ul className="grid gap-2 sm:grid-cols-2">
              {skills.core.map((perk, i) => (
                <li
                  key={perk}
                  onMouseEnter={() => play('hover')}
                  className="chamfer-sm flex items-center gap-3 border border-foreground/10 bg-background px-3 py-2.5 text-sm text-foreground/90 transition-colors hover:border-cyan/50 hover:text-foreground"
                >
                  <span className="font-mono text-[10px] text-cyan" aria-hidden="true">
                    P{String(i + 1).padStart(2, '0')}
                  </span>
                  {perk}
                </li>
              ))}
            </ul>
          </Panel>

          <Panel icon={Package} title="Software arsenal" meta={`${softwareCount} items`} className="lg:col-span-12">
            <div className="grid gap-6 md:grid-cols-3">
              {skills.software.map((group) => (
                <div key={group.group} className="flex flex-col gap-3">
                  <h4 className="font-mono text-[11px] uppercase tracking-[0.2em] text-amber">{group.group}</h4>
                  <ul className="flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="border border-foreground/15 px-2.5 py-1 font-mono text-xs text-foreground/85"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </section>
  )
}
