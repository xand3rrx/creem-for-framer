import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl';

export default defineConfig({
  plugins: [react(), basicSsl()],
  build: {
    target: 'esnext',
    rollupOptions: {
      input: {
        main: './index.html',
      },
    },
  },
  server: {
    port: 5173,
    https: true,
    cors: true,
    proxy: {
      '/api-proxy/test': {
        target: 'https://test-api.creem.io',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api-proxy\/test/, ''),
      },
      '/api-proxy/live': {
        target: 'https://api.creem.io',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api-proxy\/live/, ''),
      },
    },
  },
});
