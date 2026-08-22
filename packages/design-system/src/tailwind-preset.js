// Tailwind preset — shared across every app in the monorepo.
// Extends the default palette with the HUMMBL field-report tokens.
// Import in each app's tailwind.config.js: `import hummblPreset from '@hummbl/design-system/tailwind-preset'`

/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: '#F5F1EA',
          dim: '#EDE7DB',
        },
        ink: {
          DEFAULT: '#1C1917',
          body: '#44403C',
          muted: '#78716C',
          faint: '#A8A29E',
        },
        rule: {
          DEFAULT: '#D6D0C4',
          soft: '#E7E2D6',
        },
        burden: {
          DEFAULT: '#991B1B',
          dim: '#7F1D1D',
        },
        invert: {
          DEFAULT: '#4D7C0F',
          dim: '#3F6212',
        },
        gold: '#FCD34D',
        actor: {
          resident: '#991B1B',
          chw: '#1E40AF',
          provider: '#6B21A8',
          cbo: '#92400E',
          system: '#4D7C0F',
        },
        // Legacy archi palette kept for backward compat during migration
        archi: {
          50: '#e8f4f8',
          100: '#c5e3ed',
          500: '#0b5394',
          600: '#094479',
          700: '#073561',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        body: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"SF Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
