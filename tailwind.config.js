/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          light: '#E6FFFA',
          DEFAULT: '#00D1B2',
          dark: '#00A896',
        },
        secondary: {
          DEFAULT: '#00B4D8',
          dark: '#0096C7',
        },
        gradient: {
          start: '#00D1B2',
          end: '#00B4D8',
        },
      },
    },
  },
  plugins: [],
};
