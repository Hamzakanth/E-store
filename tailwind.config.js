/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#000000',
        'accent-blue': '#0071E3',
        'samsung-blue': '#1428A0',
        'oppo-green': '#1DB954',
        'xiaomi-orange': '#FF6900',
        bg: '#F5F5F7',
        surface: '#FFFFFF',
        'text-primary': '#1D1D1F',
        'text-secondary': '#6E6E73',
        border: '#D2D2D7',
        danger: '#FF3B30',
        success: '#34C759',
        warning: '#FF9500',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      screens: {
        xl: '1280px',
      },
    },
  },
  plugins: [],
}
