import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

const root = fileURLToPath(new URL('./', import.meta.url))
const pkgs = fileURLToPath(new URL('../../packages/', import.meta.url))

export default defineConfig({
  plugins: [react()],
  root,
  resolve: {
    alias: {
      '@hummbl/design-system': `${pkgs}design-system/src/index.ts`,
      '@hummbl/integrations': `${pkgs}integrations/src/index.ts`,
      '@hummbl/data/journey': `${pkgs}data/src/journey.ts`,
      '@hummbl/data': `${pkgs}data/src/index.ts`,
    },
  },
  server: {
    port: 5174,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8788',
        changeOrigin: true,
      },
    },
  },
})
