import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      define: {
        // V2 Environment Variables
        'process.env.VITE_ES_HOST': JSON.stringify(env.VITE_ES_HOST),
        'process.env.VITE_ES_INDEX': JSON.stringify(env.VITE_ES_INDEX),
        'process.env.VITE_API_GATEWAY': JSON.stringify(env.VITE_API_GATEWAY),
        'process.env.VITE_DEFAULT_MODEL': JSON.stringify(env.VITE_DEFAULT_MODEL),
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
          '@src': path.resolve(__dirname, 'src'),
          '@components': path.resolve(__dirname, 'src/components'),
          '@services': path.resolve(__dirname, 'src/services'),
          '@types': path.resolve(__dirname, 'src/types'),
          '@config': path.resolve(__dirname, 'src/config'),
        }
      },
      build: {
        outDir: 'dist',
        sourcemap: false,
      }
    };
});
