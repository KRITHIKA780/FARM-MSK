import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3005,      // Using port 3005
    strictPort: false,
    host: true       // Listen on all addresses
  }
})