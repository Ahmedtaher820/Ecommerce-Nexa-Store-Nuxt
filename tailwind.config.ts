import type { Config } from 'tailwindcss'

export default {
  content: [
    './app/components/**/*.{vue,js,ts}',
    './app/layouts/**/*.vue',
    './app/pages/**/*.vue',
    './app/plugins/**/*.{js,ts}',
    './app/app.vue'
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: '#F7F3EE',
          50: '#FBF9F6',
          100: '#F7F3EE',
          200: '#EFE8DF',
          300: '#E4D9CB'
        },
        charcoal: {
          DEFAULT: '#1A1A1A',
          700: '#2A2A2A',
          800: '#1A1A1A',
          900: '#111111'
        },
        tan: {
          DEFAULT: '#C4A574',
          400: '#D4B896',
          500: '#C4A574',
          600: '#A8895A'
        },
        sand: {
          DEFAULT: '#D6CBBE',
          100: '#EDE6DE',
          200: '#D6CBBE'
        },
        admin: {
          sidebar: '#161616',
          panel: '#1E1E1E',
          border: '#2C2C2C'
        }
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        soft: '0 8px 30px rgba(26, 26, 26, 0.06)'
      }
    }
  },
  plugins: []
} satisfies Config
