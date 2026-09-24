/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"SF Pro Display"',
          '"SF Pro Text"',
          "Inter",
          '"Segoe UI"',
          "Roboto",
          "sans-serif"
        ],
        serif: [
          '"Latin Modern Roman"',
          '"Computer Modern"',
          '"Latin Modern Roman 10"',
          '"Times New Roman"',
          "Times",
          "serif"
        ],
      },
      colors: {
        surface: {
          DEFAULT: '#f8f9fa',
          hover: '#f3f4f6',
          muted: '#f1f3f5',
        },
        border: {
          subtle: '#e5e7eb',
          DEFAULT: '#d9d9d9',
          focus: '#2563eb',
        },
        content: {
          primary: '#111111',
          secondary: '#6b7280',
          tertiary: '#9ca3af',
        },
        accent: {
          DEFAULT: '#2563eb',
          hover: '#1d4ed8',
          light: '#eff6ff',
          muted: '#dbeafe',
        }
      },
      boxShadow: {
        'paper': '0 4px 20px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.04)',
        'subtle': '0 1px 2px rgba(0, 0, 0, 0.04)',
        'card': '0 1px 3px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.03)',
      }
    },
  },
  plugins: [],
}
