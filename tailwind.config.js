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
        // Retro navy ink (reference: deep indigo background of the ribbon art)
        carbon: {
          950: '#090B1A',
          900: '#0E1124',
          850: '#141832',
          800: '#1B2040',
          700: '#272E55',
        },
        // Retro gold / burnt orange (replaces the old amber)
        amberGold: {
          200: '#F8E7C9',
          300: '#F2D19C',
          400: '#E9A45B',
          500: '#E07B39',
          600: '#C4622A',
          700: '#A04E23',
          950: '#3A1F14',
        },
        // Retro teal (replaces the old cold blue accent)
        frost: {
          200: '#C6E8E3',
          300: '#95D6CE',
          400: '#5CBFB5',
          500: '#45B3A8',
          950: '#0C2B2A',
        },
        // Retro ribbon ramp, for stripe art and highlights
        cream: {
          100: '#FBF5E7',
          200: '#F4E8CE',
          300: '#EADCC0',
          400: '#DCC9A6',
        },
        plum: {
          400: '#A855C7',
          500: '#8A3AA8',
          600: '#6E2A7F',
        },
        magenta: {
          400: '#D9426B',
          500: '#B4284F',
        },
        retroRed: {
          400: '#E2624A',
          500: '#D64A3B',
        },
        olive: {
          400: '#C4CB5E',
          500: '#AEB63F',
          600: '#8E9530',
        },
      },
      fontFamily: {
        sans: ['Golos Text', 'Segoe UI', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'glass-inset': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.25)',
        'glow-amber': '0 0 25px -5px rgba(224, 123, 57, 0.4)',
        'glow-frost': '0 0 25px -5px rgba(69, 179, 168, 0.4)',
      },
    },
  },
  plugins: [],
}
