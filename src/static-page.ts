/** One published page, as handed from the app to the build (build/prerender.ts). */
export interface StaticPage {
  language: string
  /** Relative to the root of the site: empty, or ending in a slash. */
  path: string
  seo: { title: string; description: string; imageAlt: string }
  html: string
}
