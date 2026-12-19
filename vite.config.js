import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'

// data/*.json lives at the repo root (updated daily by scripts/sync.mjs).
// Serve it in dev and copy it into dist/data on build, so the app can always
// fetch it with the RELATIVE path ./data/<file>.json on any host.
function dataDirPlugin() {
  const dataDir = path.resolve(__dirname, 'data')
  return {
    name: 'sakura-data-dir',
    configureServer(server) {
      server.middlewares.use('/data', (req, res, next) => {
        const file = path.join(dataDir, decodeURIComponent((req.url || '').split('?')[0]))
        if (file.startsWith(dataDir) && fs.existsSync(file) && fs.statSync(file).isFile()) {
          res.setHeader('Content-Type', 'application/json')
          res.setHeader('Cache-Control', 'no-cache')
          fs.createReadStream(file).pipe(res)
        } else next()
      })
    },
    closeBundle() {
      const out = path.resolve(__dirname, 'dist', 'data')
      fs.mkdirSync(out, { recursive: true })
      for (const f of fs.readdirSync(dataDir)) {
        if (f.endsWith('.json')) fs.copyFileSync(path.join(dataDir, f), path.join(out, f))
      }
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), dataDirPlugin()],
  base: './', // relative asset URLs: works on GitHub Pages sub-paths, Cloudflare Pages, Netlify, Vercel or a custom domain
})
