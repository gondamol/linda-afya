/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // WHO/ISH CVD risk-chart colours, used for the traffic-light UI.
        risk: {
          green: '#1a9850',
          yellow: '#fee08b',
          orange: '#fc8d59',
          red: '#d73027',
          deepred: '#7f0000',
        },
        brand: {
          DEFAULT: '#0d7d56', // Kenyan health-green
          dark: '#095c3f',
        },
        // Warm gold accent for public-site calls-to-action (pairs with the green).
        accent: {
          DEFAULT: '#d97706', // amber-600
          dark: '#b45309', // amber-700
        },
      },
      minHeight: { tap: '44px' },
      minWidth: { tap: '44px' },
    },
  },
  plugins: [],
}
