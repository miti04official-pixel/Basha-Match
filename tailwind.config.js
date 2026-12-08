/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#F0FDFA',
          100: '#C8F7F5',
          200: '#A0F0EC',
          300: '#63D5DD',
          400: '#2EC4CE',
          500: '#0B8996',
          600: '#08737E',
          700: '#075E67',
          800: '#073F49',
          900: '#04272E',
        },
        slateTeal: {
          50: '#F9FFFF',
          100: '#F4FFFF',
          200: '#E2F7F8',
          300: '#CBE7E9',
          400: '#9AB5B9',
          500: '#5E8992',
          600: '#436870',
          700: '#2C4950',
          800: '#173036',
          900: '#0B1C20',
        }
      },
      fontFamily: {
        sans: ['Arial', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}

