/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // AthleteAI design tokens — a "night-match" palette: deep
        // pitch-black/green base with a high-visibility lime accent
        // (pitch-marking lime) and a turf-green secondary.
        base: {
          DEFAULT: "#0B0F0E",
          surface: "#131A18",
          raised: "#1B2421",
          border: "#28332F",
        },
        accent: {
          lime: "#C8FF4D",
          turf: "#3DDC97",
          warn: "#FF6B4A",
        },
        ink: {
          DEFAULT: "#F2F5F1",
          muted: "#8B9893",
          faint: "#5C6864",
        },
      },
      fontFamily: {
        display: ["'Bebas Neue'", "Oswald", "sans-serif"],
        body: ["Inter", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(200,255,77,0.15), 0 8px 24px -8px rgba(200,255,77,0.25)",
      },
    },
  },
  plugins: [],
};
