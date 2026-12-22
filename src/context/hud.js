import { createContext, useContext } from 'react'

export const HudContext = createContext(null)

export function useHud() {
  const ctx = useContext(HudContext)
  if (!ctx) throw new Error('useHud must be used inside HudProvider')
  return ctx
}
