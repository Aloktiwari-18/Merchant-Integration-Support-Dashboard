export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        blue: { 50: '#f0f9ff', 100: '#e0f2fe', 500: '#0ea5e9', 600: '#0284c7', 700: '#0369a1' },
        green: { 50: '#f0fdf4', 500: '#22c55e', 600: '#16a34a' },
        red: { 50: '#fef2f2', 500: '#ef4444', 600: '#dc2626' },
        yellow: { 50: '#fffbeb', 500: '#eab308', 600: '#ca8a04' },
        gray: { 50: '#f9fafb', 100: '#f3f4f6', 200: '#e5e7eb', 300: '#d1d5db', 400: '#9ca3af', 500: '#6b7280', 600: '#4b5563', 700: '#374151', 800: '#1f2937', 900: '#111827' }
      }
    }
  },
  plugins: []
}
