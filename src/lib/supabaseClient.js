// Supabase (ixtiyoriy — bulutda saqlash uchun).
// Yoqish uchun:
//   1) npm install @supabase/supabase-js
//   2) .env faylida VITE_SUPABASE_URL va VITE_SUPABASE_ANON_KEY ni bering
// Aks holda ilova avtomatik localStorage'da ishlaydi va bu fayl hech narsa qilmaydi.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabaseEnabled = Boolean(url && key)

let _client = null
export async function getSupabase() {
  if (!supabaseEnabled) return null
  if (_client) return _client
  try {
    // /* @vite-ignore */ — paket o'rnatilmagan bo'lsa ham build buzilmaydi
    const mod = await import(/* @vite-ignore */ '@supabase/supabase-js')
    _client = mod.createClient(url, key)
    return _client
  } catch (e) {
    console.warn('Supabase yuklab bo\'lmadi, localStorage ishlatiladi.', e)
    return null
  }
}
