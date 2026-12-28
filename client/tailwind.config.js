/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Core Mandated Palette: Royal Burgundy / Aged Parchment / Ivory Vellum / Velvet Rose
        burgundy: {
          950: '#120A0D',
          900: '#1A0E12',
          850: '#26131A',
          800: '#311721',
          700: '#5C0017',
          600: '#800020', // Core Royal Burgundy
          500: '#9A1436',
        },
        rose: {
          300: '#EE9AA5',
          400: '#E27280',
          500: '#D45060', // Core Velvet Rose
          600: '#B63A4A',
        },
        parchment: {
          50: '#FFF9F2',  // Core Ivory Vellum
          100: '#F3E6D5', // Core Aged Parchment
          200: '#EAD8C2',
          300: '#C7B2A0',
          400: '#A89282',
          900: '#2A1218', // High-contrast ink on parchment
        },
        // Semantic aliases mapping existing utility classes harmoniously onto oxblood/parchment/rose
        obsidian: {
          950: '#120A0D',
          900: '#160C10',
          850: '#1A0E12',
          800: '#211117',
          750: '#26131A',
          700: 'rgba(243, 230, 213, 0.16)',
          600: 'rgba(243, 230, 213, 0.28)',
        },
        gold: {
          200: '#FFF9F2',
          300: '#F3E6D5',
          400: '#E27280',
          500: '#D45060',
          600: '#800020',
          700: '#5C0017',
        },
        crimson: {
          500: '#E27280',
          600: '#800020',
        },
        arcane: {
          400: '#E2909B',
          500: '#D45060',
        },
        emerald: {
          500: '#58B088',
        },
      },
      fontFamily: {
        display: ['"Cinzel"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        prose: ['"Source Serif 4"', 'Georgia', '"Times New Roman"', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        forge: '0 14px 34px -14px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(243, 230, 213, 0.11)',
        glow: '0 0 26px -6px rgba(212, 80, 96, 0.45)',
        seal: '0 6px 18px -4px rgba(128, 0, 32, 0.72), inset 0 1px 2px rgba(255, 249, 242, 0.25)',
      },
    },
  },
  plugins: [],
};
