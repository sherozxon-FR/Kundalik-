import { useState } from 'react'
import toast from 'react-hot-toast'
import { Plus, Trash2, Pencil, BookHeart, CalendarDays } from 'lucide-react'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import { useData } from '../context/DataContext'
import { useSettings } from '../context/SettingsContext'
import { todayISO, fmtDate, weekdayName } from '../lib/utils'

const MOODS = [
  { v: 1, emoji: '😢', label: 'Yomon', color: '#ef4444' },
  { v: 2, emoji: '😕', label: 'Sust', color: '#f97316' },
  { v: 3, emoji: '😐', label: 'Oddiy', color: '#eab308' },
  { v: 4, emoji: '🙂', label: 'Yaxshi', color: '#22c55e' },
  { v: 5, emoji: '😄', label: 'Ajoyib', color: '#10b981' },
]
const empty = () => ({ date: todayISO(), mood: 4, title: '', body: '' })

export default function Journal() {
  const { journal, db } = useData()
  const { t: tr } = useSettings()
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(empty())
  const [editId, setEditId] = useState(null)
  const [confirm, setConfirm] = useState(null)

  const sorted = [...journal].sort((a, b) => (a.date < b.date ? 1 : -1))
  const moodOf = (v) => MOODS.find((m) => m.v === v) || MOODS[2]
  const avgMood = journal.length ? (journal.reduce((s, e) => s + e.mood, 0) / journal.length).toFixed(1) : '—'

  const openNew = () => { setForm(empty()); setEditId(null); setModal(true) }
  const openEdit = (e) => { setForm({ ...e }); setEditId(e.id); setModal(true) }

  const save = () => {
    if (!form.title.trim() && !form.body.trim()) return toast.error('Sarlavha yoki matn kiriting')
    if (editId) { db.update('journal', editId, form); toast.success('Yangilandi') }
    else { db.add('journal', form); db.logActivity('journal', `Kundalik yozuvi: ${form.title || 'Yangi yozuv'}`); toast.success("Yozuv qo'shildi") }
    setModal(false)
  }
  const del = (e) => { db.remove('journal', e.id); toast('Yozuv o\'chirildi', { icon: '🗑️' }) }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{tr('journal.title')}</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">{tr('journal.sub')}</p>
        </div>
        <button className="btn-primary" onClick={openNew}><Plus size={18} /> {tr('journal.new')}</button>
      </div>

      {/* Mood summary */}
      <div className="card p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">O'rtacha kayfiyat</p>
          <p className="text-3xl font-bold flex items-center gap-2">{avgMood} <span className="text-2xl">{moodOf(Math.round(avgMood)).emoji}</span></p>
        </div>
        <div className="flex gap-2">
          {MOODS.map((m) => {
            const count = journal.filter((e) => e.mood === m.v).length
            return (
              <div key={m.v} className="text-center">
                <div className="w-11 h-11 rounded-xl grid place-items-center text-xl" style={{ background: m.color + '22' }}>{m.emoji}</div>
                <p className="text-xs text-slate-400 mt-1">{count}</p>
              </div>
            )
          })}
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="card"><EmptyState icon={BookHeart} title="Yozuvlar yo'q" hint="Bugungi kayfiyatingizni yozib qo'ying."
          action={<button className="btn-primary" onClick={openNew}><Plus size={16} /> Qo'shish</button>} /></div>
      ) : (
        <div className="space-y-3">
          {sorted.map((e) => {
            const m = moodOf(e.mood)
            return (
              <div key={e.id} className="card p-5 group">
                <div className="flex items-start gap-4">
                  <div className="text-center shrink-0">
                    <div className="w-12 h-12 rounded-xl grid place-items-center text-2xl" style={{ background: m.color + '22' }}>{m.emoji}</div>
                    <p className="text-[10px] text-slate-400 mt-1">{m.label}</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold">{e.title || 'Yozuv'}</p>
                      <div className="flex gap-1 opacity-60 group-hover:opacity-100 transition">
                        <button className="btn-ghost !p-1.5" onClick={() => openEdit(e)}><Pencil size={14} /></button>
                        <button className="btn-ghost !p-1.5 text-rose-500" onClick={() => setConfirm(e)}><Trash2 size={14} /></button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5"><CalendarDays size={12} /> {weekdayName(e.date)}, {fmtDate(e.date)}</p>
                    {e.body && <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 whitespace-pre-wrap">{e.body}</p>}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? 'Yozuvni tahrirlash' : 'Yangi yozuv'}
        footer={<><button className="btn-ghost" onClick={() => setModal(false)}>Bekor</button><button className="btn-primary" onClick={save}>Saqlash</button></>}>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium">Bugun kayfiyatingiz qanday?</label>
            <div className="flex justify-between mt-2">
              {MOODS.map((m) => (
                <button key={m.v} onClick={() => setForm({ ...form, mood: m.v })}
                  className={`flex-1 mx-0.5 py-2.5 rounded-xl text-2xl transition ${form.mood === m.v ? 'scale-110 ring-2 ring-brand-500' : 'opacity-60 hover:opacity-100'}`}
                  style={{ background: form.mood === m.v ? m.color + '22' : 'transparent' }}>{m.emoji}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Sana</label>
            <input type="date" className="input mt-1" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} max={todayISO()} />
          </div>
          <div>
            <label className="text-sm font-medium">Sarlavha</label>
            <input className="input mt-1" placeholder="Kun qanday o'tdi?" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium">Matn</label>
            <textarea className="input mt-1 resize-none" rows={5} placeholder="Bugungi fikrlaringiz..." value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
          </div>
        </div>
      </Modal>

      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} onConfirm={() => del(confirm)}
        message="Ushbu kundalik yozuvini o'chirmoqchimisiz?" />
    </div>
  )
}
