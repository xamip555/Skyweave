import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Optimize chunk size by splitting large dependencies
    rollupOptions: {
      output: {
        manualChunks: {
          // Split React and related libraries
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          // Split Mapbox (large mapping library)
          'mapbox-vendor': ['mapbox-gl'],
          // Split TensorFlow (large AI library)  
          'tensorflow-vendor': ['@tensorflow/tfjs'],
          // Split other large utilities
          'utils-vendor': ['axios', 'socket.io-client'],
          // Split Lucide icons
          'icons-vendor': ['lucide-react']
        }
      }
    },
    // Increase chunk size warning limit for mapping apps
    chunkSizeWarningLimit: 1000,
    // Enable source maps for production debugging
    sourcemap: false,
    // Optimize for production (using default esbuild minifier)
    minify: 'esbuild'
  },
  // Optimize dev server
  server: {
    port: 5174,
    open: true
  },
  // Environment variable prefix
  envPrefix: 'VITE_'
});