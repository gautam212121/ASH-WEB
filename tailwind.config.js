export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: { 50:"#eef4ff",100:"#dbe7ff",200:"#bcd2ff",300:"#8eb4ff",400:"#5a8cff",500:"#3563ff",600:"#1e40af",700:"#1d4ed8",800:"#1e3a8a",900:"#0f172a" },
        accent: { 500:"#10b981", 600:"#059669" }
      },
      boxShadow: {
        '2xs': '0 1px 2px 0 rgba(0, 0, 0, 0.03)',
        'xs': '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
      },
      dropShadow: {
        'xs': '0 1px 1px rgba(0, 0, 0, 0.05)'
      },
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "system-ui", "sans-serif"],
        display: ["'Plus Jakarta Sans'", "Inter", "-apple-system", "sans-serif"]
      },
      animation: {
        "float": "float 6s ease-in-out infinite",
        "slide-up": "slideUp .4s ease-out forwards"
      },
      keyframes: {
        float: { "0%,100%":{transform:"translateY(0)"}, "50%":{transform:"translateY(-12px)"} },
        slideUp: { "0%":{opacity:0,transform:"translateY(16px)"}, "100%":{opacity:1,transform:"translateY(0)"} }
      }
    }
  },
  plugins: []
}
