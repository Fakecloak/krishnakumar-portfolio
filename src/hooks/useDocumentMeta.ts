import { useEffect } from 'react'
import { SITE_URL } from '@/data/site'

/** Per-route <title>, meta description, canonical and Open Graph tags. */
export function useDocumentMeta({ title, description, path, image = '/og/home.png' }: { title: string; description: string; path: string; image?: string }) {
  useEffect(() => {
    document.title = title
    const set = (sel: string, attr: string, key: string, value: string) => {
      let el = document.head.querySelector<HTMLElement>(sel)
      if (!el) {
        el = document.createElement(sel.startsWith('link') ? 'link' : 'meta')
        el.setAttribute(attr, key)
        document.head.appendChild(el)
      }
      el.setAttribute(sel.startsWith('link') ? 'href' : 'content', value)
    }
    set('meta[name="description"]', 'name', 'description', description)
    set('link[rel="canonical"]', 'rel', 'canonical', SITE_URL + path)
    set('meta[property="og:title"]', 'property', 'og:title', title)
    set('meta[property="og:description"]', 'property', 'og:description', description)
    set('meta[property="og:url"]', 'property', 'og:url', SITE_URL + path)
    set('meta[property="og:image"]', 'property', 'og:image', SITE_URL + image)
    set('meta[name="twitter:title"]', 'name', 'twitter:title', title)
    set('meta[name="twitter:description"]', 'name', 'twitter:description', description)
    set('meta[name="twitter:image"]', 'name', 'twitter:image', SITE_URL + image)
  }, [title, description, path, image])
}
