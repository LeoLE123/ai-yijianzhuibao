/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-dark': '#0F0F1A',
        'bg-card': '#1A1A2E',
        'primary': '#7C5CFC',
        'accent': '#FF6B35',
        'text-main': '#FFFFFF',
        'text-secondary': '#A0A0B2',
        'border-dark': '#2A2A3E',
      },
      fontFamily: {
        'sans': ['Inter', 'PingFang SC', 'Microsoft YaHei', 'sans-serif'],
        'mono': ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'gradient-border': 'gradient-border 2s ease infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        'gradient-border': {
          '0%, 100%': { borderColor: '#7C5CFC' },
          '50%': { borderColor: '#FF6B35' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(124, 92, 252, 0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(124, 92, 252, 0.6)' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
}
