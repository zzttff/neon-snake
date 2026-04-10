/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'ns-deep': 'var(--ns-bg-deep)',
        'ns-cyan': 'var(--ns-neon-cyan)',
        'ns-pink': 'var(--ns-neon-pink)',
        'ns-purple': 'var(--ns-neon-purple)',
        'ns-green': 'var(--ns-neon-green)',
      },
      fontFamily: {
        orbitron: ['Orbitron', 'sans-serif'],
        rajdhani: ['Rajdhani', 'sans-serif'],
      },
      transitionDuration: {
        ns: 'var(--ns-duration-hover)',
      },
      boxShadow: {
        'neon-cyan': '0 0 15px rgba(0, 243, 255, 0.35)',
        'neon-pink': '0 0 15px rgba(255, 0, 255, 0.35)',
      },
    },
  },
  plugins: [],
}
