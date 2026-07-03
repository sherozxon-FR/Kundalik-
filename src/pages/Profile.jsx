import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Pencil, CheckSquare, Repeat, BookHeart, Target, Settings, Check, X } from 'lucide-react'
import { useSettings } from '../context/SettingsContext'
import { useData } from '../context/DataContext'
import { fmtDate } from '../lib/utils'

export default function Profile() {
  const { settings, update, t, initial } = useSettings()
  const { tasks, habits, journal, goals } = useData()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(settings.name)

  const save = () => {
    const v = name.trim() || 'Talaba'
    update({ name: v }); setName(v); setEditing(false); toast.success('Saqlandi')
  }

  const doneTasks = tasks.filter((x) => x.status === 'done').length
  const stats = [
    { icon: CheckSquare, label: t('nav.tasks'), value: `${doneTasks}/${tasks.length}`, color: 'text-brand-600' },
    { icon: Repeat, label: t('nav.habits'), value: habits.length, color: 'text-sky-600' },
    { icon: BookHeart, label: t('nav.journal'), value: journal.length, color: 'text-orange-600' },
    { icon: Target, label: t('nav.goals'), value: goals.length, color: 'text-violet-600' },
  ]

  // A'zolik sanasi — eng eski yozuv createdAt
  const all = [...tasks, ...habits, ...journal, ...goals].map((x) => x.createdAt).filter(Boolean).sort()
  const since = all[0] ? fmtDate(all[0]) : fmtDate(new Date().toISOString())

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('profile.title')}</h1>
        <Link to="/sozlamalar" className="btn-ghost border border-slate-200 dark:border-slate-700"><Settings size={16} /> {t('nav.settings')}</Link>
      </div>

      {/* Header card */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-brand-500 to-brand-700 text-white grid place-items-center text-4xl font-bold shadow-soft">
            {initial}
          </div>
          <div className="flex-1 text-center sm:text-left w-full">
            {editing ? (
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <input className="input max-w-xs" value={name} onChange={(e) => setName(e.target.value)} autoFocus onKeyDown={(e) => e.key === 'Enter' && save()} />
                <button className="btn-primary !px-3" onClick={save}><Check size={16} /></button>
                <button className="btn-ghost !px-3" onClick={() => { setName(settings.name); setEditing(false) }}><X size={16} /></button>
              </div>
            ) : (
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <h2 className="text-2xl font-bold">{settings.name}</h2>
                <button className="btn-ghost !p-1.5" onClick={() => setEditing(true)}><Pencil size={15} /></button>
              </div>
            )}
            <p className="text-sm text-slate-400 mt-1">{t('profile.member')}: {since}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div>
        <h3 className="font-semibold mb-3">{t('profile.stats')}</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="card p-5">
              <s.icon size={22} className={s.color} />
              <p className="text-2xl font-bold mt-2">{s.value}</p>
              <p className="text-sm text-slate-400">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
