import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import type { IncomingMessage, ServerResponse } from 'node:http'

function attachVercelCompat(res: ServerResponse) {
  const compat = res as ServerResponse & {
    status: (code: number) => typeof compat
    json: (payload: unknown) => void
  }
  compat.status = (code: number) => {
    res.statusCode = code
    return compat
  }
  compat.json = (payload: unknown) => {
    if (!res.headersSent) res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(JSON.stringify(payload))
  }
  return compat
}

async function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = []
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  }
  if (chunks.length === 0) return {}
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as Record<string, unknown>
  } catch {
    return {}
  }
}

function kudraUnifiedServerPlugin(envVars: Record<string, string>): Plugin {
  for (const [k, v] of Object.entries(envVars)) {
    if (v && !process.env[k]) process.env[k] = v
  }

  const handleReq = async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const pathname = (req.url || '/').split('?')[0]
    if (pathname === '/' || pathname === '') {
      const qs = req.url?.includes('?') ? req.url.slice(req.url.indexOf('?')) : ''
      req.url = '/kudra-landing.html' + qs
      return next()
    }
    if (pathname.startsWith('/admin') || pathname.startsWith('/v2') || pathname === '/account' || pathname === '/constructor') {
      req.url = '/app.html'
      return next()
    }
    if (!pathname.startsWith('/api/')) return next()

    const handlers: Record<string, () => Promise<{ default: (r: unknown, s: unknown) => Promise<unknown> }>> = {
      '/api/catalog': () => import('./api/catalog.js'),
      '/api/health': () => import('./api/health.js'),
      '/api/generate-lamp-photo': () => import('./api/generate-lamp-photo.js'),
    }
    const loader = handlers[pathname]
    if (!loader) return next()

    try {
      const mod = await loader()
      const compatReq = req as IncomingMessage & { body?: Record<string, unknown> }
      if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
        compatReq.body = await readJsonBody(req)
      }
      await mod.default(compatReq, attachVercelCompat(res))
    } catch (err) {
      res.statusCode = 500
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Local API error' }))
    }
  }

  return {
    name: 'kudra-unified-server',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        void handleReq(req, res, next)
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        void handleReq(req, res, next)
      })
    },
    closeBundle() {
      // Make dist/index.html the KŪDRA & BĒRZS Latvia Mystery Forest landing page on Vercel CDN,
      // while dist/app.html serves the merged Sundun-ecom Admin & Storefront SPA (/admin/*, /v2/*).
      const src = path.resolve(process.cwd(), 'public/kudra-landing.html')
      const dst = path.resolve(process.cwd(), 'dist/index.html')
      if (fs.existsSync(src) && fs.existsSync(path.dirname(dst))) {
        fs.copyFileSync(src, dst)
      }
    },
  }
}

export default defineConfig(({ mode }) => {
  const envVars = loadEnv(mode, process.cwd(), '')
  return {
    base: '/',
    build: {
      rollupOptions: {
        input: path.resolve(process.cwd(), 'app.html'),
      },
    },
    plugins: [kudraUnifiedServerPlugin(envVars), react(), tailwindcss()],
  }
})
