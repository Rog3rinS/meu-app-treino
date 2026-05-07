/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'nd-bg': '#0a0a0f',
        'nd-surface': '#12121a',
        'nd-card': '#1a1a24',
        'nd-cyan': '#06b6d4',
        'nd-blue': '#3b82f6',
        'nd-text': '#ffffff',
        'nd-text-secondary': 'rgba(255,255,255,0.6)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
