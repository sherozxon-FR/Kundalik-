import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, CheckSquare, Repeat, BookHeart, Target, BarChart3, Settings,
  Moon, Sun, Menu, X, Sparkles, Bell,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useData } from '../context/DataContext'
import { useSettings } from '../context/SettingsContext'
import { timeAgo } from '../lib/utils'
import GlobalSearch from './GlobalSearch'

const NAV = [
  { to: '/', key: 'nav.dashboard', icon: LayoutDashboard, end: true },
  { to: '/vazifalar', key: 'nav.tasks', icon: CheckSquare },
  { to: '/odatlar', key: 'nav.habits', icon: Repeat },
  { to: '/kundalik', key: 'nav.journal', icon: BookHeart },
  { to: '/maqsadlar', key: 'nav.goals', icon: Target },
  { to: '/statistika', key: 'nav.stats', icon: BarChart3 },
  { to: '/sozlamalar', key: 'nav.settings', icon: Settings },
]

function NavItems({ onClick, t }) {
  return (
    <nav className="flex flex-col gap-1 px-3">
      {NAV.map((n) => (
        <NavLink key={n.to} to={n.to} end={n.end} onClick={onClick}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
              isActive
                ? 'bg-brand-600 text-white shadow-soft'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60'
            }`
          }>
          <n.icon size={19} />
          {t(n.key)}
        </NavLink>
      ))}
    </nav>
  )
}

function Brand({ t }) {
  return (
    <div className="flex items-center gap-2.5 px-5 h-16">
      <div className="p-2 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white">
        <Sparkles size={18} />
      </div>
      <div>
        <p className="font-bold text-slate-800 dark:text-white leading-none">Rivojlanish</p>
        <p className="text-[11px] text-slate-400">{t('brand.tagline')}</p>
      </div>
    </div>
  )
}

export default function Layout({ children }) {
  const { theme, toggle } = useTheme()
  const { activity } = useData()
  const { t, initial } = useSettings()
  const [drawer, setDrawer] = useState(false)
  const [notif, setNotif] = useState(false)
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col fixed inset-y-0 left-0 w-64 border-r border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-800/40">
        <Brand t={t} />
        <div className="mt-2 flex-1"><NavItems t={t} /></div>
        <div className="p-4 text-[11px] text-slate-400 border-t border-slate-100 dark:border-slate-800">© 2026 Rivojlanish</div>
      </aside>

      {/* Mobile drawer */}
      {drawer && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white dark:bg-slate-800 shadow-xl animate-fade-in flex flex-col">
            <div className="flex items-center justify-between pr-3">
              <Brand t={t} />
              <button className="btn-ghost !p-2" onClick={() => setDrawer(false)}><X size={20} /></button>
            </div>
            <div className="mt-2"><NavItems t={t} onClick={() => setDrawer(false)} /></div>
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 h-16 flex items-center gap-3 px-4 sm:px-6 bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-slate-100 dark:border-slate-800">
          <button className="lg:hidden btn-ghost !p-2" onClick={() => setDrawer(true)} aria-label="Menyu"><Menu size={22} /></button>

          <div className="flex items-center gap-2 flex-1 max-w-md"><GlobalSearch /></div>

          <div className="relative">
            <button className="btn-ghost !p-2 relative" onClick={() => setNotif((v) => !v)} aria-label="Bildirishnomalar">
              <Bell size={20} />
              {activity.length > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />}
            </button>
            {notif && (
              <div className="absolute right-0 mt-2 w-72 card p-2 animate-scale-in z-40">
                <p className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase">So'nggi faoliyat</p>
                <div className="max-h-72 overflow-y-auto">
                  {activity.slice(0, 8).map((a) => (
                    <div key={a.id} className="px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700/50">
                      <p className="text-sm">{a.text}</p>
                      <p className="text-[11px] text-slate-400">{timeAgo(a.at)}</p>
                    </div>
                  ))}
                  {activity.length === 0 && <p className="px-3 py-4 text-sm text-slate-400">Bo'sh</p>}
                </div>
              </div>
            )}
          </div>

          <button className="btn-ghost !p-2" onClick={toggle} aria-label="Tema">
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <button onClick={() => navigate('/profil')} title={t('nav.profile')}
            className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white grid place-items-center font-semibold text-sm">
            {initial}
          </button>
        </header>

        <main className="p-4 sm:p-6 max-w-7xl mx-auto animate-fade-in">{children}</main>
      </div>
    </div>
  )
}
