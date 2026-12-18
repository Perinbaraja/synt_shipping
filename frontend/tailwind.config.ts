import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        synt: {
          primary: 'rgb(var(--primary-color-rgb) / <alpha-value>)',
          secondary: '#304FA0',
          navy: '#20236B',
          'navy-hover': '#181B54',
          grey: '#555555',
          card: '#F7F7F7',
          border: '#C8C8C8',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 18px rgba(0, 0, 0, 0.08)',
      },
    },
  },
  plugins: [],
};

export default config;
