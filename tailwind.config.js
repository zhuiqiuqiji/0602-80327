/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,vue}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        basketball: {
          orange: '#FF6B35',
          dark: '#2C1810',
          court: '#2E7D32',
          wood: '#8B4513',
          rim: '#C0C0C0',
          net: '#FFFFFF',
        },
      },
      fontFamily: {
        bangers: ['Bangers', 'cursive'],
        sans: ['Noto Sans SC', 'sans-serif'],
      },
      animation: {
        'pulse-fast': 'pulse 0.5s ease-in-out infinite',
        'bounce-slow': 'bounce 2s infinite',
        'flame': 'flame 0.5s ease-in-out infinite alternate',
        'swing': 'swing 0.3s ease-in-out',
        'flash': 'flash 0.3s ease-out',
        'score-pop': 'scorePop 0.5s ease-out',
      },
      keyframes: {
        flame: {
          '0%': { transform: 'scale(1) rotate(-2deg)', opacity: '0.8' },
          '100%': { transform: 'scale(1.1) rotate(2deg)', opacity: '1' },
        },
        swing: {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '25%': { transform: 'rotate(-10deg)' },
          '75%': { transform: 'rotate(10deg)' },
        },
        flash: {
          '0%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
        scorePop: {
          '0%': { transform: 'scale(0.5)', opacity: '0' },
          '50%': { transform: 'scale(1.2)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
