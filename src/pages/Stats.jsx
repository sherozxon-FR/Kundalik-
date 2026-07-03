import { useState } from 'react'
import toast from 'react-hot-toast'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, RadialBarChart, RadialBar,
  ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend,
} from 'recharts'
import { BarChart3, Download, Upload, RotateCcw, Smile, Repeat, PieChart as PieIcon } from 'lucide-react'
import ConfirmDialog from '../components/ConfirmDialog'
import { useData } from '../context/DataContext'
import { useSettings } from '../context/SettingsContext'
import { seriesFromDates, RANGE_LABEL, buildBuckets } from '../lib/stats'
import { isoDaysAgo } from '../lib/utils'

const OY = ['Yan','Fev','Mar','Apr','May','Iyn','Iyl','Avg','Sen','Okt','Noy','Dek']
const KUN = ['Yak','Dush','Sesh','Chor','Pay','Jum','Shan']
const CAT_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#0ea5e9', '#ec4899']

export default function Stats() {
  const { tasks, habits, journal, goals, db } = useData()
  const { t: tr } = useSettings()
  const [range, setRange] = useState('day')
  const [resetOpen, setResetOpen] = useState(false)

  const doneTasks = tasks.filter((x) => x.status === 'done')
  const taskSeries = seriesFromDates(doneTasks.map((x) => x.due || x.createdAt), range)

  // Odatlar: tanlangan davr bo'yicha bajarilgan kunlar
  const habitDates = []
  habits.forEach((h) => Object.entries(h.log || {}).forEach(([k, v]) => { if (v >= h.target) habitDates.push(k) }))
  const habitSeries = seriesFromDates(habitDates, range)

  // Kayfiyat trendi (so'nggi 14 kun)
  const moodTrend = Array.from({ length: 14 }).map((_, i) => {
    const k = isoDaysAgo(13 - i)
    const e = journal.find((j) => j.date === k)
    const d = new Date(k)
    return { label: `${d.getDate()}/${d.getMonth() + 1}`, value: e ? e.mood : null }
  })

  // Kategoriya bo'yicha vazifalar
  const catMap = {}
  tasks.forEach((t) => { catMap[t.category] = (catMap[t.category] || 0) + 1 })
  const catData = Object.entries(catMap).map(([name, value], i) => ({ name, value, color: CAT_COLORS[i % CAT_COLORS.length] }))

  // Maqsadlar radial
  const goalData = goals.map((g, i) => ({
    name: g.title.slice(0, 16), value: Math.min(100, Math.round((g.current / g.target) * 100)), fill: CAT_COLORS[i % CAT_COLORS.length],
  }))

  const exportData = () => {
    const blob = new Blob([db.exportJSON()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `rivojlanish-backup-${new Date().toISOString().slice(0,10)}.json`; a.click()
    URL.revokeObjectURL(url)
    toast.success('Zaxira nusxa yuklandi')
  }
  const importData = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => { try { db.importJSON(reader.result); toast.success("Ma'lumot import qilindi") } catch { toast.error('Fayl xato') } }
    reader.readAsText(file)
    e.target.value = ''
  }
  const reset = () => { db.resetAll(); toast.success("Ma'lumotlar tiklandi") }

  const totalDone = doneTasks.length
  const completionRate = tasks.length ? Math.round((totalDone / tasks.length) * 100) : 0

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{tr('stats.title')}</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">{tr('stats.sub')}</p>
        </div>
        <div className="flex bg-slate-100 dark:bg-slate-700/50 rounded-xl p-1">
          {Object.keys(RANGE_LABEL).map((r) => (
            <button key={r} onClick={() => setRange(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${range === r ? 'bg-white dark:bg-slate-800 shadow text-brand-600' : 'text-slate-500'}`}>
              {RANGE_LABEL[r]}
            </button>
          ))}
        </div>
      </div>

      {/* Quick numbers */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          ['Bajarilgan vazifalar', totalDone, 'text-brand-600'],
          ['Bajarilish foizi', completionRate + '%', 'text-emerald-600'],
          ['Faol odatlar', habits.length, 'text-sky-600'],
          ['Kundalik yozuvlari', journal.length, 'text-orange-600'],
        ].map(([l, v, c]) => (
          <div key={l} className="card p-5">
            <p className="text-sm text-slate-400">{l}</p>
            <p className={`text-3xl font-bold mt-1 ${c}`}>{v}</p>
          </div>
        ))}
      </div>

      {/* Bar: tasks + habits over time */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h2 className="font-semibold flex items-center gap-2 mb-4"><BarChart3 size={18} className="text-brand-500" /> Vazifalar — {RANGE_LABEL[range]} kesimida</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={taskSeries} margin={{ left: -20, right: 6 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.2)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none' }} cursor={{ fill: 'rgba(99,102,241,.08)' }} />
              <Bar dataKey="value" name="Bajarilgan" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h2 className="font-semibold flex items-center gap-2 mb-4"><Repeat size={18} className="text-sky-500" /> Odatlar — {RANGE_LABEL[range]} kesimida</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={habitSeries} margin={{ left: -20, right: 6 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.2)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none' }} cursor={{ fill: 'rgba(14,165,233,.08)' }} />
              <Bar dataKey="value" name="Bajarilgan kun" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Mood line + category pie */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h2 className="font-semibold flex items-center gap-2 mb-4"><Smile size={18} className="text-amber-500" /> Kayfiyat trendi (14 kun)</h2>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={moodTrend} margin={{ left: -20, right: 6 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.2)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis domain={[1, 5]} ticks={[1,2,3,4,5]} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none' }} />
              <Line type="monotone" dataKey="value" name="Kayfiyat" stroke="#f59e0b" strokeWidth={3} dot={{ r: 3 }} connectNulls />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h2 className="font-semibold flex items-center gap-2 mb-4"><PieIcon size={18} className="text-violet-500" /> Kategoriya bo'yicha vazifalar</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={catData} dataKey="value" nameKey="name" outerRadius={95} label>
                {catData.map((c, i) => <Cell key={i} fill={c.color} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none' }} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Goals radial */}
      {goalData.length > 0 && (
        <div className="card p-5">
          <h2 className="font-semibold mb-4">Maqsadlar progressi</h2>
          <ResponsiveContainer width="100%" height={280}>
            <RadialBarChart innerRadius="25%" outerRadius="100%" data={goalData} startAngle={90} endAngle={-270}>
              <RadialBar background dataKey="value" cornerRadius={8} />
              <Legend iconType="circle" layout="vertical" verticalAlign="middle" align="right" wrapperStyle={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none' }} />
            </RadialBarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Data management */}
      <div className="card p-5">
        <h2 className="font-semibold mb-1">Ma'lumotlar boshqaruvi</h2>
        <p className="text-sm text-slate-400 mb-4">Barcha ma'lumotlar brauzeringizda (localStorage) saqlanadi. Zaxira oling yoki tiklang.</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost border border-slate-200 dark:border-slate-700" onClick={exportData}><Download size={16} /> Eksport (JSON)</button>
          <label className="btn-ghost border border-slate-200 dark:border-slate-700 cursor-pointer">
            <Upload size={16} /> Import
            <input type="file" accept="application/json" className="hidden" onChange={importData} />
          </label>
          <button className="btn-ghost border border-rose-200 dark:border-rose-800 text-rose-600" onClick={() => setResetOpen(true)}><RotateCcw size={16} /> Boshlang'ich holatga qaytarish</button>
        </div>
      </div>

      <ConfirmDialog open={resetOpen} onClose={() => setResetOpen(false)} onConfirm={reset}
        title="Ma'lumotlarni tiklash" confirmText="Tiklash"
        message="Barcha vazifa, odat, kundalik va maqsadlar o'chirilib, namuna ma'lumotlar bilan almashtiriladi. Davom etasizmi?" />
    </div>
  )
}
