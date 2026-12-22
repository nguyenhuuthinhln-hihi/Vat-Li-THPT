import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/Vat-Li-THPT/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.png'],
      manifest: {
        name: 'Vật lí THPT — Bách khoa, Online Judge & Phòng TN ảo',
        short_name: 'Vật lí THPT',
        description:
          'Nền tảng Vật lí THPT toàn diện: Bách khoa 12 chuyên ngành, Online Judge, Phòng thí nghiệm 60fps, AI Vision và luyện thi Offline-First.',
        theme_color: '#4f46e5',
        background_color: '#0f172a',
        display: 'standalone',
        scope: '/Vat-Li-THPT/',
        start_url: '/Vat-Li-THPT/',
        icons: [
          {
            src: '/Vat-Li-THPT/icon.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/Vat-Li-THPT/icon.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2,ttf}'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
            },
          },
        ],
      },
    }),
  ],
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
