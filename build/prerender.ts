import react from '@vitejs/plugin-react'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createServer, type Plugin, type ResolvedConfig } from 'vite'
import { SITE_URL, SOURCE_URL } from '../site.config.ts'
import type { StaticPage } from '../src/static-page.ts'


const escapeHtml = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

const absolute = (path: string) => new URL(path, SITE_URL).href

/** Tells search engines that the pages are translations of each other. */
const alternates = (pages: readonly StaticPage[]) => [
  ...pages.map((page) => ({ hreflang: page.language, href: absolute(page.path) })),
  { hreflang: 'x-default', href: absolute('') },
]

function headOf(page: StaticPage, pages: readonly StaticPage[]): string {
  const { title, description, imageAlt } = page.seo
  const url = absolute(page.path)
  const meta = (key: 'name' | 'property', name: string, content: string) =>
    `<meta ${key}="${name}" content="${escapeHtml(content)}" />`
  const app = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Penumbra',
    url,
    description,
    inLanguage: page.language,
    image: absolute(`social-${page.language}.jpg`),
    applicationCategory: 'DesignApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' },
    license: `${SOURCE_URL}/blob/main/LICENSE`,
  }
  return [
    `<title>${escapeHtml(title)}</title>`,
    meta('name', 'description', description),
    `<link rel="canonical" href="${url}" />`,
    ...alternates(pages).map(({ hreflang, href }) => `<link rel="alternate" hreflang="${hreflang}" href="${href}" />`),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', 'Penumbra'),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    meta('property', 'og:url', url),
    meta('property', 'og:locale', page.language === 'es' ? 'es_ES' : 'en_GB'),
    meta('property', 'og:image', absolute(`social-${page.language}.jpg`)),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', imageAlt),
    meta('name', 'twitter:card', 'summary_large_image'),
    `<script type="application/ld+json">${JSON.stringify(app).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ')
}

function sitemapOf(pages: readonly StaticPage[]): string {
  const links = alternates(pages)
    .map(({ hreflang, href }) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}"/>`)
    .join('\n')
  const urls = pages.map((page) => `  <url>\n    <loc>${absolute(page.path)}</loc>\n${links}\n  </url>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`
}

/** Fails the build instead of silently publishing a page without its texts. */
function replaceOnce(html: string, search: string, replacement: string): string {
  if (html.split(search).length !== 2) throw new Error(`index.html must contain exactly one ${search}`)
  return html.replace(search, () => replacement)
}

/**
 * After the build, writes one HTML file per language with its texts already inside, so that search engines,
 * link previews and slow connections do not depend on JavaScript. The app then takes over that HTML.
 */
export function prerender(): Plugin {
  let config: ResolvedConfig
  return {
    name: 'penumbra:prerender',
    apply: 'build',
    configResolved(resolved) {
      config = resolved
    },
    async closeBundle(error) {
      if (error) return
      const server = await createServer({
        configFile: false,
        root: config.root,
        base: config.base,
        plugins: [react()],
        server: { middlewareMode: true, hmr: false, ws: false },
        optimizeDeps: { noDiscovery: true },
        appType: 'custom',
        logLevel: 'error',
      })
      try {
        const { renderPages } = (await server.ssrLoadModule('/src/prerender.tsx')) as { renderPages: () => StaticPage[] }
        const pages = renderPages()
        const outDir = join(config.root, config.build.outDir)
        const template = await readFile(join(outDir, 'index.html'), 'utf8')
        for (const page of pages) {
          let html = replaceOnce(template, '<html lang="en"', `<html lang="${page.language}"`)
          html = replaceOnce(html, '<title>Penumbra</title>', headOf(page, pages))
          html = replaceOnce(html, '<div id="root"></div>', `<div id="root">${page.html}</div>`)
          await mkdir(join(outDir, page.path), { recursive: true })
          await writeFile(join(outDir, page.path, 'index.html'), html)
        }
        await writeFile(join(outDir, 'sitemap.xml'), sitemapOf(pages))
      } finally {
        await server.close()
      }
    },
  }
}
