/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'prompt': ['Prompt', 'system-ui', 'Avenir', 'Helvetica', 'Arial', 'sans-serif'],
      },
      colors: {
        primary: '#ffffff',
        secondary: '#2BA84A',
        text: '#2D3A3A',
        'text-light': 'rgba(255,255,255,0.87)',
      },
    },
  },
  plugins: [],
}
