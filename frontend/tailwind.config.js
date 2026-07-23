/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#5b9cf6',
          500: '#2f6fed',
          600: '#1d4fd8',
          700: '#1739ad',
          800: '#132c86',
          900: '#0d2163',
          950: '#081540',
        },
        accent: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(135deg, #0d2163 0%, #1739ad 45%, #2f6fed 100%)',
      },
      keyframes: {
        'pulse-slow': {
          '0%, 100%': { opacity: '0.6', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.15)' },
        },
        'track-shimmer': {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
        smoke: {
          '0%': { transform: 'translateY(0) scale(0.6)', opacity: '0.5' },
          '100%': { transform: 'translateY(-26px) scale(1.5)', opacity: '0' },
        },
        'cta-glow': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(245, 158, 11, 0.55)' },
          '50%': { boxShadow: '0 0 0 12px rgba(245, 158, 11, 0)' },
        },
      },
      animation: {
        'pulse-slow': 'pulse-slow 2.4s ease-in-out infinite',
        'track-shimmer': 'track-shimmer 3s linear infinite',
        smoke: 'smoke 1.8s ease-out infinite',
        'cta-glow': 'cta-glow 2s ease-out infinite',
      },
      boxShadow: {
        'glow-brand': '0 0 50px -12px rgba(47, 111, 237, 0.55)',
        'glow-accent': '0 0 50px -12px rgba(245, 158, 11, 0.5)',
        'glow-sm': '0 0 20px -6px rgba(47, 111, 237, 0.4)',
      },
    },
  },
  plugins: [],
};
