import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/**/*.{ts,tsx,html}',
    './electron/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Design tokens
        brand: {
          accent: '#10b981',    // emerald-500
          warning: '#f59e0b',   // amber-500
          danger: '#ef4444',    // red-500
        },
      },
      fontFamily: {
        sans: ['system-ui', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '0.5rem', // 8px — rounded-lg
      },
    },
  },
  plugins: [],
}

export default config
