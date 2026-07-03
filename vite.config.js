import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' — build ochilganda ham to'g'ri ishlashi uchun
export default defineConfig({
  plugins: [react()],
  base: './',
})
