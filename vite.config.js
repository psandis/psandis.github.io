import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { readdirSync } from 'node:fs'

export default defineConfig({
  plugins: [react()],
  // The screenshots that exist, so the page never has to guess and fail
  define: {
    __PICTURES__: JSON.stringify(readdirSync(path.resolve(__dirname, 'public/projects'))),
    __SLIDES__: JSON.stringify(readdirSync(path.resolve(__dirname, 'public/slides'))),
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5222,
    strictPort: true,
  },
})
