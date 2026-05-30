/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#040810',
          900: '#0a0f1e',
          800: '#0f1729',
          700: '#162035',
          600: '#1e2d47',
        },
        sky: {
          400: '#38bdf8',
          500: '#0ea5e9',
        },
        accent: '#818cf8',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}
