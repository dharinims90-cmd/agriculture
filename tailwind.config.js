/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        agri: {
          50: '#F2FAF4',
          100: '#DFF3E6',
          200: '#BCE6CC',
          300: '#8AD2A7',
          400: '#4BB477',
          500: '#1F9956',
          600: '#16834A',
          700: '#105C36',
          800: '#0D4A2B',
          900: '#08331E',
        },
        earth: {
          50: '#FAF8F4',
          100: '#F2ECE1',
          200: '#E5D8C3',
          500: '#9A7B4F',
          700: '#6B5232',
        },
        surface: '#F7FAF7',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(16, 92, 54, 0.08)',
        card: '0 10px 30px -10px rgba(16, 92, 54, 0.12)',
      },
    },
  },
  plugins: [],
}
