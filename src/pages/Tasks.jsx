import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  Plus, Search, Trash2, Pencil, CalendarClock, Flag, CheckCircle2, Circle, Clock, Filter,
} from 'lucide-react'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import { useData } from '../context/DataContext'
import { useSettings } from '../context/SettingsContext'
import { deadlineStatus, fmtDate, todayISO } from '../lib/utils'

const PRIORITY = {
  high: { label: 'Yuqori', color: '#ef4444', chip: 'bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300' },
  medium: { label: "O'rta", color: '#f59e0b', chip: 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300' },
  low: { label: 'Past', color: '#22c55e', chip: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300' },
}
const STATUS = {
  todo: { label: 'Yangi', icon: Circle, color: 'text-slate-400' },
  in_progress: { label: 'Jarayonda', icon: Clock, color: 'text-amber-500' },
  done: { label: 'Bajarilgan', icon: CheckCircle2, color: 'text-emerald-500' },
}
const TONE = {
  danger: 'bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300',
  warn: 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300',
  success: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300',
  muted: 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300',
}

const empty = { title: '', notes: '', priority: 'medium', status: 'todo', category: 'Shaxsiy', due: '' }

export default function Tasks() {
  const { tasks, db } = useData()
  const { t: tr } = useSettings()
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(empty)
  const [editId, setEditId] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [q, setQ] = useState('')
  const [fStatus, setFStatus] = useState('all')
  const [fPriority, setFPriority] = useState('all')

  const filtered = useMemo(() => {
    return tasks.filter((x) => {
      if (fStatus !== 'all' && x.status !== fStatus) return false
      if (fPriority !== 'all' && x.priority !== fPriority) return false
      if (q && !(`${x.title} ${x.notes} ${x.category}`.toLowerCase().includes(q.toLowerCase()))) return false
      return true
    })
  }, [tasks, q, fStatus, fPriority])

  const openNew = () => { setForm(empty); setEditId(null); setModal(true) }
  const openEdit = (task) => { setForm({ ...task }); setEditId(task.id); setModal(true) }

  const save = () => {
    if (!form.title.trim()) return toast.error('Sarlavha kiriting')
    if (editId) {
      db.update('tasks', editId, form)
      db.logActivity('task', `Vazifa yangilandi: ${form.title}`)
      toast.success('Vazifa yangilandi')
    } else {
      const rec = db.add('tasks', { ...form, comments: [] })
      db.logActivity('task', `Yangi vazifa: ${rec.title}`)
      toast.success("Vazifa qo'shildi")
    }
    setModal(false)
  }

  const toggleStatus = (task) => {
    const next = task.status === 'done' ? 'todo' : 'done'
    db.update('tasks', task.id, { status: next })
    if (next === 'done') { db.logActivity('task', `Bajarildi: ${task.title}`); toast.success('Ajoyib! Bajarildi ✅') }
  }

  const del = (task) => {
    db.remove('tasks', task.id)
    db.logActivity('task', `O'chirildi: ${task.title}`)
    toast('Vazifa o\'chirildi', { icon: '🗑️' })
  }

  const stats = {
    all: tasks.length,
    todo: tasks.filter((x) => x.status === 'todo').length,
    in_progress: tasks.filter((x) => x.status === 'in_progress').length,
    done: tasks.filter((x) => x.status === 'done').length,
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{tr('tasks.title')}</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">{tr('tasks.sub')}</p>
        </div>
        <button className="btn-primary" onClick={openNew}><Plus size={18} /> {tr('tasks.new')}</button>
      </div>

      {/* Status tabs */}
      <div className="flex flex-wrap gap-2">
        {[['all', 'Barchasi'], ['todo', 'Yangi'], ['in_progress', 'Jarayonda'], ['done', 'Bajarilgan']].map(([k, l]) => (
          <button key={k} onClick={() => setFStatus(k)}
            className={`chip !px-3.5 !py-2 ${fStatus === k ? 'bg-brand-600 text-white' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'}`}>
            {l} <span className="opacity-70">({stats[k]})</span>
          </button>
        ))}
      </div>

      {/* Search + priority filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input !pl-9" placeholder="Vazifa qidirish..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="relative">
          <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <select className="input !pl-9 sm:w-48" value={fPriority} onChange={(e) => setFPriority(e.target.value)}>
            <option value="all">Barcha muhimlik</option>
            <option value="high">Yuqori</option>
            <option value="medium">O'rta</option>
            <option value="low">Past</option>
          </select>
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="card"><EmptyState icon={CheckCircle2} title="Vazifa topilmadi" hint="Yangi vazifa qo'shing yoki filtrni o'zgartiring."
          action={<button className="btn-primary" onClick={openNew}><Plus size={16} /> Qo'shish</button>} /></div>
      ) : (
        <div className="grid gap-3">
          {filtered.map((task) => {
            const ds = deadlineStatus(task.due, task.status === 'done')
            const St = STATUS[task.status].icon
            return (
              <div key={task.id} className="card p-4 flex items-center gap-3 hover:shadow-md transition group">
                <button onClick={() => toggleStatus(task)} className={`shrink-0 ${STATUS[task.status].color} hover:scale-110 transition`} title="Holatni o'zgartirish">
                  <St size={24} />
                </button>
                <Link to={`/vazifalar/${task.id}`} className="flex-1 min-w-0">
                  <p className={`font-medium truncate ${task.status === 'done' ? 'line-through text-slate-400' : ''}`}>{task.title}</p>
                  <div className="flex flex-wrap items-center gap-2 mt-1.5">
                    <span className={`chip ${PRIORITY[task.priority].chip}`}><Flag size={11} /> {PRIORITY[task.priority].label}</span>
                    <span className="chip bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300">{task.category}</span>
                    {task.due && <span className={`chip ${TONE[ds.tone]}`}><CalendarClock size={11} /> {ds.label}</span>}
                    {task.comments?.length > 0 && <span className="text-xs text-slate-400">💬 {task.comments.length}</span>}
                  </div>
                </Link>
                <div className="flex gap-1 opacity-60 group-hover:opacity-100 transition">
                  <button className="btn-ghost !p-2" onClick={() => openEdit(task)} title="Tahrirlash"><Pencil size={16} /></button>
                  <button className="btn-ghost !p-2 text-rose-500" onClick={() => setConfirm(task)} title="O'chirish"><Trash2 size={16} /></button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Add/Edit modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={editId ? 'Vazifani tahrirlash' : 'Yangi vazifa'}
        footer={<><button className="btn-ghost" onClick={() => setModal(false)}>Bekor</button><button className="btn-primary" onClick={save}>Saqlash</button></>}>
        <div className="space-y-3">
          <div>
            <label className="text-sm font-medium">Sarlavha *</label>
            <input className="input mt-1" placeholder="Nima qilish kerak?" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} autoFocus />
          </div>
          <div>
            <label className="text-sm font-medium">Izoh</label>
            <textarea className="input mt-1 resize-none" rows={3} placeholder="Qo'shimcha ma'lumot..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium">Muhimlik</label>
              <select className="input mt-1" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="high">Yuqori</option><option value="medium">O'rta</option><option value="low">Past</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Holat</label>
              <select className="input mt-1" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="todo">Yangi</option><option value="in_progress">Jarayonda</option><option value="done">Bajarilgan</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Kategoriya</label>
              <input className="input mt-1" list="cats" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
              <datalist id="cats"><option>Shaxsiy</option><option>Ish</option><option>O'qish</option><option>Salomatlik</option></datalist>
            </div>
            <div>
              <label className="text-sm font-medium">Deadline</label>
              <input type="date" className="input mt-1" value={form.due} onChange={(e) => setForm({ ...form, due: e.target.value })} min={todayISO()} />
            </div>
          </div>
        </div>
      </Modal>

      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} onConfirm={() => del(confirm)}
        message={`"${confirm?.title}" vazifasini o'chirmoqchimisiz? Bu amalni qaytarib bo'lmaydi.`} />
    </div>
  )
}
