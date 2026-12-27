module.exports = {
  content: ['./index.html', './js/*.js'],
  theme: {
    extend: {
      colors: {
        cream: '#FFF9F4', paper: '#FFFDFB',
        blush: { DEFAULT: '#FDE2E8', deep: '#F9C7D3' },
        rose: { DEFAULT: '#EE8FA8', deep: '#D65C80', dark: '#B84063' },
        wine: { DEFAULT: '#7B2D43', soft: '#9A3B56' },
        ink: '#4A2C35', muted: '#8C6A74', line: '#F3D9DF', gold: '#E8B86D'
      },
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'system-ui', 'sans-serif'],
        script: ['Pacifico', 'cursive'],
        hand: ['"Dancing Script"', 'cursive']
      },
      boxShadow: {
        soft: '0 24px 60px -30px rgba(160,70,95,.38)',
        card: '0 14px 40px -24px rgba(123,45,67,.30)'
      },
      borderRadius: { '4xl': '2rem' }
    }
  }
};
