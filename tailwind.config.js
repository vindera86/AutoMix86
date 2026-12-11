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
        // Dark automotive surfaces: page -> panel -> card -> elevated -> border
        carbon: {
          950: '#0B0E12',
          900: '#11161D',
          850: '#171E27',
          800: '#202A35',
          700: '#293441',
        },
        // Primary accent (orange)
        amberGold: {
          200: '#FFD9C0',
          300: '#FFB27D',
          400: '#FF914D',
          500: '#F07832',
          600: '#D9621F',
          700: '#B44E17',
          950: '#331508',
        },
        // Cold steel-blue accent
        frost: {
          200: '#CBEBF5',
          300: '#96D7E9',
          400: '#59B8D5',
          500: '#3E9EBC',
          950: '#0C2A34',
        },
        // Neutral steel greys for captions and dividers
        steel: {
          300: '#A3ADB8',
          400: '#82909E',
          500: '#697582',
          600: '#4C5661',
        },
      },
      // Обычный системный шрифт: знакомый всем и без загрузки из сети.
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
        mono: ['ui-monospace', '"Cascadia Mono"', '"Segoe UI Mono"', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'glass-inset': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.06)',
        'glow-amber': '0 0 30px -8px rgba(240, 120, 50, 0.45)',
        'glow-frost': '0 0 30px -8px rgba(89, 184, 213, 0.4)',
        'panel': '0 18px 44px -30px rgba(0, 0, 0, 0.9)',
      },
      maxWidth: {
        page: '80rem',
      },
    },
  },
  plugins: [],
}
