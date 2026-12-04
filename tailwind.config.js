/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: '#0d9488',
        brandDark: '#0f766e',
        brandLight: '#ccfbf1',
        amber: '#f59e0b',
        ink: '#111827',
        paper: '#fafaf8',
        soft: '#f3f4f6',
      },
      fontFamily: {
        sans: ['Figtree', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
        heading: ['Playfair Display', 'serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.25rem',
      },
      boxShadow: {
        'soft': '0 10px 30px -10px rgba(0, 0, 0, 0.06)',
        'soft-lg': '0 20px 40px -15px rgba(0, 0, 0, 0.08)',
        'glass': '0 8px 32px rgba(0, 0, 0, 0.06)',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        bob: 'bob 5s ease-in-out infinite',
        'pin-drop': 'pinDrop 0.75s cubic-bezier(0.175, 0.885, 0.32, 1.275) backwards',
        'pop-spring': 'popSpring 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) backwards',
      },
      keyframes: {
        bob: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        pinDrop: {
          '0%': { opacity: '0', transform: 'translateY(-42px) scale(0.85)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        popSpring: {
          '0%': { opacity: '0', transform: 'scale(0.7) translateY(8px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
