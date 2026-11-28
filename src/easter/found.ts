import { useEffect, useState } from 'react'
import type { Localized } from '../content'
import { storage } from '../storage'

const L = (en: string, es: string): Localized => ({ en, es })

/** Every easter egg, with its name once found and a vague hint while it is still hidden. */
export const EGGS = [
  { id: 'rsod', name: L('Bad luck: the red screen', 'Mala suerte: la pantalla roja'), hint: L('Some visits fail to load…', 'Algunas visitas no terminan de cargar…') },
  { id: 'konami', name: L('Secret memory card', 'Memory card secreta'), hint: L('Gamers know the code (arrows only)', 'Los gamers saben el código (solo flechas)') },
  { id: 'version', name: L('Developer mode', 'Modo desarrollador'), hint: L('Version info hides something', 'La información de versión esconde algo') },
] as const
export type EggId = (typeof EGGS)[number]['id']

const KEY = 'eggs'

export function foundEggs(): EggId[] {
  try {
    const v: unknown = JSON.parse(storage.get(KEY) ?? '[]')
    return Array.isArray(v) ? v.filter((x): x is EggId => EGGS.some((e) => e.id === x)) : []
  } catch {
    return []
  }
}

/** Remembers an egg as found (once) and tells the page so the counter updates. */
export function markFound(id: EggId): void {
  const found = foundEggs()
  if (found.includes(id)) return
  storage.set(KEY, JSON.stringify([...found, id]))
  window.dispatchEvent(new Event('eggs-change'))
}

/** The found eggs, kept up to date. */
export function useEggs(): EggId[] {
  const [found, setFound] = useState(foundEggs)
  useEffect(() => {
    const update = () => setFound(foundEggs())
    window.addEventListener('eggs-change', update)
    return () => window.removeEventListener('eggs-change', update)
  }, [])
  return found
}
