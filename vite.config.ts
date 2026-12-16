import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import { prerender } from './build/prerender.ts'
import { SITE_URL } from './site.config.ts'

const CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  // blob: is the user's own photo, which never leaves the page.
  "img-src 'self' blob:",
  // No connect-src: with default-src 'none' the page cannot send anything anywhere.
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')

/** Only in the build: the dev server needs inline scripts and a WebSocket. */
const contentSecurityPolicy: Plugin = {
  name: 'penumbra:csp',
  apply: 'build',
  transformIndexHtml: () => [
    { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' },
  ],
}

const empty = fileURLToPath(new URL('./src/render/unused-jspdf-extra.ts', import.meta.url))

export default defineConfig({
  // Absolute, because the pages of each language sit at different depths.
  base: new URL(SITE_URL).pathname,
  plugins: [react(), tailwindcss(), contentSecurityPolicy, prerender()],
  resolve: {
    // jsPDF only needs these for HTML and SVG input, which Penumbra never uses.
    alias: { html2canvas: empty, canvg: empty, dompurify: empty },
  },
  build: {
    // The licences of the bundled code ask for their notices to be distributed with it.
    license: { fileName: 'third-party-licenses.md' },
    // No data: URIs, so the CSP does not have to allow them.
    assetsInlineLimit: 0,
    // The PDF chunk (jsPDF plus two embedded fonts) is large but only loads when a file is created.
    chunkSizeWarningLimit: 600,
  },
  test: { include: ['tests/**/*.test.ts'] },
})
