import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// In `vite dev`, /api/* would otherwise make Vite serve the serverless source
// (api/brief.mjs) as a module. Answer 404 instead, so the app falls back to its
// drafted brief. On Vercel (or `vercel dev`) the real function handles /api/*.
const noServerlessInDev = {
  name: 'no-serverless-in-dev',
  configureServer(server) {
    server.middlewares.use('/api/', (req, res) => {
      res.statusCode = 404
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ error: 'Serverless functions run on Vercel, not in vite dev' }))
    })
  },
}

export default defineConfig({
  plugins: [react(), noServerlessInDev],
})
