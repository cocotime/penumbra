# Licences

Penumbra is AGPL-3.0-or-later. Everything it uses is compatible with it.

## Included in the app

| Piece | Use | Licence |
|---|---|---|
| React, React DOM | Interface | MIT |
| react-easy-crop | Cropping | MIT |
| jsPDF | PDF creation | MIT |
| fflate, fast-png, iobuffer, pako, @babel/runtime (through jsPDF) | Compression and helpers | MIT (pako: MIT and Zlib) |
| normalize-wheel (through react-easy-crop) | Mouse wheel | BSD-3-Clause |
| Tailwind CSS | Styles | MIT |
| Atkinson Hyperlegible Next (`@fontsource-variable/…`, `@expo-google-fonts/…`) | Interface, and numbers in the PDF | OFL-1.1 (packaging: MIT) |
| Bricolage Grotesque (`@fontsource/bricolage-grotesque`) | Logo | OFL-1.1 |

jsPDF's optional dependencies (html2canvas, canvg, dompurify) are left out of the build.

The full notices are published with the app: `third-party-licenses.md`, written by the build, and
`font-licenses.txt`, kept in `public/`. Update the latter when a font changes.

## Development only

| Piece | Use | Licence |
|---|---|---|
| Vite, @vitejs/plugin-react, @tailwindcss/vite | Build | MIT |
| TypeScript | Types | Apache-2.0 |
| Vitest | Tests | MIT |
| oxlint | Lint | MIT |
| @types/* | Types | MIT |

## Example pictures (`public/samples/`)

All in the public domain, reduced from the copies on Wikimedia Commons.

| File | Work | Source |
|---|---|---|
| `otter.jpg` | *Sea Otter Surprise*, Erin Strand / U.S. Fish and Wildlife Service (cropped; also in `public/social-*.jpg`) | [Commons](https://commons.wikimedia.org/wiki/File:Sea_Otter_Surprise_(53611654245).jpg) |
| `pearl.jpg` | Johannes Vermeer, *Girl with a Pearl Earring*, c. 1665 | [Commons](https://commons.wikimedia.org/wiki/File:1665_Girl_with_a_Pearl_Earring.jpg) |
| `wave.jpg` | Katsushika Hokusai, *The Great Wave off Kanagawa*, c. 1831 | [Commons](https://commons.wikimedia.org/wiki/File:Great_Wave_off_Kanagawa2.jpg) |
