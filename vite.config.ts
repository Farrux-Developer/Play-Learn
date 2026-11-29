import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import fs from 'node:fs';
import path from 'node:path';

export default defineConfig({
  plugins: [
    preact(),
    tailwindcss(),
    {
      name: 'strip-aistudio-uploads-from-dist',
      closeBundle() {
        const uploadedAssets = path.resolve(import.meta.dirname, 'dist/assets/aistudio');
        if (fs.existsSync(uploadedAssets)) {
          fs.rmSync(uploadedAssets, { recursive: true, force: true });
        }
      },
    },
    VitePWA({
      registerType: 'autoUpdate',
      manifestFilename: 'manifest.webmanifest',
      includeAssets: [
        'favicon.ico',
        'icon.svg',
        'apple-touch-icon.png',
        'icon-192.png',
        'icon-512.png',
        'icon-maskable-512.png',
        'og-image.png',
        'robots.txt',
        'sitemap.xml',
      ],
      manifest: {
        id: '/',
        name: 'Oʻyna va oʻrgan — noldan IT ustasigacha',
        short_name: 'Oʻyna',
        description:
          'Oʻzbek tilida oflayn ishlaydigan oʻyinli IT taʼlim platformasi: 10 ta Ipak yoʻli bosqichi, Robot labirinti va haqiqiy Python mashqlari.',
        lang: 'uz',
        theme_color: '#1B3A9E',
        background_color: '#F5F8FC',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          {
            src: '/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,webmanifest,xml,txt}'],
        globIgnores: ['assets/aistudio/**'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/assets\//],
      },
      devOptions: {
        enabled: true,
        type: 'module',
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
    },
  },
  optimizeDeps: {
    include: ['preact', 'preact/hooks', '@preact/signals'],
  },
  server: {
    port: 3000,
    host: '0.0.0.0',
    strictPort: true,
  },
  preview: {
    port: 3000,
    host: '0.0.0.0',
    strictPort: true,
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/preact') || id.includes('@preact/signals')) {
            return 'vendor-preact';
          }
          if (id.includes('@codemirror/')) {
            return 'vendor-codemirror';
          }
          return undefined;
        },
      },
    },
  },
});
