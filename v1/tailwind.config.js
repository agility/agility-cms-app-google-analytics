/** @type {import('tailwindcss').Config} */
module.exports = {
  // dark: follows the Manager App (App SDK 2.6 sets data-mode="dark" on <html>), not the OS
  darkMode: ['class', '[data-mode="dark"]'],
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",

    // Or if using `src` directory:
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'agility-purple': '#7933dd',
        // Plenum 2.8's primary (its CSS variable): the Loader's arc and the combobox highlight
        primary: { 600: 'rgb(var(--primary-600) / <alpha-value>)' },
        'dashboard-title': '#111827',
        'line': '#4600AA',
        'line-2': '#691AD8',
        'line-3': '#BC99EE',
        'line-4': '#111827',
      },
    },
  },
  plugins: [],
}
