import { heroui } from "@heroui/react";

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'inter': ['Inter', 'sans-serif'],
      },
      colors: {
        'fomo': {
          50: '#fef7ee',
          100: '#feecd7',
          200: '#fbd5ae',
          300: '#f7b87a',
          400: '#f29144',
          500: '#ef7420',
          600: '#e05b16',
          700: '#ba4515',
          800: '#953819',
          900: '#783017',
          950: '#41170a',
        },
        'neon': {
          'blue': '#00f0ff',
          'purple': '#a855f7',
          'pink': '#ec4899',
          'green': '#10b981',
        }
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'gradient-fomo': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'gradient-game': 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        'gradient-cyber': 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'bounce-slow': 'bounce 2s infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'float': 'float 3s ease-in-out infinite',
        'countdown': 'countdown 1s ease-in-out',
      },
      keyframes: {
        glow: {
          'from': {
            'box-shadow': '0 0 20px rgba(59, 130, 246, 0.5)',
          },
          'to': {
            'box-shadow': '0 0 30px rgba(59, 130, 246, 0.8), 0 0 40px rgba(59, 130, 246, 0.3)',
          },
        },
        float: {
          '0%, 100%': {
            transform: 'translateY(0px)',
          },
          '50%': {
            transform: 'translateY(-10px)',
          },
        },
        countdown: {
          '0%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.1)', opacity: '0.8' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  darkMode: "class",
  plugins: [
    heroui({
      themes: {
        dark: {
          colors: {
            background: "#0D1117",
            foreground: "#FFFFFF",
            primary: {
              50: "#3B096C",
              100: "#520F83",
              200: "#7318A2",
              300: "#9823C2",
              400: "#c031e2",
              500: "#DD62ED",
              600: "#F182F6",
              700: "#FCADF9",
              800: "#FDD5F9",
              900: "#FEECFE",
              DEFAULT: "#DD62ED",
              foreground: "#ffffff",
            },
            focus: "#F182F6",
          },
          layout: {
            disabledOpacity: "0.3",
            radius: {
              small: "4px",
              medium: "6px",
              large: "8px",
            },
            borderWidth: {
              small: "1px",
              medium: "2px",
              large: "3px",
            },
          },
        },
        light: {
          colors: {
            background: "#FFFFFF",
            foreground: "#11181C",
            primary: {
              50: "#FEECFE",
              100: "#FDD5F9",
              200: "#FCADF9",
              300: "#F182F6",
              400: "#DD62ED",
              500: "#c031e2",
              600: "#9823C2",
              700: "#7318A2",
              800: "#520F83",
              900: "#3B096C",
              DEFAULT: "#c031e2",
              foreground: "#ffffff",
            },
            focus: "#F182F6",
          },
        },
      },
    }),
  ],
};
