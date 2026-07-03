// Markaziy ma'lumotlar qatlami.
// - localStorage yoki Supabase orqali ishlaydi
// - pub/sub orqali barcha komponentlar realtime yangilanadi
// - boshqa tab/oynada o'zgarsa ham sinxron (storage event)
import { local } from './storage'
import { getSupabase, supabaseEnabled } from './supabaseClient'
import { seedData } from './seed'
import { uid, nowISO } from './utils'

const COLLECTIONS = ['tasks', 'habits', 'journal', 'goals', 'activity']
const listeners = new Set()

let cache = null

function loadAll() {
  const existing = local.get('data', null)
  if (existing) return existing
  const seeded = seedData()
  local.set('data', seeded)
  return seeded
}

function ensure() {
  if (!cache) cache = loadAll()
  return cache
}

function persist() {
  local.set('data', cache)
  emit()
  // Supabase yoqilgan bo'lsa — orqa fonda sinxronlash (ixtiyoriy)
  if (supabaseEnabled) syncToSupabase().catch(() => {})
}

function emit() {
  listeners.forEach((fn) => fn(cache))
}

export function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

// Boshqa tab o'zgartirsa
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === 'rivoj:data') {
      cache = local.get('data', null)
      emit()
    }
  })
}

// ————— O'qish —————
export function getAll(col) {
  return [...(ensure()[col] || [])]
}
export function getOne(col, id) {
  return (ensure()[col] || []).find((x) => x.id === id) || null
}

// ————— Yozish —————
export function add(col, item) {
  ensure()
  const record = { id: uid(), createdAt: nowISO(), ...item }
  cache[col] = [record, ...(cache[col] || [])]
  persist()
  return record
}

export function update(col, id, patch) {
  ensure()
  cache[col] = (cache[col] || []).map((x) => (x.id === id ? { ...x, ...patch } : x))
  persist()
  return getOne(col, id)
}

export function remove(col, id) {
  ensure()
  cache[col] = (cache[col] || []).filter((x) => x.id !== id)
  persist()
}

// Faoliyat jurnaliga yozuv qo'shish
export function logActivity(type, text) {
  ensure()
  cache.activity = [{ id: uid(), type, text, at: nowISO() }, ...(cache.activity || [])].slice(0, 50)
  persist()
}

// Barcha ma'lumotni tozalash / eksport / import
export function resetAll() {
  cache = seedData()
  persist()
}
export function exportJSON() {
  return JSON.stringify(ensure(), null, 2)
}
export function importJSON(str) {
  const data = JSON.parse(str)
  cache = data
  persist()
}

// ————— Supabase sinxronlash (ixtiyoriy) —————
async function syncToSupabase() {
  const supabase = await getSupabase()
  if (!supabase) return
  for (const col of COLLECTIONS) {
    const rows = (cache[col] || []).map((r) => ({ id: r.id, payload: r }))
    if (rows.length) await supabase.from('rivoj_' + col).upsert(rows)
  }
}

export { COLLECTIONS }
