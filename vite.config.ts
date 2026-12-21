import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: '/Vat-Li-THPT/',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('scheduler')) return 'react-vendor';
            if (id.includes('katex')) return 'katex-vendor';
            if (id.includes('lucide-react')) return 'lucide-vendor';
            if (id.includes('firebase')) return 'firebase-vendor';
            if (id.includes('pdfjs-dist')) return 'pdfjs-vendor';
            return 'vendor';
          }
          if (id.includes('/src/data/encyclopedia/')) return 'encyclopedia-data';
          if (id.includes('/src/components/lab/') || id.includes('VirtualLabView')) return 'virtual-lab';
          return undefined;
        },
      },
    },
  },
});
