/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Sora', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          50: '#F5F7FA',
          100: '#E9EDF3',
          200: '#D3DAE5',
          300: '#A9B5C8',
          400: '#7A8AA3',
          500: '#55657F',
          600: '#3B4A63',
          700: '#263248',
          800: '#1B2740',
          900: '#101B35',
          950: '#0A1227',
        },
        teal: {
          50: '#EAF2FF',
          100: '#DBE8FF',
          200: '#BFD6FF',
          300: '#93B8FF',
          400: '#5B93FA',
          500: '#2563EB',
          600: '#1D4ED8',
          700: '#1E40AF',
          800: '#1E3A8A',
          900: '#172C66',
        },
        mist: {
          50: '#FAFBFD',
          100: '#F5F7FA',
          200: '#E4E9F1',
          300: '#CBD3DF',
          400: '#94A0B4',
          500: '#64718A',
          600: '#475269',
        },
      },
      boxShadow: {
        glow: '0 0 60px -12px rgba(37, 99, 235, 0.45)',
        card: '0 12px 40px -12px rgba(16, 27, 53, 0.16)',
        cardHover: '0 20px 50px -12px rgba(16, 27, 53, 0.26)',
      },
    },
  },
  plugins: [],
};
