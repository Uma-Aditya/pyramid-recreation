import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { existsSync, readFileSync } from 'node:fs'
import { wordmark } from './scripts/wordmark.mjs'

export default defineConfig({
  server: { port: 4188 },
  build: { cssCodeSplit: false },
  plugins: [react(), wordmark, {
    name: 'static-preview',
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = req.url.split('?')[0].replace(/\/$/, '')
        if (/^\/[a-z]+$/.test(path) && existsSync('dist' + path + '/index.html')) {
          req.url = path + '/index.html'
        } else if (path && !path.includes('.')) {
          res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
          return res.end(readFileSync('dist/404.html'))
        }
        next()
      })
    }
  }],
})
