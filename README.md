# The House Editor

Official website for **The House Editor** — modern luxury residential construction and interior design studio in Bagalkot, Karnataka (Est. 2019).

- **Live Site:** https://shrikanthdevaru-lang.github.io/the-house-editor/
- **Contact:** +91 89513 89729
- **Location:** Near Bapuji Bank, Sector 26, Navanagara, Bagalkot, Karnataka

## Production Upgrades Included
- **UX & Rendering:** Fixed ScrollTrigger `opacity: 0` visibility bug, removed blocking splash delay, fixed hero spacing/CTA wrapping, and consolidated floating WhatsApp CTAs.
- **Security:** Added `rel="noopener noreferrer"` to all external links and `window.open()` calls, SRI SHA-512 hashes on CDN scripts, Content Security Policy (`CSP`), input validation, and safe DOM manipulation (`replaceChildren` / `textContent`).
- **Performance:** Converted assets to WebP with explicit `width`/`height` and `loading="lazy"`, and lazy-loaded Three.js exclusively on desktop devices with automatic off-screen pause.
- **SEO & Accessibility:** Added `<main>` landmark, skip-to-content link, lightbox keyboard focus trap, `favicon.svg`, Open Graph / Twitter Card metadata, `LocalBusiness` JSON-LD schema, `robots.txt`, `sitemap.xml`, and custom `404.html`.

## Deployment
Push changes to `main`; GitHub Pages serves the site automatically, and `.github/workflows/lighthouse-ci.yml` audits Performance, Accessibility, Best Practices, and SEO on every push.

> **Asset Note:** Replace `assets/project2.jpg` and `assets/project2.webp` with a distinct interior photo—currently `project1` and `project2` are identical copies.
