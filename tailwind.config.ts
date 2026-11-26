// tailwind.config.ts
import type { Config } from 'tailwindcss'
import forms from '@tailwindcss/forms'

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#5F7148', // verde oliva/salvia principal
          leaf: '#7E9063',
          sage: '#A9B79B',
          olive: '#4C5B3C',
          dark: '#2F3528',
          ink: '#23271E',
          cream: '#F8F4EC',
          sand: '#EFE6D6',
          wood: '#D8C7AC',
          terracotta: '#C47C5A',
          brown: '#6E4B36',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'Georgia', 'serif'],
      },
      keyframes: {
        'slide-in-right': {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(18px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'slide-in-right': 'slide-in-right 250ms ease-out',
        'fade-in': 'fade-in 200ms ease-out',
        'fade-up': 'fade-up 700ms cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [forms],
}
export default config
