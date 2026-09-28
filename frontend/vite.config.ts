import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'node:url';
import {defineConfig} from 'vitest/config';

const configDirectory = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(() => {
  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(configDirectory, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      proxy: {
        '/login': 'http://localhost:3000',
        '/register': 'http://localhost:3000',
        '/refresh': 'http://localhost:3000',
        '/me': 'http://localhost:3000',
        '/request-verification': 'http://localhost:3000',
        '/verify-email': 'http://localhost:3000',
        '/forgot-password': 'http://localhost:3000',
        '/reset-password': 'http://localhost:3000',
        '/protected': 'http://localhost:3000',
        '/logout': 'http://localhost:3000',
        '/pdfs': 'http://localhost:3000',
        '/api': 'http://localhost:3000',
        '/ws': {
          target: 'http://localhost:3000',
          ws: true
        }
      }
    },
    test: {
      environment: 'jsdom',
    },
  };
});
