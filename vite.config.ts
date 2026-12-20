import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const proxy = {
  '^/api/cbu/rates$': {
    target: 'https://cbu.uz',
    changeOrigin: true,
    rewrite: () => '/uz/arkhiv-kursov-valyut/json/',
    proxyTimeout: 8000,
    timeout: 10000,
  },
}

export default defineConfig({
  plugins: [react()],
  server: { port: 3000, proxy },
  preview: { port: 3000, proxy },
})
