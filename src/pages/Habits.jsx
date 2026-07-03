import { useState } from 'react'
import toast from 'react-hot-toast'
import {
  Plus, Minus, Trash2, Pencil, Flame, Check,
  Droplets, BookOpen, Dumbbell, Brain, Moon, Coffee, Heart, Music, Pencil as PencilIcon, Sun, Zap, Apple,
} from 'lucide-react'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import ProgressRing from '../components/ProgressRing'
import { useData } from '../context/DataContext'
import { useSettings } from '../context/SettingsContext'
import { todayISO, isoDaysAgo } from '../lib/utils'

const ICONS = { Droplets, BookOpen, Dumbbell, Brain, Moon, Coffee, Heart, Music, Sun, Zap, Apple }
const ICON_LIST = Object.keys(ICONS)
const COLORS = ['#0ea5e9', '#8b5cf6', '#f97316', '#10b981', '#ef4444', '#eab308', '#ec4899', '#6366f1']
const empty = { name: '', icon: 'Droplets', color: '#0ea5e9', target: 1, unit: 'marta', log: {} }

function streak(log, target) {
  let s = 0
  for (let i = 0; i < 365; i++) {
    const k = isoDaysAgo(i)
    if ((log?.[k] || 0) >= target) s++
    else if (i === 0) continue // bugun hali belgilanmagan bo'lishi mumkin
    else break
  }
  return s
}

export default function Habits() {
  const { habits, db } = useData()
  const { t: tr } = useSettings()
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(empty)
  const [editId, setEditId] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const t = todayISO()

  const openNew = () => { setForm(empty); setEditId(null); setModal(true) }
  const openEdit = (h) => { setForm({ ...h }); setEditId(h.id); setModal(true) }

  const save = () => {
    if (!form.name.trim()) return toast.error('Nom kiriting')
    const target = Math.max(1, Number(form.target) || 1)
    if (editId) { db.update('habits', editId, { ...form, target }); toast.success('Yangilandi') }
    else { db.add('habits', { ...form, target, log: {} }); db.logActivity('habit', `Yangi odat: ${form.name}`); toast.success("Odat qo'shildi") }
    setModal(false)
  }

  const bump = (h, delta) => {
    const cur = h.log?.[t] || 0
    const val = Math.max(0, cur + delta)
    const log = { ...h.log, [t]: val }
    db.update('habits', h.id, { log })
    if (delta > 0 && val >= h.target && cur < h.target) {
      db.logActivity('habit', `Bajarildi: ${h.name}`)
      toast.success(`${h.name} — bajarildi! 🔥`)
    }
  }

  const del = (h) => { db.remove('habits', h.id); toast('Odat o\'chirildi', { icon: '🗑️' }) }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{tr('habits.title')}</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">{tr('habits.sub')}</p>
        </div>
        <button className="btn-primary" onClick={openNew}><Plus size={18} /> {tr('habits.new')}</button>
      </div>

      {habits.length === 0 ? (
        <div className="card"><EmptyState icon={Flame} title="Odat yo'q" hint="Birinchi odatingizni qo'shing va uzluksizlikni boshlang."
          action={<button className="btn-primary" onClick={openNew}><Plus size={16} /> Qo'shish</button>} /></div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {habits.map((h) => {
            const cur = h.log?.[t] || 0
            const pct = Math.min(100, (cur / h.target) * 100)
            const Icon = ICONS[h.icon] || Droplets
            const st = streak(h.log, h.target)
            const done = cur >= h.target
            return (
              <div key={h.id} className="card p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl text-white" style={{ background: h.color }}><Icon size={20} /></div>
                    <div>
                      <p className="font-semibold">{h.name}</p>
                      <p className="text-xs text-slate-400 flex items-center gap-1"><Flame size={12} className="text-orange-500" /> {st} kunlik seriya</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button className="btn-ghost !p-1.5" onClick={() => openEdit(h)}><Pencil size={14} /></button>
                    <button className="btn-ghost !p-1.5 text-rose-500" onClick={() => setConfirm(h)}><Trash2 size={14} /></button>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-4">
                  <ProgressRing value={pct} color={h.color} size={64} label={done ? '✓' : `${cur}/${h.target}`} />
                  <div className="flex items-center gap-2">
                    <button className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-700 grid place-items-center hover:bg-slate-200 dark:hover:bg-slate-600" onClick={() => bump(h, -1)}><Minus size={16} /></button>
                    <button className={`w-11 h-11 rounded-full grid place-items-center text-white transition hover:scale-105`} style={{ background: h.color }} onClick={() => bump(h, 1)}>
                      {done ? <Check size={20} /> : <Plus size={20} />}
                    </button>
                  </div>
                </div>

                {/* 7 kunlik mini grid */}
                <div className="flex gap-1.5 mt-4">
                  {Array.from({ length: 7 }).map((_, i) => {
                    const k = isoDaysAgo(6 - i)
                    const v = h.log?.[k] || 0
                    const ok = v >= h.target
                    return (
                      <div key={k} className="flex-1 h-8 rounded-lg grid place-items-center text-[10px]"
                        style={{ background: ok ? h.color : 'rgba(148,163,184,.18)', color: ok ? '#fff' : '#94a3b8' }} title={k}>
                        {v || ''}
                      </div>
                    )
                  })}
                </div>
                <p className="text-xs text-slate-400 mt-1 text-right">Maqsad: {h.target} {h.unit}/kun</p>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? 'Odatni tahrirlash' : 'Yangi odat'}
        footer={<><button className="btn-ghost" onClick={() => setModal(false)}>Bekor</button><button className="btn-primary" onClick={save}>Saqlash</button></>}>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium">Nom *</label>
            <input className="input mt-1" placeholder="Masalan: Suv ichish" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium">Kunlik maqsad</label>
              <input type="number" min="1" className="input mt-1" value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">Birlik</label>
              <input className="input mt-1" placeholder="stakan, marta..." value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Ikonka</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {ICON_LIST.map((name) => {
                const I = ICONS[name]
                return (
                  <button key={name} onClick={() => setForm({ ...form, icon: name })}
                    className={`p-2.5 rounded-xl border-2 transition ${form.icon === name ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/20' : 'border-transparent bg-slate-100 dark:bg-slate-700'}`}>
                    <I size={18} />
                  </button>
                )
              })}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Rang</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {COLORS.map((c) => (
                <button key={c} onClick={() => setForm({ ...form, color: c })}
                  className={`w-9 h-9 rounded-full transition ${form.color === c ? 'ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-800' : ''}`} style={{ background: c }} />
              ))}
            </div>
          </div>
        </div>
      </Modal>

      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} onConfirm={() => del(confirm)}
        message={`"${confirm?.name}" odatini o'chirmoqchimisiz?`} />
    </div>
  )
}
