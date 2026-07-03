import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import {
  Palette, Sun, Moon, Languages, Home, Download, Upload, RotateCcw, Check, User,
} from 'lucide-react'
import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import { useTheme } from '../context/ThemeContext'
import { useSettings } from '../context/SettingsContext'
import { useData } from '../context/DataContext'
import { ACCENTS } from '../lib/accents'

const PAGES = [
  { to: '/', key: 'nav.dashboard' }, { to: '/vazifalar', key: 'nav.tasks' },
  { to: '/odatlar', key: 'nav.habits' }, { to: '/kundalik', key: 'nav.journal' },
  { to: '/maqsadlar', key: 'nav.goals' }, { to: '/statistika', key: 'nav.stats' },
]

function Section({ icon: Icon, title, children }) {
  return (
    <div className="card p-5">
      <h2 className="font-semibold flex items-center gap-2 mb-4"><Icon size={18} className="text-brand-500" /> {title}</h2>
      {children}
    </div>
  )
}

export default function Settings() {
  const { theme, toggle } = useTheme()
  const { settings, update, t } = useSettings()
  const { db } = useData()
  const navigate = useNavigate()
  const [resetOpen, setResetOpen] = useState(false)

  const exportData = () => {
    const blob = new Blob([db.exportJSON()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `rivojlanish-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click()
    URL.revokeObjectURL(url); toast.success('Zaxira yuklandi')
  }
  const importData = (e) => {
    const file = e.target.files?.[0]; if (!file) return
    const reader = new FileReader()
    reader.onload = () => { try { db.importJSON(reader.result); toast.success('Import qilindi') } catch { toast.error('Fayl xato') } }
    reader.readAsText(file); e.target.value = ''
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('settings.title')}</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">{t('settings.sub')}</p>
      </div>

      {/* Appearance */}
      <Section icon={Palette} title={t('settings.appearance')}>
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{t('settings.theme')}</span>
            <div className="flex bg-slate-100 dark:bg-slate-700/50 rounded-xl p-1">
              <button onClick={() => theme === 'dark' && toggle()} className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 ${theme === 'light' ? 'bg-white dark:bg-slate-800 shadow text-brand-600' : 'text-slate-500'}`}><Sun size={14} /> {t('settings.light')}</button>
              <button onClick={() => theme === 'light' && toggle()} className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 ${theme === 'dark' ? 'bg-white dark:bg-slate-800 shadow text-brand-600' : 'text-slate-500'}`}><Moon size={14} /> {t('settings.dark')}</button>
            </div>
          </div>
          <div>
            <span className="text-sm font-medium">{t('settings.accent')}</span>
            <div className="flex flex-wrap gap-2.5 mt-2">
              {Object.entries(ACCENTS).map(([key, a]) => (
                <button key={key} onClick={() => update({ accent: key })} title={a.label}
                  className={`w-10 h-10 rounded-full grid place-items-center transition ${settings.accent === key ? 'ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-800' : ''}`}
                  style={{ background: a.hex }}>
                  {settings.accent === key && <Check size={18} className="text-white" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* Language + start page */}
      <Section icon={Languages} title={t('settings.lang')}>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <span className="text-sm font-medium">{t('settings.lang')}</span>
            <div className="flex gap-2 mt-2">
              {[['uz', "O'zbek"], ['en', 'English']].map(([code, label]) => (
                <button key={code} onClick={() => update({ lang: code })}
                  className={`btn flex-1 ${settings.lang === code ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>{label}</button>
              ))}
            </div>
          </div>
          <div>
            <span className="text-sm font-medium flex items-center gap-1"><Home size={14} /> {t('settings.startPage')}</span>
            <select className="input mt-2" value={settings.startPage} onChange={(e) => update({ startPage: e.target.value })}>
              {PAGES.map((p) => <option key={p.to} value={p.to}>{t(p.key)}</option>)}
            </select>
          </div>
        </div>
      </Section>

      {/* Profile shortcut */}
      <Section icon={User} title={t('nav.profile')}>
        <button className="btn-ghost border border-slate-200 dark:border-slate-700" onClick={() => navigate('/profil')}>
          <User size={16} /> {t('profile.edit')}
        </button>
      </Section>

      {/* Data */}
      <Section icon={Download} title={t('settings.data')}>
        <p className="text-sm text-slate-400 mb-4">{t('settings.dataSub')}</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost border border-slate-200 dark:border-slate-700" onClick={exportData}><Download size={16} /> {t('settings.export')}</button>
          <label className="btn-ghost border border-slate-200 dark:border-slate-700 cursor-pointer">
            <Upload size={16} /> {t('settings.import')}
            <input type="file" accept="application/json" className="hidden" onChange={importData} />
          </label>
          <button className="btn-ghost border border-rose-200 dark:border-rose-800 text-rose-600" onClick={() => setResetOpen(true)}><RotateCcw size={16} /> {t('settings.reset')}</button>
        </div>
      </Section>

      <ConfirmDialog open={resetOpen} onClose={() => setResetOpen(false)} onConfirm={() => { db.resetAll(); toast.success('Tiklandi') }}
        title={t('settings.reset')} confirmText="OK"
        message="Barcha vazifa, odat, kundalik va maqsadlar namuna ma'lumotlar bilan almashtiriladi. Davom etasizmi?" />
    </div>
  )
}
