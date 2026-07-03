import { createContext, useContext, useEffect, useState } from 'react'
import * as db from '../lib/db'

const DataCtx = createContext(null)

// db o'zgarganda barcha komponentlarni realtime yangilaydi
export function DataProvider({ children }) {
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const unsub = db.subscribe(() => setTick((n) => n + 1))
    return unsub
  }, [])

  const value = {
    tick,
    tasks: db.getAll('tasks'),
    habits: db.getAll('habits'),
    journal: db.getAll('journal'),
    goals: db.getAll('goals'),
    activity: db.getAll('activity'),
    db,
  }
  return <DataCtx.Provider value={value}>{children}</DataCtx.Provider>
}

export const useData = () => useContext(DataCtx)
