/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'serif': ['Lora', 'Georgia', 'serif'],
        'arabic': ['Amiri', 'Arabic UI Text', 'serif'],
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#f0f9f4',
          100: '#dcf2e4',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
        sage: {
          50: '#f6f7f6',
          100: '#e3e6e3',
          200: '#c7cdc7',
          300: '#a1aca1',
          400: '#7a877a',
          500: '#5e6b5e',
          600: '#4a554a',
          700: '#3d453d',
          800: '#333933',
          900: '#2c302c',
        }
      }
    },
  },
  plugins: [],
}