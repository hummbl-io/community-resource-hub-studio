import hummblPreset from '@hummbl/design-system/tailwind-preset'

/** @type {import('tailwindcss').Config} */
export default {
  ...hummblPreset,
  content: ['./index.html', './src/**/*.{ts,tsx}'],
}
