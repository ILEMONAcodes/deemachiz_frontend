import type { Config } from 'tailwindcss';

// Hollin-reference design tokens (see ecommerce-crazy/reference-uixalamin/ANATOMY.md).
// Light mint-white store; colour lives in flat product-card grounds + one
// saturated brand red. `brand` is a red scale so legacy shop/auth surfaces
// pick up the identity without edits; admin keeps its slate chrome.
const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        page: '#F8FDF9',
        ink: '#111418',
        pale: '#E9EEE8',
        card: {
          sage: '#B6C3A5',
          pink: '#F0B8BE',
          lavender: '#C7BCE5',
          slate: '#476184',
          yellow: '#F6DF66',
          mint: '#A7DAB7',
          sky: '#7FB8E8',
          olive: '#757449',
          teal: '#093D46',
        },
        brand: {
          50: '#FEF2F0', 100: '#FEE3DE', 200: '#FCC9BF', 300: '#FAA18D',
          400: '#F56B4A', 500: '#ED3311', 600: '#D92B0D', 700: '#B4220B',
          800: '#8F1D0E', 900: '#751D10', 950: '#400B04',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'rise-in': {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'rise-in': 'rise-in 0.5s cubic-bezier(0.23, 1, 0.32, 1) both',
      },
    },
  },
  plugins: [],
};

export default config;
