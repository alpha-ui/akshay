export default function SectionHeader({ id, code, title, description, aside }) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="flex flex-col gap-3">
        <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.3em] text-cyan">
          <span aria-hidden="true" className="h-px w-8 bg-cyan" />
          {code}
        </p>
        <h2 id={id} className="text-balance text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
          {title}
        </h2>
        {description ? <p className="max-w-2xl text-pretty leading-relaxed text-muted">{description}</p> : null}
      </div>
      {aside}
    </div>
  )
}
