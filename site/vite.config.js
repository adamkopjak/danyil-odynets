import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Two pages, one app: / is English, /de/ is German.
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        en: resolve(import.meta.dirname, 'index.html'),
        de: resolve(import.meta.dirname, 'de/index.html'),
      },
    },
  },
})
