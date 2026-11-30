import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const BACKEND_URL = 'http://localhost:3000';

/*
 * Library besar dipisah ke chunk sendiri: jarang berubah sehingga tetap tersimpan di cache browser
 * saat kode aplikasi diperbarui, dan diunduh paralel dengan kode halaman.
 */
const VENDOR_CHUNKS = {
  'vendor-react': ['react', 'react-dom', 'react-router'],
  'vendor-motion': ['motion'],
  'vendor-gsap': ['gsap', '@gsap/react'],
};

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: VENDOR_CHUNKS,
      },
    },
  },
  server: {
    proxy: {
      '/api': BACKEND_URL,
    },
  },
});
