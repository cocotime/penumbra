# Penumbra

> *Light and shadow, one pen mark at a time.*

Penumbra turns a photo into a **sheet to draw by hand with a single pen**. The picture is divided into a
grid, and the number in each cell tells you which mark to draw. Follow the numbers and the picture
appears.

**[Try it in your browser](https://cocotime.github.io/penumbra/)**: no account, and your photo never leaves
your device.

![The app, with a photo of a sea otter next to its preview drawn with pen marks](docs/screenshot.png)

## The sheet

You get a two-page vector PDF: the template to draw on and the solution.

![Top of a printed template: the legend, and a dotted grid with a number in each cell](docs/template.png)

| Number | Mark |
|---|---|
| *(none)* | leave the cell blank |
| 1 | dot |
| 2 | stroke `/` |
| 3 | stroke `\` |
| 4 | cross |
| 5 | asterisk |
| 6 | solid |

If you would rather trace than follow numbers, the template can show the marks in light grey instead.

## How to use it

1. **Upload** a JPEG, PNG or WebP photo, or pick one of the examples. Portraits and objects with clear
   light and shadow and a plain background work best.
2. **Crop** it to the shape of the paper: A4, A3 or Letter, portrait or landscape.
3. **Adjust** the light, the cell size and the pen width while you watch the result.
4. **Download** the PDF and print it at **100%**, not "fit to page". The bar at the bottom must measure
   exactly 5 cm.

Not sure which cell size suits your pen? Print the test sheet offered in the *Adjust* step.

The interface and the sheets are available in English and Spanish.

## Privacy

Everything is worked out in your browser. There is no server, no account, no analytics and no cookies, and
the published page carries a Content Security Policy that blocks it from sending data anywhere. The only
thing it stores is your choice of language, in your own browser.

## How it works

1. Each cell gets the mean perceptual lightness (CIE L\*) of its pixels, stretched to the full range.
2. The share of paper that each mark covers is **measured** for your pen width and cell size, and each cell
   gets the mark closest to its tone. Optional Floyd–Steinberg dithering smooths the gradients.
3. Strokes follow the edges of the picture, found with a Sobel filter.
4. The preview and the PDF draw the same geometry, so the screen matches the paper.

There is no AI involved: it is a small, tested pipeline in plain TypeScript. Start reading at
[`src/core/pipeline.ts`](src/core/pipeline.ts).

## Development

You need Node.js 22.12 or later and [pnpm](https://pnpm.io/installation).

```sh
pnpm install
pnpm dev         # development server
pnpm test        # unit tests
pnpm lint
pnpm build       # static site in dist/
pnpm preview     # serves dist/, with the real Content Security Policy
```

| Folder | Contents |
|---|---|
| `src/core/` | The algorithm: pixels and options in, sheet out. No DOM, no React |
| `src/render/` | Draws a sheet on a canvas or in a PDF |
| `src/ui/` | The four steps of the interface (React and Tailwind) |
| `src/i18n/` | Texts in Spanish and English, including those of the PDF |
| `build/` | Writes one static page per language, with its texts and search engine data |
| `tests/` | Unit tests, with synthetic images |

The public address is set in [`site.config.ts`](site.config.ts).

## Licence

[AGPL-3.0-or-later](LICENSE). The sheets you create are yours, to use as you like.

Dependencies, fonts and example pictures are listed in [docs/licenses.md](docs/licenses.md).
