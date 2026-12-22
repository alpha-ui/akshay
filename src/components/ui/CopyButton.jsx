import { useEffect, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { useHud } from '../../context/hud'

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  document.execCommand('copy')
  document.body.removeChild(area)
}

export default function CopyButton({ value, label, className = '' }) {
  const { play } = useHud()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), 1800)
    return () => window.clearTimeout(id)
  }, [copied])

  const handleCopy = async () => {
    try {
      await copyText(value)
      play('success')
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      onMouseEnter={() => play('hover')}
      className={`chamfer-sm inline-flex items-center gap-2 border border-foreground/15 bg-background px-3 py-2 font-mono text-xs uppercase tracking-wider transition-colors hover:border-cyan hover:text-cyan ${
        copied ? 'text-cyan' : 'text-foreground'
      } ${className}`}
    >
      {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
      <span>{copied ? 'Copied' : 'Copy'}</span>
      <span className="sr-only">{label}</span>
      <span className="sr-only" aria-live="polite">
        {copied ? `${label} copied to clipboard` : ''}
      </span>
    </button>
  )
}
