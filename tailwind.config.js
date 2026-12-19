/** @type {import('tailwindcss').Config} */

// Every colour reads a channel variable from app/globals.css, the single source of the 4-colour palette.
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        smoke: token('smoke'), // Smoky Black: page background, text on light buttons
        olive: token('olive'), // Olive Drab: muted surfaces and accents only, never small text on black
        bone: token('bone'), // Bone: secondary text, borders, dividers
        floral: token('floral'), // Floral White: main text, primary button background
        // Admin screens are out of scope for the storefront redesign and still use these names.
        // They point at the same 4 palette values, so no old colour can come back through them.
        ink: token('smoke'),
        card: token('olive'),
        gold: token('bone'),
        goldlight: token('floral'),
        cream: token('floral'),
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'], // Bodoni Moda: headings, logo, product names
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'], // Jost: body, buttons, labels
        serif: ['var(--font-display)', 'Georgia', 'serif'], // admin alias of display
      },
      borderRadius: {
        glass: '1.5rem',
      },
    },
  },
  plugins: [],
};
