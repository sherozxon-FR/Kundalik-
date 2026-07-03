import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  ArrowLeft, Trash2, Pencil, Send, CalendarClock, Flag, Tag, MessageSquare,
  CheckCircle2, Circle, Clock, X,
} from 'lucide-react'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import { useData } from '../context/DataContext'
import { deadlineStatus, fmtDate, fmtDateTime, timeAgo, todayISO, uid, nowISO } from '../lib/utils'

const PRIORITY = {
  high: { label: 'Yuqori', chip: 'bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300' },
  medium: { label: "O'rta", chip: 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300' },
  low: { label: 'Past', chip: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300' },
}
const STATUS = {
  todo: { label: 'Yangi', icon: Circle, color: 'text-slate-400', chip: 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300' },
  in_progress: { label: 'Jarayonda', icon: Clock, color: 'text-amber-500', chip: 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300' },
  done: { label: 'Bajarilgan', icon: CheckCircle2, color: 'text-emerald-500', chip: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300' },
}
const TONE = {
  danger: 'bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300',
  warn: 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300',
  success: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300',
  muted: 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300',
}

export default function TaskDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { db, tick } = useData()
  const task = db.getOne('tasks', id)

  const [edit, setEdit] = useState(false)
  const [form, setForm] = useState(task || {})
  const [confirm, setConfirm] = useState(false)
  const [comment, setComment] = useState('')

  if (!task) {
    return (
      <div className="card">
        <EmptyState title="Vazifa topilmadi" hint="Balki u o'chirilgan."
          action={<Link to="/vazifalar" className="btn-primary"><ArrowLeft size={16} /> Ortga</Link>} />
      </div>
    )
  }

  const ds = deadlineStatus(task.due, task.status === 'done')
  const St = STATUS[task.status].icon

  const openEdit = () => { setForm({ ...task }); setEdit(true) }
  const saveEdit = () => {
    if (!form.title.trim()) return toast.error('Sarlavha kiriting')
    db.update('tasks', task.id, form)
    db.logActivity('task', `Vazifa yangilandi: ${form.title}`)
    toast.success('Saqlandi')
    setEdit(false)
  }
  const setStatus = (s) => {
    db.update('tasks', task.id, { status: s })
    if (s === 'done') { db.logActivity('task', `Bajarildi: ${task.title}`); toast.success('Bajarildi ✅') }
    else toast.success('Holat yangilandi')
  }
  const del = () => {
    db.remove('tasks', task.id)
    db.logActivity('task', `O'chirildi: ${task.title}`)
    toast('Vazifa o\'chirildi', { icon: '🗑️' })
    navigate('/vazifalar')
  }
  const addComment = () => {
    if (!comment.trim()) return
    const list = [...(task.comments || []), { id: uid(), text: comment.trim(), at: nowISO() }]
    db.update('tasks', task.id, { comments: list })
    setComment('')
    toast.success("Izoh qo'shildi")
  }
  const delComment = (cid) => {
    db.update('tasks', task.id, { comments: (task.comments || []).filter((c) => c.id !== cid) })
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5" key={tick}>
      <div className="flex items-center justify-between">
        <button className="btn-ghost" onClick={() => navigate(-1)}><ArrowLeft size={18} /> Ortga</button>
        <div className="flex gap-2">
          <button className="btn-ghost" onClick={openEdit}><Pencil size={16} /> Tahrirlash</button>
          <button className="btn-danger" onClick={() => setConfirm(true)}><Trash2 size={16} /> O'chirish</button>
        </div>
      </div>

      {/* Header card */}
      <div className="card p-6">
        <div className="flex items-start gap-3">
          <button onClick={() => setStatus(task.status === 'done' ? 'todo' : 'done')} className={`${STATUS[task.status].color} hover:scale-110 transition mt-1`}>
            <St size={28} />
          </button>
          <div className="flex-1">
            <h1 className={`text-2xl font-bold ${task.status === 'done' ? 'line-through text-slate-400' : ''}`}>{task.title}</h1>
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <span className={`chip ${STATUS[task.status].chip}`}>{STATUS[task.status].label}</span>
              <span className={`chip ${PRIORITY[task.priority].chip}`}><Flag size={12} /> {PRIORITY[task.priority].label}</span>
              <span className="chip bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300"><Tag size={12} /> {task.category}</span>
              {task.due && <span className={`chip ${TONE[ds.tone]}`}><CalendarClock size={12} /> {fmtDate(task.due)} · {ds.label}</span>}
            </div>
          </div>
        </div>

        {task.notes && (
          <div className="mt-5 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/40 text-slate-600 dark:text-slate-300 text-sm whitespace-pre-wrap">
            {task.notes}
          </div>
        )}

        {/* Status quick switch */}
        <div className="mt-5">
          <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Holatni o'zgartirish</p>
          <div className="flex gap-2">
            {Object.entries(STATUS).map(([k, v]) => (
              <button key={k} onClick={() => setStatus(k)}
                className={`btn text-xs ${task.status === k ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                <v.icon size={14} /> {v.label}
              </button>
            ))}
          </div>
        </div>
        <p className="text-xs text-slate-400 mt-4">Yaratilgan: {fmtDateTime(task.createdAt)}</p>
      </div>

      {/* Comments / commits */}
      <div className="card p-6">
        <h2 className="font-semibold flex items-center gap-2 mb-4">
          <MessageSquare size={18} className="text-brand-500" /> Izohlar va qaydlar
          <span className="chip bg-slate-100 dark:bg-slate-700 text-slate-500">{task.comments?.length || 0}</span>
        </h2>

        <div className="flex gap-2 mb-5">
          <input className="input" placeholder="Izoh yoki qayd qo'shing..." value={comment}
            onChange={(e) => setComment(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addComment()} />
          <button className="btn-primary shrink-0" onClick={addComment}><Send size={16} /></button>
        </div>

        <div className="space-y-3">
          {(!task.comments || task.comments.length === 0) && (
            <p className="text-sm text-slate-400 text-center py-4">Hozircha izoh yo'q. Birinchi qaydni qo'shing.</p>
          )}
          {(task.comments || []).slice().reverse().map((c) => (
            <div key={c.id} className="flex gap-3 group">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white grid place-items-center text-xs font-semibold shrink-0">T</div>
              <div className="flex-1 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">{timeAgo(c.at)}</span>
                  <button className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500 transition" onClick={() => delComment(c.id)}>
                    <X size={14} />
                  </button>
                </div>
                <p className="text-sm mt-0.5 whitespace-pre-wrap">{c.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit modal */}
      <Modal open={edit} onClose={() => setEdit(false)} title="Vazifani tahrirlash"
        footer={<><button className="btn-ghost" onClick={() => setEdit(false)}>Bekor</button><button className="btn-primary" onClick={saveEdit}>Saqlash</button></>}>
        <div className="space-y-3">
          <input className="input" placeholder="Sarlavha" value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <textarea className="input resize-none" rows={3} placeholder="Izoh" value={form.notes || ''} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
              <option value="high">Yuqori</option><option value="medium">O'rta</option><option value="low">Past</option>
            </select>
            <input className="input" placeholder="Kategoriya" value={form.category || ''} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            <input type="date" className="input col-span-2" value={form.due || ''} onChange={(e) => setForm({ ...form, due: e.target.value })} />
          </div>
        </div>
      </Modal>

      <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} onConfirm={del}
        message={`"${task.title}" vazifasini o'chirmoqchimisiz?`} />
    </div>
  )
}
