/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // WhatsApp Color Theme
        wa: {
          green: '#25D366',       // WhatsApp primary green
          dark: '#075E54',        // WhatsApp dark green (header)
          teal: '#128C7E',        // WhatsApp teal
          light: '#DCF8C6',       // WhatsApp light green (message bubble)
          bg: '#ECE5DD',          // WhatsApp background
          white: '#FFFFFF',
          gray: '#667781',
          'dark-gray': '#3B4A54',
          blue: '#34B7F1',        // WhatsApp blue (read receipts)
        },
        primary: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#25D366',   // WhatsApp green
          600: '#128C7E',   // WhatsApp teal
          700: '#075E54',   // WhatsApp dark
          800: '#064e42',
          900: '#053d34',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Syne"', 'sans-serif'],
        sinhala: ['"Noto Sans Sinhala"', 'sans-serif'],
      },
      backgroundImage: {
        'wa-pattern': "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23128C7E' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
      },
      animation: {
        'slide-up': 'slideUp 0.3s ease-out',
        'fade-in': 'fadeIn 0.4s ease-out',
        'bounce-in': 'bounceIn 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        'pulse-green': 'pulseGreen 2s infinite',
        'typing': 'typing 1.4s infinite',
      },
      keyframes: {
        slideUp: { from: { transform: 'translateY(20px)', opacity: 0 }, to: { transform: 'translateY(0)', opacity: 1 } },
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        bounceIn: { from: { transform: 'scale(0.8)', opacity: 0 }, to: { transform: 'scale(1)', opacity: 1 } },
        pulseGreen: { '0%, 100%': { boxShadow: '0 0 0 0 rgba(37, 211, 102, 0.4)' }, '50%': { boxShadow: '0 0 0 10px rgba(37, 211, 102, 0)' } },
        typing: { '0%, 60%, 100%': { transform: 'translateY(0)' }, '30%': { transform: 'translateY(-4px)' } },
      },
      boxShadow: {
        'wa': '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.06)',
        'wa-md': '0 4px 6px -1px rgba(7, 94, 84, 0.1), 0 2px 4px -1px rgba(7, 94, 84, 0.06)',
        'wa-lg': '0 10px 25px -3px rgba(7, 94, 84, 0.15)',
      }
    },
  },
  plugins: [],
}
