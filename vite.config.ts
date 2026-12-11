import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { copyFileSync } from 'fs';
import { nodePolyfills } from 'vite-plugin-node-polyfills';

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => {
  // Load env vars based on `mode` in the current working directory.
  // Set the third parameter to '' to load all env regardless of the `VITE_` prefix.
  const env = loadEnv(mode, process.cwd(), '');
  
  return {
    plugins: [
      react(),
      nodePolyfills(),
      {
        name: 'copy-redirect-files',
        closeBundle() {
          // Ensure _redirects is copied to the build output
          copyFileSync(
            resolve(__dirname, 'public/_redirects'),
            resolve(__dirname, 'dist/_redirects')
          );
          console.log('✅ _redirects file copied to dist folder');
        },
      },
    ],
    optimizeDeps: {
      //    exclude: ['lucide-react'],
    },
    // Define global constants for different environments
    define: {
      'process.env.NODE_ENV': JSON.stringify(mode === 'production' ? 'production' : 'development'),
      'process.env.VITE_ENVIRONMENT': JSON.stringify(mode),
    },
    // Load environment file based on mode
    envDir: './',
    envPrefix: ['VITE_'],
  };
});
