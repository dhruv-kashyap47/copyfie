# Copyfie landing page

A self-contained, dependency-free static landing page for Copyfie. It is modeled on the
structure and feel of `https://meetribbon.app` (floating pill nav, editorial serif hero,
live demo, feature cards, pricing card, FAQ, dark download section, detailed footer) with
Copyfie's own content, brand assets and real app screenshots.

## Contents

- `index.html` — markup, SEO metadata, Open Graph tags and JSON-LD (software + FAQ)
- `styles.css` — all styling, responsive rules and reduced-motion support
- `script.js` — live palette demo, device/price switcher, FAQ, nav, scroll reveal
- `assets/` — app icon, Inter font, palette/settings screenshots

No build step, no npm packages, no runtime dependencies. It works by opening
`index.html` directly or by serving the folder as static files.

## Publish

Upload the **contents of this `site/` folder** as the site root. Examples:

- **Cloudflare Pages:** `wrangler pages deploy site --project-name copyfie`
- **Netlify / Vercel:** set the publish directory to `site`
- **GitHub Pages:** publish `site/` from a branch or as a custom workflow
- Any static host (nginx, S3, etc.): copy the files to the document root

Before going live, replace the placeholder URLs and email in `index.html` and `script.js`:

- `https://copyfie.app/` — canonical and social URLs (fine once the domain is yours)
- `support@copyfie.app` — support address used in the footer and the notify form
- The three download buttons currently point to `#download`; change them to the real
  installer URLs once M2-21 ships.

## Notes

- The "Notify me" form opens the visitor's email client with a prefilled message. Wire it
  to a real list/backend when one exists; it does not store addresses anywhere today.
- The "Buy" button is a placeholder until Paddle checkout is configured (M2-16).
- The live demo is a UI simulation with sample clipboard items; it does not access a
  real clipboard.
