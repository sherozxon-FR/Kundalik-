// Chartlar uchun ma'lumotlarni kun/hafta/oy/yil bo'yicha guruhlash
const OY = ['Yan','Fev','Mar','Apr','May','Iyn','Iyl','Avg','Sen','Okt','Noy','Dek']
const KUN = ['Yak','Dush','Sesh','Chor','Pay','Jum','Shan']

function keyForRange(date, range) {
  const d = new Date(date)
  if (range === 'day') return d.toISOString().slice(0, 10)
  if (range === 'week') return d.toISOString().slice(0, 10)
  if (range === 'month') return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0')
  return String(d.getFullYear())
}

// Vaqt o'qi bo'yicha bo'sh nuqtalar yaratish
export function buildBuckets(range) {
  const now = new Date()
  const out = []
  if (range === 'day') {
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now); d.setDate(now.getDate() - i)
      out.push({ key: d.toISOString().slice(0, 10), label: KUN[d.getDay()], value: 0 })
    }
  } else if (range === 'week') {
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now); d.setDate(now.getDate() - i * 7)
      out.push({ key: d.toISOString().slice(0, 10), label: `H-${6 - i}`, value: 0, _weekStart: d })
    }
  } else if (range === 'month') {
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      out.push({ key: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), label: OY[d.getMonth()], value: 0 })
    }
  } else {
    for (let i = 4; i >= 0; i--) {
      const y = now.getFullYear() - i
      out.push({ key: String(y), label: String(y), value: 0 })
    }
  }
  return out
}

// Sanalar ro'yxatini bucketlarga taqsimlash (count yoki sum)
export function seriesFromDates(dates, range, weight = 1) {
  const buckets = buildBuckets(range)
  const map = new Map(buckets.map((b, i) => [b.key, i]))
  if (range === 'week') {
    // har bir sanani eng yaqin hafta boshlanishiga joylash
    dates.forEach((dt) => {
      const t = new Date(dt).getTime()
      let best = -1, bestDiff = Infinity
      buckets.forEach((b, i) => {
        const diff = t - b._weekStart.getTime()
        if (diff >= 0 && diff < bestDiff) { bestDiff = diff; best = i }
      })
      if (best >= 0) buckets[best].value += weight
    })
  } else {
    dates.forEach((dt) => {
      const k = keyForRange(dt, range)
      if (map.has(k)) buckets[map.get(k)].value += weight
    })
  }
  return buckets.map(({ label, value }) => ({ label, value }))
}

export const RANGE_LABEL = { day: 'Kun', week: 'Hafta', month: 'Oy', year: 'Yil' }
