import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/wp-json': {
        target: 'https://www.rozper.com',
        changeOrigin: true,
        secure: false,
        // Ensure Authorization and other headers are forwarded as-is
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq, req) => {
            // Copy Authorization header explicitly
            const auth = req.headers['authorization']
            if (auth) proxyReq.setHeader('Authorization', auth)
          })
        },
      },
    },
  },
})
