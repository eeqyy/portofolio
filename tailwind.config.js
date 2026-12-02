/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./app.vue",
    "./error.vue",
    "./components/**/*.{vue,js,ts,tsx}",
    "./layouts/**/*.{vue,tsx}",
    "./pages/**/*.{vue,tsx}",
    "./composables/**/*.{js,ts,tsx}",
    "./plugins/**/*.{js,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        pixel: ['"Pixelify Sans"', "monospace"],
        sans: [
          '"Plus Jakarta Sans"',
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
