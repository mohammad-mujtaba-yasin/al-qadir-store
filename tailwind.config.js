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
        // Palette: Smoky Black / Olive Drab / Bone / Floral White. Old token names kept so classes still work.
        ink: '#11120D', // Smoky Black, page background and dark button text
        card: '#565449', // Olive Drab, muted surfaces only (never small text on black)
        olive: '#565449',
        gold: '#D8CFBC', // Bone, secondary text, borders, accents
        bone: '#D8CFBC',
        goldlight: '#FFFBF4', // Floral White, hover highlight
        cream: '#FFFBF4', // Floral White, main text and primary button background
      },
      fontFamily: {
        // Romelle (licensed file not in the project yet) wins once its @font-face is added; Jost until then.
        serif: ['Romelle', 'var(--font-jost)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-jost)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
