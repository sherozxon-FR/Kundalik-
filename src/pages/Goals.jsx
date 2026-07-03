import { useState } from 'react'
import toast from 'react-hot-toast'
import { Plus, Trash2, Pencil, Target, CalendarClock, Minus, TrendingUp } from 'lucide-react'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import { useData } from '../context/DataContext'
import { useSettings } from '../context/SettingsContext'
import { fmtDate, deadlineStatus, todayISO, clamp } from '../lib/utils'

const empty = { title: '', category: 'Shaxsiy', target: 100, current: 0, unit: '%', deadline: '' }
const TONE = {
  danger: 'bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300',
  warn: 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300',
  success: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300',
  muted: 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300',
}

export default function Goals() {
  const { goals, db } = useData()
  const { t: tr } = useSettings()
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(empty)
  const [editId, setEditId] = useState(null)
  const [confirm, setConfirm] = useState(null)

  const openNew = () => { setForm(empty); setEditId(null); setModal(true) }
  const openEdit = (g) => { setForm({ ...g }); setEditId(g.id); setModal(true) }

  const save = () => {
    if (!form.title.trim()) return toast.error('Nom kiriting')
    const payload = { ...form, target: Number(form.target) || 1, current: Number(form.current) || 0 }
    if (editId) { db.update('goals', editId, payload); toast.success('Yangilandi') }
    else { db.add('goals', payload); db.logActivity('goal', `Yangi maqsad: ${form.title}`); toast.success("Maqsad qo'shildi") }
    setModal(false)
  }

  const bump = (g, delta) => {
    const step = Math.max(1, Math.round(g.target / 20))
    const current = clamp(g.current + delta * step, 0, g.target)
    db.update('goals', g.id, { current })
    if (current >= g.target && g.current < g.target) { db.logActivity('goal', `Maqsadga erishildi: ${g.title}`); toast.success('🎯 Maqsadga erishdingiz!') }
  }

  const del = (g) => { db.remove('goals', g.id); toast('Maqsad o\'chirildi', { icon: '🗑️' }) }

  const completed = goals.filter((g) => g.current >= g.target).length

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{tr('goals.title')}</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">{completed} / {goals.length} maqsadga erishildi.</p>
        </div>
        <button className="btn-primary" onClick={openNew}><Plus size={18} /> {tr('goals.new')}</button>
      </div>

      {goals.length === 0 ? (
        <div className="card"><EmptyState icon={Target} title="Maqsad yo'q" hint="Katta maqsadlar qo'yib, progressni kuzating."
          action={<button className="btn-primary" onClick={openNew}><Plus size={16} /> Qo'shish</button>} /></div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {goals.map((g) => {
            const pct = Math.min(100, Math.round((g.current / g.target) * 100))
            const done = g.current >= g.target
            const ds = deadlineStatus(g.deadline, done)
            return (
              <div key={g.id} className="card p-5 group">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="chip bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">{g.category}</span>
                    {done && <span className="chip bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">✓ Bajarildi</span>}
                  </div>
                  <div className="flex gap-1 opacity-60 group-hover:opacity-100 transition">
                    <button className="btn-ghost !p-1.5" onClick={() => openEdit(g)}><Pencil size={14} /></button>
                    <button className="btn-ghost !p-1.5 text-rose-500" onClick={() => setConfirm(g)}><Trash2 size={14} /></button>
                  </div>
                </div>

                <h3 className="font-semibold mt-3">{g.title}</h3>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="text-slate-500">{g.current} / {g.target} {g.unit}</span>
                    <span className="font-semibold text-brand-600">{pct}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-600 transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="flex items-center justify-between mt-4">
                  {g.deadline
                    ? <span className={`chip ${TONE[ds.tone]}`}><CalendarClock size={12} /> {fmtDate(g.deadline)}</span>
                    : <span className="chip bg-slate-100 dark:bg-slate-700 text-slate-400">Muddatsiz</span>}
                  <div className="flex items-center gap-2">
                    <button className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 grid place-items-center hover:bg-slate-200 dark:hover:bg-slate-600" onClick={() => bump(g, -1)}><Minus size={15} /></button>
                    <button className="w-8 h-8 rounded-full bg-brand-600 text-white grid place-items-center hover:bg-brand-700" onClick={() => bump(g, 1)}><Plus size={15} /></button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? 'Maqsadni tahrirlash' : 'Yangi maqsad'}
        footer={<><button className="btn-ghost" onClick={() => setModal(false)}>Bekor</button><button className="btn-primary" onClick={save}>Saqlash</button></>}>
        <div className="space-y-3">
          <div>
            <label className="text-sm font-medium">Maqsad nomi *</label>
            <input className="input mt-1" placeholder="Masalan: 24 ta kitob o'qish" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} autoFocus />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium">Kategoriya</label>
              <input className="input mt-1" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">Birlik</label>
              <input className="input mt-1" placeholder="%, kg, kitob..." value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">Hozirgi</label>
              <input type="number" className="input mt-1" value={form.current} onChange={(e) => setForm({ ...form, current: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">Maqsad (jami)</label>
              <input type="number" className="input mt-1" value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Deadline</label>
            <input type="date" className="input mt-1" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} min={todayISO()} />
          </div>
        </div>
      </Modal>

      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} onConfirm={() => del(confirm)}
        message={`"${confirm?.title}" maqsadini o'chirmoqchimisiz?`} />
    </div>
  )
}
