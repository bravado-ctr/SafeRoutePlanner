/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bgDark: '#0f1115',
        cardDark: '#1a1d24'
      },
      boxShadow: {
        soft: '0 0 30px rgba(76, 201, 240, 0.12)',
        glow: '0 0 30px rgba(255, 255, 255, 0.08)'
      }
    }
  },
  plugins: []
};