import { profile } from '../data/portfolioData'

export default function Footer() {
  return (
    <footer className="border-t border-foreground/10 px-4 py-8 md:px-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 font-mono text-xs uppercase tracking-[0.2em] text-muted md:flex-row md:items-center md:justify-between">
        <p>
          © {new Date().getFullYear()} {profile.name} <span className="text-cyan">{'//'}</span> {profile.role}
        </p>
        <ul className="flex flex-wrap gap-4">
          {profile.links.map((link) => (
            <li key={link.id}>
              <a href={link.url} target="_blank" rel="noopener noreferrer" className="hover:text-cyan">
                {link.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
