/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{vue,js,ts,jsx,tsx}'
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        "primary": "#18434e",
        "primary-highlight": "#2d6a78",
        "background-light": "#f6f7f8",
        "background-dark": "#141c1e",
        "surface-dark": "#1c2426",
        "alert-critical": "#ef4444",
        "alert-warning": "#f97316",
        "status-good": "#10b981",
        "status-green": "#10b981",
        "status-amber": "#f59e0b",
        "status-red": "#ef4444",
      },
      fontFamily: {
        "display": ["Lexend", "sans-serif"]
      },
      boxShadow: {
        'glow': '0 0 15px rgba(24, 67, 78, 0.5)',
      }
    },
  },
  plugins: [],
}
