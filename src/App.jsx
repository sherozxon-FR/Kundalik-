import { useEffect, useRef } from 'react'
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Tasks from './pages/Tasks'
import TaskDetail from './pages/TaskDetail'
import Habits from './pages/Habits'
import Journal from './pages/Journal'
import Goals from './pages/Goals'
import Stats from './pages/Stats'
import Settings from './pages/Settings'
import Profile from './pages/Profile'
import { useSettings } from './context/SettingsContext'

// Ilova birinchi ochilganda tanlangan boshlang'ich sahifaga o'tadi
function StartRedirect() {
  const { settings } = useSettings()
  const navigate = useNavigate()
  const loc = useLocation()
  const done = useRef(false)
  useEffect(() => {
    if (done.current) return
    done.current = true
    if (loc.pathname === '/' && settings.startPage && settings.startPage !== '/') {
      navigate(settings.startPage, { replace: true })
    }
  }, [])
  return null
}

export default function App() {
  return (
    <Layout>
      <StartRedirect />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/vazifalar" element={<Tasks />} />
        <Route path="/vazifalar/:id" element={<TaskDetail />} />
        <Route path="/odatlar" element={<Habits />} />
        <Route path="/kundalik" element={<Journal />} />
        <Route path="/maqsadlar" element={<Goals />} />
        <Route path="/statistika" element={<Stats />} />
        <Route path="/sozlamalar" element={<Settings />} />
        <Route path="/profil" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}
