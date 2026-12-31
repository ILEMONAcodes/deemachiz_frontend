import type { Config } from 'tailwindcss';

// Midnight Sleep Club design tokens (Phase 1).
// One loud accent (butter) reserved for touch/heat moments only.
// `brand` blue kept so untouched admin/auth surfaces don't break.
const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ink: { 950: '#100a17', 900: '#171021', 800: '#1f1530' },
        surface: { DEFAULT: '#251839', raised: '#2f2047', soft: '#3a2a56' },
        line: '#453363',
        cream: { DEFAULT: '#fff4e3', dim: '#d8c9e6', faint: '#a894c4' },
        butter: { DEFAULT: '#ffce3d', deep: '#e8a90c', soft: '#ffe29a' },
        brand: {
          50: '#eff6ff', 100: '#dbeafe', 200: '#bfdbfe', 300: '#93c5fd',
          400: '#60a5fa', 500: '#3b82f6', 600: '#2563eb', 700: '#1d4ed8',
          800: '#1e40af', 900: '#1e3a8a', 950: '#172554',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      borderRadius: { club: '1.75rem', 'club-lg': '2.5rem' },
      transitionTimingFunction: {
        club: 'cubic-bezier(0.23, 1, 0.32, 1)',
        drawer: 'cubic-bezier(0.32, 0.72, 0, 1)',
      },
      keyframes: {
        bob: {
          '0%, 100%': { transform: 'translateY(0) rotate(-2deg)' },
          '50%': { transform: 'translateY(-14px) rotate(1.5deg)' },
        },
        'spin-slow': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        'rise-in': {
          from: { opacity: '0', transform: 'translateY(18px) scale(0.98)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        twinkle: {
          '0%, 100%': { opacity: '0.25' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        bob: 'bob 5s ease-in-out infinite',
        'spin-slow': 'spin-slow 60s linear infinite',
        'rise-in': 'rise-in 0.55s cubic-bezier(0.23, 1, 0.32, 1) both',
        twinkle: 'twinkle 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
