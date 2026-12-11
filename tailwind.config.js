/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          950: '#07111E',
          900: '#0B192C',
          800: '#102542',
          700: '#17345A',
        },
      },
    },
  },
  plugins: [],
};
