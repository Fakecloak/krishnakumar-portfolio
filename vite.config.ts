import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { socialWriter } from './scripts/social-writer'
import { seoFiles } from './scripts/seo-files'

export default defineConfig({
  plugins: [react(), socialWriter(), seoFiles()],
  server: { port: 3000, strictPort: true },
  preview: { port: 3000 },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('/gsap/')) return 'gsap'
          if (/\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return 'react'
        },
      },
    },
  },
})
