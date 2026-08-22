import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
var root = fileURLToPath(new URL('./', import.meta.url));
var pkgs = fileURLToPath(new URL('../../packages/', import.meta.url));
export default defineConfig({
    plugins: [react()],
    root: root,
    resolve: {
        alias: {
            '@hummbl/design-system': "".concat(pkgs, "design-system/src/index.ts"),
            '@hummbl/integrations': "".concat(pkgs, "integrations/src/index.ts"),
            '@hummbl/data/journey': "".concat(pkgs, "data/src/journey.ts"),
            '@hummbl/data': "".concat(pkgs, "data/src/index.ts"),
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
});
