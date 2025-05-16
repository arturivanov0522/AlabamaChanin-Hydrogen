import formsPlugin from '@tailwindcss/forms';
import typographyPlugin from '@tailwindcss/typography';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./app/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        primary: 'var(--font-primary)',
        medium: 'var(--font-medium)',
      },
      leading: {
        tight: '20px'
      }
    },
  },
  plugins: [
    formsPlugin,
    typographyPlugin,
    require('tailwindcss-animated')   
  ],
};
