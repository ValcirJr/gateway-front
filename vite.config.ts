import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    proxy: {
      '/gateway': {
        target: 'http://api.gateway.local.test',
        changeOrigin: true
      }
    }
  }
})
