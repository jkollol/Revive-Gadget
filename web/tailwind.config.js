/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#14141a',
          dim: '#5e5e68',
          faint: '#a0a0aa',
        },
        surface: {
          DEFAULT: '#ffffff',
          soft: '#f8f8fa',
          card: '#ffffff',
        },
        line: {
          DEFAULT: '#e8e8ec',
          bright: '#c8c8d0',
        },
        ndot: {
          DEFAULT: '#ff6a00',          // Revive orange
          bright: '#ff8520',
          hover: '#e55f00',
          glow: 'rgba(255,106,0,0.12)',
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
        glow: '0 4px 24px -4px rgba(255,106,0,0.45)',
        'glow-green': '0 4px 24px -4px rgba(31,168,82,0.35)',
        card: '0 4px 20px rgba(0,0,0,0.08)',
        'card-hover': '0 12px 40px -8px rgba(255,106,0,0.18)',
      },
    },
  },
  plugins: [],
};
