/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Paleta institucional Club Unión
        brand: {
          50:  '#F0F5FB',
          100: '#E8EEF6',
          200: '#B8C5DB',
          500: '#264A76',
          600: '#1E3A5F', // Primario
          700: '#152947',
          800: '#0F1F3A',
          900: '#080E20',
        },
        accent: {
          50:  '#DCFCE7',
          500: '#10B981',
          600: '#0EA36C',
          700: '#0B7C52',
        },
        danger: {
          50:  '#FEE2E2',
          500: '#F43F5E',
          600: '#E11D48',
          700: '#BE123C',
        },
        warn: {
          50:  '#FEF3C7',
          400: '#F59E0B',
          500: '#EA8000',
          600: '#C2410C',
          text: '#92400E',
        },
        info: {
          50:  '#E0F2FE',
          500: '#0284C7',
        },
      },
      fontFamily: {
        sans: ['Inter', 'SF Pro Text', 'Segoe UI', 'Helvetica', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 3px rgba(15, 23, 42, 0.06)',
        lifted: '0 4px 8px rgba(15, 23, 42, 0.08)',
        floating: '0 8px 12px rgba(15, 23, 42, 0.12)',
      },
      backgroundImage: {
        'gradient-brand':  'linear-gradient(180deg, #264A76 0%, #152947 100%)',
        'gradient-accent': 'linear-gradient(180deg, #10B981 0%, #0EA36C 100%)',
        'gradient-danger': 'linear-gradient(180deg, #F43F5E 0%, #BE123C 100%)',
        'gradient-warn':   'linear-gradient(90deg, #F59E0B 0%, #EA580C 100%)',
        'gradient-podio':  'linear-gradient(180deg, #FDE68A 0%, #F59E0B 100%)',
        'gradient-dark':   'linear-gradient(180deg, #0F172A 0%, #020617 100%)',
        'gradient-player-l': 'linear-gradient(180deg, #1E3A5F 0%, #0F1F3A 100%)',
        'gradient-player-r': 'linear-gradient(180deg, #7C3AED 0%, #5B21B6 100%)',
      },
      animation: {
        'pulse-live': 'pulse-live 1.5s ease-in-out infinite',
      },
      keyframes: {
        'pulse-live': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.6', transform: 'scale(1.15)' },
        },
      },
    },
  },
  plugins: [],
}
