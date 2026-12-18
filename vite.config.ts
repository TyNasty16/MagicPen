/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import type { Plugin } from 'vite';
import { injectSecurityMeta } from './src/lib/csp';

// Browser safety rule, production build only (the dev server injects inline scripts). See src/lib/csp.ts.
const securityMeta = (): Plugin => ({ name: 'steady-security-meta', apply: 'build', transformIndexHtml: { order: 'post', handler: injectSecurityMeta } });

export default defineConfig({
  // When this copy of the app was built, for the line at the bottom of Settings (workflow 21).
  define: { __BUILD_TIME__: JSON.stringify(new Date().toISOString()) },
  base: process.env.VITE_BASE ?? '/',
  plugins: [
    securityMeta(),
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/apple-touch-icon.png'],
      // Precache the built-in USDA food list too, so food search works offline.
      // Open Food Facts replies are never stored (workflow 05b): the only runtime rules are for our own branded pieces.
      // The barcode reader (zxing chunk) is not precached: it loads on first scan, which needs a connection anyway (05c).
      // USDA Branded pieces (workflow 44) are never precached: each is kept once fetched, so a search done once works offline.
      // Piece paths carry the release date, so they never change; the small manifest checks the network first.
      // The label reader (workflow 66: tesseract chunk and public/tesseract/ files, about 3.5 MB) is not precached either:
      // it downloads on first use and is then kept, so later label reads work offline.
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,ico,webmanifest,json,woff2}'],
        globIgnores: ['**/zxing-*.js', '**/data/branded/**', '**/tesseract/**', '**/tesseract-*.js'],
        runtimeCaching: [
          {
            urlPattern: ({ url, sameOrigin }) => sameOrigin && (url.pathname.includes('/tesseract/') || /\/assets\/tesseract-[^/]+\.js$/.test(url.pathname)),
            handler: 'CacheFirst',
            options: { cacheName: 'steady-label-reader', expiration: { maxEntries: 20, purgeOnQuotaError: true }, cacheableResponse: { statuses: [200] } },
          },
          {
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.includes('/data/branded/') && url.pathname.endsWith('/manifest.json'),
            handler: 'NetworkFirst',
            options: { cacheName: 'steady-branded-manifest', networkTimeoutSeconds: 4 },
          },
          {
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.includes('/data/branded/') && !url.pathname.endsWith('/manifest.json'),
            handler: 'CacheFirst',
            options: { cacheName: 'steady-branded', expiration: { maxEntries: 4000, purgeOnQuotaError: true }, cacheableResponse: { statuses: [200] } },
          },
        ],
      },
      manifest: {
        name: 'Steady',
        short_name: 'Steady',
        description: 'Personal GLP-1 tracker',
        theme_color: '#f7f1ea',
        background_color: '#f7f1ea',
        display: 'standalone',
        start_url: '.',
        scope: '.',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  build: {
    rollupOptions: {
      // Keep the barcode and label readers in their own lazy chunks (named so the service worker can skip them).
      output: { manualChunks: (id) => (id.includes('node_modules/@zxing/') ? 'zxing' : id.includes('node_modules/tesseract.js') ? 'tesseract' : undefined) },
    },
  },
  test: { environment: 'node' },
});
