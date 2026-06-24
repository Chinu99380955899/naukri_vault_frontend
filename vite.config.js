import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Honor a harness/CI-assigned port when present, else fall back to Vite's default.
    port: Number(process.env.PORT) || 5173,
  },
})
