import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { playTone, unlockAudio } from '../lib/sound'
import { HudContext } from './hud'

const MOTION_KEY = 'hud:reduced-motion'

function getInitialReducedMotion() {
  if (typeof window === 'undefined') return false
  const stored = window.localStorage.getItem(MOTION_KEY)
  if (stored !== null) return stored === '1'
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function HudProvider({ children }) {
  const [reducedMotion, setReducedMotion] = useState(getInitialReducedMotion)
  const [soundOn, setSoundOn] = useState(false)
  const lastHoverRef = useRef(0)

  useEffect(() => {
    document.documentElement.dataset.motion = reducedMotion ? 'reduced' : 'full'
  }, [reducedMotion])

  const toggleReducedMotion = useCallback(() => {
    const next = !reducedMotion
    window.localStorage.setItem(MOTION_KEY, next ? '1' : '0')
    setReducedMotion(next)
  }, [reducedMotion])

  const toggleSound = useCallback(() => {
    if (!soundOn) {
      unlockAudio()
      playTone('success')
    }
    setSoundOn(!soundOn)
  }, [soundOn])

  const play = useCallback(
    (type = 'click') => {
      if (!soundOn) return
      if (type === 'hover') {
        const now = performance.now()
        if (now - lastHoverRef.current < 70) return
        lastHoverRef.current = now
      }
      playTone(type)
    },
    [soundOn],
  )

  const value = useMemo(
    () => ({ reducedMotion, toggleReducedMotion, soundOn, toggleSound, play }),
    [reducedMotion, toggleReducedMotion, soundOn, toggleSound, play],
  )

  return <HudContext.Provider value={value}>{children}</HudContext.Provider>
}
