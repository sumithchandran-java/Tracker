/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        track: {
          dsa: {
            DEFAULT: '#3b82f6',
            light: '#60a5fa',
            dark: '#1d4ed8',
            bg: 'rgba(59, 130, 246, 0.1)',
            border: 'rgba(59, 130, 246, 0.25)'
          },
          aptitude: {
            DEFAULT: '#10b981',
            light: '#34d399',
            dark: '#047857',
            bg: 'rgba(16, 185, 129, 0.1)',
            border: 'rgba(16, 185, 129, 0.25)'
          },
          ai: {
            DEFAULT: '#8b5cf6',
            light: '#a78bfa',
            dark: '#6d28d9',
            bg: 'rgba(139, 92, 246, 0.1)',
            border: 'rgba(139, 92, 246, 0.25)'
          },
          gate: {
            DEFAULT: '#f97316',
            light: '#fb923c',
            dark: '#c2410c',
            bg: 'rgba(249, 115, 22, 0.1)',
            border: 'rgba(249, 115, 22, 0.25)'
          },
          english: {
            DEFAULT: '#06b6d4',
            light: '#22d3ee',
            dark: '#0e7490',
            bg: 'rgba(6, 182, 212, 0.1)',
            border: 'rgba(6, 182, 212, 0.25)'
          },
          projects: {
            DEFAULT: '#ec4899',
            light: '#f472b6',
            dark: '#be185d',
            bg: 'rgba(236, 72, 153, 0.1)',
            border: 'rgba(236, 72, 153, 0.25)'
          }
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
      }
    },
  },
  plugins: [],
}
