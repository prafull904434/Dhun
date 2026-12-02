/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.js'],
  theme: {
    extend: {
      colors: {
        base: '#0b0b10',
        surface: '#14141c',
        raised: '#1d1d28',
        line: '#2a2a38',
        muted: '#9b9bae',
        brand: { DEFAULT: '#8b5cf6', hover: '#a78bfa', soft: 'rgba(139, 92, 246, 0.16)' },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
