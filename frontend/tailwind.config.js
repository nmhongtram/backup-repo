/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef6ff',
          100: '#d9ebff',
          500: '#2f74ff',
          600: '#245de6',
          700: '#2249b8',
        },
        violet: {
          50: '#f5f2ff',
          100: '#ebe4ff',
          500: '#7a5cff',
          600: '#6044dc',
        },
      },
      boxShadow: {
        soft: '0 10px 30px rgba(34, 53, 104, 0.08)',
      },
    },
  },
  plugins: [],
}
