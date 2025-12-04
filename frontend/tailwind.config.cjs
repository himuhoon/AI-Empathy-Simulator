/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        tealSoft: '#2AA8A3',
        coralPeach: '#FF9F7A',
        ivoryBg: '#F7F9FA',
        charcoal: '#1E293B',
      },
      borderRadius: {
        chat: '1.25rem',
      },
    },
  },
  plugins: [],
};


