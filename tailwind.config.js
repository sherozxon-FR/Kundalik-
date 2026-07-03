/** @type {import('tailwindcss').Config} */
const b = (n) => `rgb(var(--brand-${n}) / <alpha-value>)`
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: b(50), 100: b(100), 200: b(200), 300: b(300), 400: b(400),
          500: b(500), 600: b(600), 700: b(700), 800: b(800), 900: b(900),
        },
      },
      boxShadow: { soft: '0 4px 20px -2px rgba(0,0,0,0.08)' },
      keyframes: {
        'fade-in': { '0%': { opacity: 0, transform: 'translateY(6px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        'scale-in': { '0%': { opacity: 0, transform: 'scale(.96)' }, '100%': { opacity: 1, transform: 'scale(1)' } },
      },
      animation: { 'fade-in': 'fade-in .25s ease-out', 'scale-in': 'scale-in .18s ease-out' },
    },
  },
  plugins: [],
}
