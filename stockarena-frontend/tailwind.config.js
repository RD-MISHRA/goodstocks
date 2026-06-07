/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg:       '#0a0d12',
        surface:  '#111620',
        surface2: '#181f2e',
        border:   '#1e2a3a',
        green:    '#00e5a0',
        red:      '#ff4d6d',
        amber:    '#f59e0b',
        blue:     '#0ea5e9',
        purple:   '#a855f7',
        muted:    '#7a8499',
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
