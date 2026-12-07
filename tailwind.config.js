/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: '#0A0A0A',
        card: '#141414',
        gold: '#C9A24B',
        goldlight: '#E8C876',
        cream: '#F5EFE6',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'serif'],
        sans: ['Jost', 'sans-serif'],
      },
      maxWidth: {
        shell: '80rem',
      },
    },
  },
  plugins: [],
};
