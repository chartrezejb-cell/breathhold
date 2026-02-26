/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        abyss:  '#080C10',
        salt:   '#EDE9E0',
        depth:  '#1A2530',
        tide:   '#4A8FA8',
        breath: '#C8B89A',
      }
    }
  },
  plugins: [],
}