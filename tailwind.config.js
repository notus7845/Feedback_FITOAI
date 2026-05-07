/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        sage: {
          50:  '#f3f7f0',
          100: '#e3edd9',
          200: '#c7dbb5',
          300: '#a1c287',
          400: '#7da860',
          500: '#5c8c42',
          600: '#477033',
          700: '#38582a',
          800: '#2e4724',
          900: '#273c1f',
        },
        cream: {
          50:  '#fdfaf3',
          100: '#f9f3e3',
          200: '#f2e7c9',
          300: '#e8d5a3',
          400: '#d9bc78',
        },
      },
    },
  },
  plugins: [],
};
