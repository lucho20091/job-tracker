/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        black: {
          50: "#f4f2f1",
          100: "#e8e6e3",
          200: "#d2ccc6",
          300: "#bbb3aa",
          400: "#a4998e",
          500: "#8e8071",
          600: "#71665b",
          700: "#554d44",
          800: "#39332d",
          900: "#1c1a17",
          950: "#141210",
        },
      },
    },
  },
  plugins: [],
};