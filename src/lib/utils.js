// Umumiy yordamchi funksiyalar

export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

export const todayISO = () => new Date().toISOString().slice(0, 10)

export const nowISO = () => new Date().toISOString()

// Sana formatlash (o'zbekcha)
const OYLAR = ['Yanvar','Fevral','Mart','Aprel','May','Iyun','Iyul','Avgust','Sentabr','Oktabr','Noyabr','Dekabr']
const KUNLAR = ['Yakshanba','Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba']

export function fmtDate(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (isNaN(d)) return '—'
  return `${d.getDate()} ${OYLAR[d.getMonth()]} ${d.getFullYear()}`
}

export function fmtDateTime(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (isNaN(d)) return '—'
  const t = d.toLocaleTimeString('uz', { hour: '2-digit', minute: '2-digit' })
  return `${d.getDate()} ${OYLAR[d.getMonth()]}, ${t}`
}

export function weekdayName(iso) {
  const d = new Date(iso)
  return KUNLAR[d.getDay()]
}

// Nisbiy vaqt: "3 soat oldin"
export function timeAgo(iso) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000
  if (diff < 60) return 'hozirgina'
  if (diff < 3600) return `${Math.floor(diff / 60)} daqiqa oldin`
  if (diff < 86400) return `${Math.floor(diff / 3600)} soat oldin`
  if (diff < 604800) return `${Math.floor(diff / 86400)} kun oldin`
  return fmtDate(iso)
}

// Deadline holati
export function deadlineStatus(due, done) {
  if (!due) return { label: 'Muddatsiz', tone: 'muted' }
  if (done) return { label: 'Bajarilgan', tone: 'success' }
  const now = new Date()
  const d = new Date(due)
  const dayMs = 86400000
  const diffDays = Math.ceil((d - now) / dayMs)
  if (diffDays < 0) return { label: `${Math.abs(diffDays)} kun kechikdi`, tone: 'danger' }
  if (diffDays === 0) return { label: 'Bugun', tone: 'warn' }
  if (diffDays === 1) return { label: 'Ertaga', tone: 'warn' }
  if (diffDays <= 3) return { label: `${diffDays} kun qoldi`, tone: 'warn' }
  return { label: `${diffDays} kun qoldi`, tone: 'muted' }
}

// Sana oralig'i kalitlari (chartlar uchun)
export function isoDaysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}

export function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}
