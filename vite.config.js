import legacy from '@vitejs/plugin-legacy';
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react(), legacy({ targets: ['defaults', 'not IE 11', 'Android >= 6', 'Chrome >= 60'] })],
  server: {
    host: true,
    port: 5173,
    allowedHosts: true,
  },
})

