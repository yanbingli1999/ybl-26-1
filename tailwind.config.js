/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      fontFamily: {
        mono: ['"JetBrains Mono"', 'monospace'],
        sans: ['"Noto Sans SC"', 'system-ui', 'sans-serif'],
      },
      colors: {
        'bg-primary': '#1a2332',
        'bg-secondary': '#223049',
        'bg-tertiary': '#2d3f5c',
        'bg-card': '#1e2a3d',
        'accent-orange': '#ff8c42',
        'accent-teal': '#2ec4b6',
        'accent-red': '#ef4444',
        'accent-yellow': '#fbbf24',
        'accent-green': '#10b981',
        'accent-blue': '#3b82f6',
        'border-metal': '#3a4d6b',
        'text-primary': '#e2e8f0',
        'text-secondary': '#94a3b8',
        'text-muted': '#64748b',
      },
      boxShadow: {
        'glow-orange': '0 0 12px rgba(255, 140, 66, 0.45)',
        'glow-teal': '0 0 12px rgba(46, 196, 182, 0.45)',
        'glow-red': '0 0 12px rgba(239, 68, 68, 0.5)',
        'card': '0 4px 16px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255,255,255,0.05)',
        'inset-metal': 'inset 0 1px 0 rgba(255,255,255,0.06), inset 0 -1px 0 rgba(0,0,0,0.3)',
      },
      backgroundImage: {
        'fog-gradient': 'linear-gradient(135deg, #1a2332 0%, #243447 40%, #1c2a3e 100%)',
        'metal-gradient': 'linear-gradient(180deg, #324560 0%, #223049 100%)',
      },
      animation: {
        'pulse-fast': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pulse-slow': 'pulse 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'blink': 'blink 1s step-start infinite',
      },
      keyframes: {
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.3' },
        },
      },
    },
  },
  plugins: [],
};
