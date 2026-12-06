# Copyfie landing page

A self-contained, dependency-free static landing page for Copyfie. It takes the structure
and feel of `https://meetribbon.app` (floating pill nav, editorial serif hero, live demo,
feature cards, pricing card, FAQ, dark download section, detailed footer) and pushes it
further with an interactive hero, a rich posterized sky, animated birds, a real liquid-glass
button, a real brand logo marquee and a comparison table.

## Contents

- `index.html`: markup, SEO metadata, Open Graph tags and JSON-LD (software + FAQ)
- `styles.css`: all styling, responsive rules and reduced-motion support
- `script.js`: live palette demos, pointer-driven glass highlight, device/price switcher,
  FAQ, nav and scroll reveal
- `assets/`: app icon and favicon, wordmark, self-hosted fonts, posterized hero photo,
  palette/settings screenshots

No build step, no npm packages, no runtime dependencies. Open `index.html` directly or serve
the folder as static files.

## Publish

Upload the **contents of this `site/` folder** as the site root. Examples:

- **Cloudflare Pages:** `wrangler pages deploy site --project-name copyfie`
- **Netlify / Vercel:** set the publish directory to `site`
- **GitHub Pages:** publish `site/` from a branch or as a custom workflow
- Any static host (nginx, S3, etc.): copy the files to the document root

Before going live, replace the placeholder URLs and email in `index.html` and `script.js`:

- `https://copyfie.app/`: canonical and social URLs (fine once the domain is yours)
- `support@copyfie.app`: support address used in the footer and the notify form
- The three download buttons currently point to `#download`; change them to the real
  installer URLs once M2-21 ships.

## Typography

- **Instrument Sans Variable** (400 to 700) for all UI text, self-hosted as two Latin subsets.
- **Instrument Serif** (regular and italic) for display headlines. The reference uses the
  generic `serif` family; this is a deliberate upgrade in the same editorial spirit.
- **Caveat 700** for the single handwritten annotation under the demo.

All three are SIL Open Font License 1.1. See `../third_party/licenses/` and the root
`THIRD_PARTY.md` for attribution.

## Liquid glass

The hero CTA uses the same filter chain as the reference: `feTurbulence` (fractalNoise) to
`feGaussianBlur` to `feDisplacementMap` to `feGaussianBlur` to `feComposite`, applied as a
`backdrop-filter: url(#copyfie-liquid-glass)` on a sibling lens layer behind a specular rim.
A frosted `blur() saturate()` layer underneath keeps the effect intact in Safari and Firefox,
where SVG filters inside `backdrop-filter` are ignored. A pointer-driven highlight adds a
moving specular sheen, and `prefers-reduced-transparency` falls back to solid blue.

## Hero artwork

`assets/hero-sunflowers.webp` is a local composite of three Unsplash photos used under the
Unsplash License:

- base field and sky: `photo-1595332497907-f1c391287c28`
- close-up sunflower right: `photo-1610358025593-b58c5323fea7`
- close-up sunflower left: `photo-1594616647927-2382fe456b07`

The close-ups were cut out with GrabCut, sky and cloud remnants removed by hue mask, then
composited and gently color graded with a fine film grain. There is no posterize or heavy
dither, so the sky stays smooth and photographic instead of torn. The birds are original
inline SVG paths animated in CSS.

## Brand assets

- `assets/copyfie-logo.webp` is cropped from the supplied transparent
  `logo/main-logo-1-Photoroom.png` and shown inside a dark, purple-tinted pill island in the
  floating nav and the footer. The island gradient and ring are tuned to the wordmark glow.
- `assets/app-icon.png` is the favicon, the apple touch icon and the source for the app icon.
- The app logos in the marquee come from Simple Icons (CC0 1.0), fetched from the jsDelivr
  package and inlined as SVG so each one can take its brand color.
- The Windows and Apple symbols in the platform row and download buttons are inline SVG
  from SVG Repo (`windows-501427`, `apple-506383`). Linux uses the supplied
  `logo/linux-svgrepo-com.svg` inlined as a multicolor mark. The macOS pointing hand in the
  interactive preview is SVG Repo `hand-95362` styled with a white fill and dark outline.

## Notes

- The "Notify me" form opens the visitor's email client with a prefilled message. Wire it
  to a real list or backend when one exists; it does not store addresses anywhere today.
- The "Buy" button is a placeholder until Paddle checkout is configured (M2-16).
- Both palette demos are UI simulations with sample clipboard items; neither accesses a
  real clipboard. The hero preview moves a macOS hand cursor onto a row, clicks it, flies a
  ghost of the row text to the clipboard icon, flashes that icon and shows "Copied to
  clipboard". It pauses permanently on focus or pointerdown, respects reduced motion,
  cycles only the top five rows so the cursor never touches the footer, and never changes
  the page height.
- Copy on this page contains no em dashes, no kicker labels and no promotional badges.
