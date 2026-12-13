// Build-only Vite plugin: writes robots.txt and sitemap.xml for VITE_SITE_URL (.env), so the domain lives in one place.
import type { Plugin } from 'vite'
import { loadEnv } from 'vite'

const ROUTES = ['/', '/work/lil-big-things', '/work/pixelwhisk']

export function seoFiles(): Plugin {
  let site = ''
  return {
    name: 'seo-files',
    apply: 'build',
    configResolved(config) {
      site = loadEnv(config.mode, config.envDir || process.cwd(), 'VITE_').VITE_SITE_URL ?? ''
      if (!site) throw new Error('VITE_SITE_URL is not set (see .env)')
    },
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10)
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n` })
      const urls = ROUTES.map((r) => `  <url><loc>${site}${r === '/' ? '/' : r}</loc><lastmod>${today}</lastmod></url>`).join('\n')
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n` })
    },
  }
}
