import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import {
  CheckSquare, Repeat, Target, BookHeart, TrendingUp, Flame, ArrowRight, CircleDot,
} from 'lucide-react'
import StatCard from '../components/StatCard'
import { useData } from '../context/DataContext'
import { useSettings } from '../context/SettingsContext'
import { seriesFromDates, RANGE_LABEL } from '../lib/stats'
import { todayISO, fmtDate, timeAgo, deadlineStatus } from '../lib/utils'

const TONE = {
  danger: 'bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300',
  warn: 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300',
  success: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300',
  muted: 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300',
}

export default function Dashboard() {
  const { tasks, habits, goals, journal, activity } = useData()
  const { settings, t } = useSettings()
  const [range, setRange] = useState('day')
  const today = todayISO()

  const doneTasks = tasks.filter((x) => x.status === 'done')
  const todayTasks = tasks.filter((x) => x.due === today && x.status !== 'done')
  const habitsDoneToday = habits.filter((h) => (h.log?.[today] || 0) >= h.target).length
  const goalAvg = goals.length
    ? Math.round(goals.reduce((s, g) => s + Math.min(100, (g.current / g.target) * 100), 0) / goals.length)
    : 0

  // Chart: bajarilgan vazifalar seriyasi
  const taskSeries = seriesFromDates(doneTasks.map((x) => x.due || x.createdAt), range)

  // Donut: vazifalar holati
  const statusData = [
    { name: 'Bajarilgan', value: tasks.filter((x) => x.status === 'done').length, color: '#10b981' },
    { name: 'Jarayonda', value: tasks.filter((x) => x.status === 'in_progress').length, color: '#f59e0b' },
    { name: 'Yangi', value: tasks.filter((x) => x.status === 'todo').length, color: '#6366f1' },
  ]

  const hour = new Date().getHours()
  const greet = hour < 12 ? t('greet.morning') : hour < 18 ? t('greet.day') : t('greet.evening')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{greet}, {settings.name}! 👋</h1>
        <p className="text-slate-500 dark:text-slate-400">{fmtDate(today)} — {t('dash.subtitle')}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={CheckSquare} label="Bajarilgan vazifalar" value={doneTasks.length}
          sub={`${tasks.length} tadan`} gradient="from-brand-500 to-brand-600" />
        <StatCard icon={Repeat} label="Bugungi odatlar" value={`${habitsDoneToday}/${habits.length}`}
          sub="belgilangan" gradient="from-sky-500 to-cyan-600" />
        <StatCard icon={Target} label="Maqsadlar o'rtachasi" value={`${goalAvg}%`}
          sub={`${goals.length} ta maqsad`} gradient="from-violet-500 to-purple-600" />
        <StatCard icon={BookHeart} label="Kundalik yozuvlari" value={journal.length}
          sub="jami" gradient="from-orange-500 to-rose-500" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Area chart */}
        <div className="card p-5 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-semibold flex items-center gap-2"><TrendingUp size={18} className="text-brand-500" /> Bajarilgan vazifalar</h2>
              <p className="text-xs text-slate-400">Vaqt bo'yicha samaradorlik</p>
            </div>
            <div className="flex bg-slate-100 dark:bg-slate-700/50 rounded-xl p-1">
              {Object.keys(RANGE_LABEL).map((r) => (
                <button key={r} onClick={() => setRange(r)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                    range === r ? 'bg-white dark:bg-slate-800 shadow text-brand-600' : 'text-slate-500'
                  }`}>
                  {RANGE_LABEL[r]}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={taskSeries} margin={{ left: -20, right: 6, top: 6 }}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.2)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,.12)' }} />
              <Area type="monotone" dataKey="value" name="Vazifalar" stroke="#6366f1" strokeWidth={3} fill="url(#g1)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Donut */}
        <div className="card p-5">
          <h2 className="font-semibold flex items-center gap-2 mb-2"><CircleDot size={18} className="text-brand-500" /> Vazifalar holati</h2>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={3}>
                {statusData.map((s, i) => <Cell key={i} fill={s.color} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none' }} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's tasks */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Bugungi vazifalar</h2>
            <Link to="/vazifalar" className="text-sm text-brand-600 flex items-center gap-1 hover:gap-2 transition-all">
              Barchasi <ArrowRight size={15} />
            </Link>
          </div>
          <div className="space-y-2">
            {todayTasks.length === 0 && <p className="text-sm text-slate-400 py-4 text-center">Bugunga ochiq vazifa yo'q 🎉</p>}
            {todayTasks.slice(0, 5).map((task) => {
              const ds = deadlineStatus(task.due, task.status === 'done')
              return (
                <Link key={task.id} to={`/vazifalar/${task.id}`}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/40 transition">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{
                    background: task.priority === 'high' ? '#ef4444' : task.priority === 'medium' ? '#f59e0b' : '#22c55e',
                  }} />
                  <span className="flex-1 text-sm font-medium truncate">{task.title}</span>
                  <span className={`chip ${TONE[ds.tone]}`}>{ds.label}</span>
                </Link>
              )
            })}
          </div>
        </div>

        {/* Activity */}
        <div className="card p-5">
          <h2 className="font-semibold mb-3 flex items-center gap-2"><Flame size={18} className="text-orange-500" /> So'nggi faoliyat</h2>
          <div className="space-y-1">
            {activity.slice(0, 6).map((a) => (
              <div key={a.id} className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/40">
                <span className="w-2 h-2 mt-1.5 rounded-full bg-brand-500 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm">{a.text}</p>
                  <p className="text-[11px] text-slate-400">{timeAgo(a.at)}</p>
                </div>
              </div>
            ))}
            {activity.length === 0 && <p className="text-sm text-slate-400 py-4 text-center">Faoliyat yo'q</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
