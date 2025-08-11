/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'spektra': {
          'dark': '#282c34',  // header rengi
          // diğer kurumsal renkler buraya eklenebilir
        }
      }
    },
  },
  plugins: [],
}

