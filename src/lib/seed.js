import { uid, todayISO, isoDaysAgo, nowISO } from './utils'

// Ilova birinchi marta ochilganda namoyish uchun ma'lumotlar
export function seedData() {
  const t = todayISO()
  return {
    tasks: [
      { id: uid(), title: 'Ertalabki reja tuzish', notes: 'Kun tartibini yozib chiqish', priority: 'high', status: 'done', category: 'Shaxsiy', due: t, createdAt: nowISO(), comments: [
        { id: uid(), text: 'Reja tayyor, 3 ta asosiy vazifa belgilandi.', at: nowISO() },
      ] },
      { id: uid(), title: 'Kitob o\'qish — 30 daqiqa', notes: '"Atomic Habits" kitobi', priority: 'medium', status: 'todo', category: 'O\'qish', due: t, createdAt: nowISO(), comments: [] },
      { id: uid(), title: 'Loyiha prezentatsiyasini tayyorlash', notes: 'Slaydlar va demo', priority: 'high', status: 'in_progress', category: 'Ish', due: isoDaysAgo(-2), createdAt: nowISO(), comments: [] },
      { id: uid(), title: 'Sport zaliga borish', notes: '', priority: 'low', status: 'todo', category: 'Salomatlik', due: isoDaysAgo(-1), createdAt: nowISO(), comments: [] },
    ],
    habits: [
      { id: uid(), name: 'Suv ichish (2L)', icon: 'Droplets', color: '#0ea5e9', target: 8, unit: 'stakan', createdAt: nowISO(), log: { [t]: 5, [isoDaysAgo(1)]: 8, [isoDaysAgo(2)]: 6, [isoDaysAgo(3)]: 8 } },
      { id: uid(), name: 'Kitob o\'qish', icon: 'BookOpen', color: '#8b5cf6', target: 1, unit: 'marta', createdAt: nowISO(), log: { [isoDaysAgo(1)]: 1, [isoDaysAgo(2)]: 1, [isoDaysAgo(4)]: 1 } },
      { id: uid(), name: 'Mashq', icon: 'Dumbbell', color: '#f97316', target: 1, unit: 'marta', createdAt: nowISO(), log: { [t]: 1, [isoDaysAgo(2)]: 1, [isoDaysAgo(3)]: 1 } },
      { id: uid(), name: 'Meditatsiya', icon: 'Brain', color: '#10b981', target: 10, unit: 'daqiqa', createdAt: nowISO(), log: { [isoDaysAgo(1)]: 10, [isoDaysAgo(3)]: 15 } },
    ],
    journal: [
      { id: uid(), date: t, mood: 4, title: 'Samarali kun', body: 'Bugun rejalarimni bajardim va o\'zimni yaxshi his qildim. Ertaga davom ettiraman.', createdAt: nowISO() },
      { id: uid(), date: isoDaysAgo(1), mood: 3, title: 'Oddiy kun', body: 'Ish bilan band bo\'ldim. Biroz charchadim lekin ko\'p narsa ulgurdim.', createdAt: nowISO() },
    ],
    goals: [
      { id: uid(), title: 'Yiliga 24 ta kitob o\'qish', category: 'Bilim', target: 24, current: 9, unit: 'kitob', deadline: '2026-12-31', createdAt: nowISO() },
      { id: uid(), title: 'Ingliz tilini B2 darajaga yetkazish', category: 'Ta\'lim', target: 100, current: 62, unit: '%', deadline: '2026-10-01', createdAt: nowISO() },
      { id: uid(), title: '5 kg vazn tashlash', category: 'Salomatlik', target: 5, current: 2, unit: 'kg', deadline: '2026-09-01', createdAt: nowISO() },
    ],
    activity: [
      { id: uid(), type: 'task', text: 'Ertalabki reja bajarildi', at: nowISO() },
      { id: uid(), type: 'habit', text: 'Suv ichish odati belgilandi', at: isoDaysAgo(0) + 'T09:00:00Z' },
    ],
  }
}
