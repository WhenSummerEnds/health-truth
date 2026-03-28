/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./App.tsx",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        medical: {
          50: '#effefb',
          100: '#e6fdf8',
          200: '#bffbee',
          300: '#7cf4d9',
          400: '#35e7c4',
          500: '#0dd5b2',
          600: '#00a68c',  // primary
          700: '#058169',
          800: '#0a6654',
          900: '#0c5544',
          950: '#003330',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
