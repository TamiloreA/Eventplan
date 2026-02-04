/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Georgia', 'serif'],
      },
      colors: {
        cream: '#FFFBF5',
        primary: '#A020F0', // Purple
        'primary-foreground': '#FFFFFF',
        accent: '#FFC700', // Yellow/Gold for dots
      },
    },
  },
  plugins: [],
};
