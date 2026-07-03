import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import { ThemeProvider } from './context/ThemeContext'
import { SettingsProvider } from './context/SettingsContext'
import { DataProvider } from './context/DataContext'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <SettingsProvider>
        <DataProvider>
          <HashRouter>
            <App />
            <Toaster
              position="top-right"
              toastOptions={{
                className: '!bg-white dark:!bg-slate-800 !text-slate-800 dark:!text-slate-100 !rounded-xl !shadow-soft',
                duration: 2600,
              }}
            />
          </HashRouter>
        </DataProvider>
      </SettingsProvider>
    </ThemeProvider>
  </React.StrictMode>
)
