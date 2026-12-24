import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1]
export default defineConfig({
  base: process.env.BASE_PATH || (repo && !repo.endsWith('.github.io') ? '/' + repo + '/' : './'),
  plugins: [
    react(),
    tailwind(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['life.svg'],
      manifest: {
        name: 'Life OS 2.0',
        short_name: 'Life OS',
        lang: 'vi',
        theme_color: '#fbf7ef',
        background_color: '#fbf7ef',
        display: 'standalone',
        start_url: './',
        icons: [192, 512].map((s) => ({
          src: 'life-' + s + '.png',
          sizes: s + 'x' + s,
          type: 'image/png',
        })),
      },
      workbox: { globPatterns: ['**/*.{html,js,css,woff2,png,svg}'], cleanupOutdatedCaches: true },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          charts: ['recharts'],
          animations: ['motion/react'],
          validation: ['zod'],
          database: ['dexie', 'dexie-react-hooks'],
          react: ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['tests/*.test.ts*'],
    setupFiles: ['fake-indexeddb/auto'],
  },
})
