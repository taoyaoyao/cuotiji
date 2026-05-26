/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1rem",
    },
    extend: {
      colors: {
        primary: "#1A365D",
        accent: "#FF6B35",
        background: "#EDF2F7",
        success: "#10B981",
        warning: "#F59E0B",
        danger: "#EF4444",
        mistake: {
          careless: "#F97316",
          knowledge_gap: "#EF4444",
          concept_confusion: "#8B5CF6",
          method_error: "#3B82F6",
          calculation_error: "#06B6D4",
          misread: "#EAB308",
        },
        subject: {
          chinese: "#E53E3E",
          math: "#3182CE",
          english: "#38A169",
          physics: "#D69E2E",
          chemistry: "#805AD5",
          biology: "#DD6B20",
          history: "#C53030",
          geography: "#319795",
          politics: "#2D3748",
        },
      },
      fontFamily: {
        sans: ["Noto Sans SC", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "1rem",
      },
    },
  },
  plugins: [],
};
