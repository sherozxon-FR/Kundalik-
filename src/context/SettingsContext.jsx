import { createContext, useContext, useEffect, useState } from 'react'
import { local } from '../lib/storage'
import { applyAccent } from '../lib/accents'
import { translator } from '../lib/i18n'

const SettingsCtx = createContext(null)

const DEFAULTS = { name: 'Talaba', accent: 'indigo', lang: 'uz', startPage: '/' }

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => ({ ...DEFAULTS, ...local.get('settings', {}) }))

  // Accent'ni qo'llash
  useEffect(() => { applyAccent(settings.accent) }, [settings.accent])
  // Saqlash
  useEffect(() => { local.set('settings', settings) }, [settings])

  const update = (patch) => setSettings((s) => ({ ...s, ...patch }))
  const t = translator(settings.lang)
  const initial = (settings.name || 'T').trim().charAt(0).toUpperCase() || 'T'

  return (
    <SettingsCtx.Provider value={{ settings, update, t, initial }}>
      {children}
    </SettingsCtx.Provider>
  )
}
export const useSettings = () => useContext(SettingsCtx)
