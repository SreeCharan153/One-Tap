/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        amber: '#C99616',
        canvas: '#1A1A1A',
      },
    },
  },
  plugins: [],
};
