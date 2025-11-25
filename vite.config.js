import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  publicDir: 'public', // Ensure public folder is copied
  build: {
    rollupOptions: {
      input: {
        main: './index.html',
      }
    },
    // Explicitly copy service worker
    copyPublicDir: true
  },
  server: {
    headers: {
      'Service-Worker-Allowed': '/'
    }
  }
})