// Dev-only Vite plugin used by scripts/social.html: saves the PNGs that page draws.
// Only these exact paths can be written.
import { writeFile } from 'node:fs/promises'
import type { Plugin } from 'vite'
import sharp from 'sharp'

const ALLOWED = new Set(['public/og/home.png', 'public/og/lil-big-things.png', 'public/og/pixelwhisk.png', 'public/favicon-32.png', 'public/apple-touch-icon.png'])

export function socialWriter(): Plugin {
  return {
    name: 'social-writer',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__social', (req, res) => {
        const file = new URL(req.url ?? '', 'http://x').searchParams.get('file') ?? ''
        if (req.method !== 'POST' || !ALLOWED.has(file)) {
          res.statusCode = 400
          res.end('bad request')
          return
        }
        const chunks: Buffer[] = []
        req.on('data', (c: Buffer) => chunks.push(c))
        req.on('end', async () => {
          // 256-colour palette keeps the photo share images small (crawlers fetch them on every share)
          await writeFile(file, await sharp(Buffer.concat(chunks)).png({ palette: true, quality: 92, compressionLevel: 9 }).toBuffer())
          res.end('ok')
        })
      })
    },
  }
}
