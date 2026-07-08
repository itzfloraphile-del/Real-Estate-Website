/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#1B3A5C',
          50: '#EEF3F8',
          100: '#D6E1ED',
          200: '#ADC3DB',
          300: '#84A5C9',
          400: '#5B87B7',
          500: '#3E6E9C',
          600: '#1B3A5C',
          700: '#162F49',
          800: '#112337',
          900: '#0B1726',
        },
        gold: {
          DEFAULT: '#C9A84C',
          50: '#FBF7EC',
          100: '#F6ECD3',
          200: '#EDD8A2',
          300: '#E4C378',
          400: '#D8B060',
          500: '#C9A84C',
          600: '#A8893C',
          700: '#876B2F',
          800: '#604B21',
          900: '#3A2D14',
        },
        ivory: '#F9F6F0',
        charcoal: '#2C2C2C',
        coolgray: '#6B7280',
        bluegray: '#EDF2F7',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['Montserrat', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 2px 12px rgba(27,58,92,0.06)',
        'card-hover': '0 24px 48px -12px rgba(27,58,92,0.25)',
        'navy-glow': '0 8px 32px rgba(27,58,92,0.4)',
      },
      animation: {
        'pulse-badge': 'pulseBadge 2s ease-in-out infinite',
        'rise': 'rise 0.8s cubic-bezier(0.34,1.56,0.64,1) forwards',
        'fade-up': 'fadeUp 0.7s ease-out forwards',
        'gradient-shift': 'gradientShift 12s ease infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        pulseBadge: {
          '0%,100%': { transform: 'scale(1)', boxShadow: '0 0 0 0 rgba(201,168,76,0.6)' },
          '50%': { transform: 'scale(1.06)', boxShadow: '0 0 0 12px rgba(201,168,76,0)' },
        },
        rise: {
          '0%': { transform: 'translateY(60px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeUp: {
          '0%': { transform: 'translateY(30px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        gradientShift: {
          '0%,100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
      },
    },
  },
  plugins: [],
};
