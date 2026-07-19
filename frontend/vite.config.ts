import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      proxy: {
        '/login': 'http://localhost:3000',
        '/register': 'http://localhost:3000',
        '/forgot-password': 'http://localhost:3000',
        '/reset-password': 'http://localhost:3000',
        '/protected': 'http://localhost:3000',
        '/logout': 'http://localhost:3000',
        '/pdfs': 'http://localhost:3000',
        '/api': 'http://localhost:3000'
      }
    },
  };
});
