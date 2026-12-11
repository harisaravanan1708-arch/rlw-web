import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // three.js is split into its own lazy chunk via React.lazy; it is large by nature.
    chunkSizeWarningLimit: 1600,
  },
})
