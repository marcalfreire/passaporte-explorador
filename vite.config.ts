import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// No GitHub Pages o site fica em /<nome-do-repo>/; o workflow define BASE_PATH.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifestFilename: 'manifest.json',
      manifest: {
        id: './',
        name: 'Passaporte do Explorador',
        short_name: 'Passaporte',
        description: 'Viaje pelo mundo com as bandeiras: matemática, inglês, geografia, ciências e lógica.',
        lang: 'pt-BR',
        start_url: '.',
        scope: '.',
        display: 'fullscreen',
        display_override: ['fullscreen', 'standalone'],
        orientation: 'landscape',
        background_color: '#e0f2fe',
        theme_color: '#4ea8de',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // TUDO vai para o cache na instalação, inclusive as vozes (~95 MB em MP3):
        // depois da primeira abertura com internet, o jogo funciona 100% offline.
        globPatterns: ['**/*.{js,css,html,svg,png,json,mp3}'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
      },
    }),
  ],
})
