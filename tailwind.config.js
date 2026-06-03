/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F4EFE6',     // warm off-white background
        ink: '#1A1813',       // near-black text
        amber: {
          DEFAULT: '#E08A2B', // tamarind/amber accent
          dark: '#B86F1C',
          soft: '#F3D9B0',
        },
        teal: {
          DEFAULT: '#0E6B62', // deep teal secondary
          dark: '#0A5048',
          soft: '#CDE3DF',
        },
        clay: '#EDE5D6',      // card surface
        line: '#D9CFBD',      // borders
        muted: '#7A7363',     // muted text
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        body: ['Outfit', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 0 0 #D9CFBD, 0 2px 8px -2px rgba(26,24,19,0.08)',
        lift: '0 8px 30px -8px rgba(26,24,19,0.20)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
}
