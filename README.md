# Rivojlanish — Shaxsiy o'sish platformasi

React + Vite + Tailwind CSS asosidagi shaxsiy rivojlanish web-ilovasi.

## Sahifalar
- **Bosh sahifa** — umumiy ko'rinish, statistikalar, chartlar, bugungi vazifalar, so'nggi faoliyat
- **Vazifalar** — CRUD, muhimlik, kategoriya, deadline, filtr va qidiruv
- **Vazifa detali** — alohida sahifa: to'liq tahrirlash, holat, izohlar/qaydlar (kommitlar)
- **Odatlar** — kunlik kuzatuv, streak (uzluksizlik), 7 kunlik grid
- **Kundalik** — kayfiyat va yozuvlar
- **Maqsadlar** — progress bar, deadline, foiz
- **Statistika** — kun/hafta/oy/yil chartlar, kayfiyat trendi, eksport/import
- **Sozlamalar** — tema, brend rangi, interfeys tili (uz/en), boshlang'ich sahifa, ma'lumotlar zaxirasi
- **Profil** — alohida sahifa: ism/avatar, umumiy statistika

## Imkoniyatlar
- 🌙 Dark mode (avtomatik + qo'lda)
- 📱 To'liq responsive (mobil drawer menyu)
- 🔔 Toast bildirishnomalar
- 🎨 Real ikonalar (lucide-react)
- ⚡ Realtime yangilanish (barcha sahifalar bir zumda sinxron)
- 📊 Chart diagrammalar (recharts): area, bar, line, pie, radial
- 🔎 Ishlaydigan global qidiruv (vazifa, odat, kundalik, maqsad bo'yicha)
- 🎨 Dinamik brend rangi (6 ta preset)
- 🌐 Ikki tilli interfeys (O'zbek / English)
- 🗓️ Kun / hafta / oy / yil kesimida tahlil
- 💾 localStorage'da doimiy saqlash + JSON eksport/import

## Ishga tushirish
```bash
npm install
npm run dev        # http://localhost:5173
```

Build qilish:
```bash
npm run build
npm run preview
```

## Ma'lumotlar saqlash
Standart holatda barcha ma'lumot brauzeringizda (**localStorage**) saqlanadi — hech qanday server kerak emas.

### Supabase (ixtiyoriy)
Bulutda saqlash uchun:
1. [supabase.com](https://supabase.com) da bepul loyiha oching.
2. SQL Editor'da `supabase_schema.sql` faylini ishga tushiring.
3. `npm install @supabase/supabase-js` ni bajaring, so`ng `.env.example` dan `.env` yarating va `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` ni to'ldiring.
4. Ilova avtomatik Supabase'ga sinxronlaydi.

## Texnologiyalar
React 18, Vite 5, React Router 6, Tailwind CSS 3, Recharts, lucide-react, react-hot-toast, @supabase/supabase-js
