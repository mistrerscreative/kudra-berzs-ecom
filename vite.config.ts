import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function kudraRootLandingPlugin(): Plugin {
  return {
    name: 'kudra-root-landing',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url === '/' || req.url?.startsWith('/?')) {
          req.url = '/kudra-landing.html' + (req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '')
        }
        next()
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url === '/' || req.url?.startsWith('/?')) {
          req.url = '/kudra-landing.html' + (req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '')
        }
        next()
      })
    },
  }
}

export default defineConfig({
  base: '/',
  plugins: [kudraRootLandingPlugin(), react(), tailwindcss()],
})
