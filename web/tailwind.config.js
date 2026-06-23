/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#1a1a1e',
          dim: '#6e6e78',
          faint: '#a0a0aa',
        },
        surface: {
          DEFAULT: '#ffffff',
          soft: '#f8f8fa',
          card: '#ffffff',
        },
        line: {
          DEFAULT: '#e2e2e6',
          bright: '#c0c0c8',
        },
        ndot: {
          DEFAULT: '#ff3b1f',
          hover: '#e03518',
          glow: 'rgba(255,59,31,0.12)',
          green: '#1fa852',
          greenGlow: 'rgba(31,168,82,0.12)',
        },
      },
      fontFamily: {
        dot: ['"NDot 47"', '"NDot"', '"JetBrains Mono"', 'ui-monospace', 'monospace'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      letterSpacing: {
        wide2: '0.18em',
      },
      boxShadow: {
        glow: '0 4px 24px -4px rgba(255,59,31,0.35)',
        'glow-green': '0 4px 24px -4px rgba(31,168,82,0.35)',
        card: '0 4px 20px rgba(0,0,0,0.08)',
        'card-hover': '0 8px 40px rgba(0,0,0,0.12)',
      },
    },
  },
  plugins: [],
};
