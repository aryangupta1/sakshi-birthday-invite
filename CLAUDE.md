# CLAUDE.md

A private, passcode-gated invitation site for Sakshi's 27th birthday: New Year's Eve on 31 Dec 2026 plus her birthday on 1 Jan 2027, on Sydney's Northern Beaches. It is plain static HTML, CSS and vanilla ES modules, deployed to Vercel from `public/`. The design is inspired by the Framer template "Velvet Vow" (velvet valance, tap-to-open envelope, tassel curtain menu) but is an original reimplementation. It uses no Framer code or assets.

## Golden rules

1. **Content goes in `public/js/data.js`.** Guests, passcode hashes, itinerary, places, card copy, countdowns and photo config all live there. `app.js` only renders. A few UI strings are still hard-coded in `app.js`; see [docs/CONTENT.md](docs/CONTENT.md#strings-that-live-in-appjs).
2. **No build step, no frameworks, no npm dependencies.** Edit the files, then reload. `npm run dev` is a zero-dependency Node script. The one allowed form of third-party code is a **vendored ES module in `public/vendor/`**, with the version in the filename and its licence file kept beside it. Currently that's only anime.js v4.5.0 (`anime-4.5.0.esm.min.js` plus `anime-LICENSE.md`). To upgrade it, see [docs/MOTION.md](docs/MOTION.md#vendored-animejs).
3. **Keep both hash functions identical:** `hashPasscode()` in `public/js/app.js` and in `scripts/hash-passcode.mjs`. If they drift, every passcode breaks.
4. **Never deploy `notes.md` or `prompt.md`.** They are the owner's private notes. Never move them into `public/` and never remove them from `.vercelignore`. Ignore `notes.md` entirely.
5. **Test at 375px, 768px and 1280px**, plus a landscape phone. Use the checklist in [docs/CONVENTIONS.md](docs/CONVENTIONS.md#manual-test-checklist).
6. **Respect reduced motion.** anime.js never loads under `prefers-reduced-motion` (no `html.has-motion`). Every CSS animation must be covered by CSS section 11, and JS timing by the `reducedMotion()` checks in `app.js`.
7. **Motion is decoration.** Every anime.js animation lives in `public/js/motion.js` and needs a working CSS-only fallback (section 12 switches the fallbacks off under `.has-motion`). Never make content depend on an animation finishing. Never let anime.js and a CSS rule both own `transform` on the same element; use margins or the individual `translate` property in CSS. See [docs/MOTION.md](docs/MOTION.md#rules).
8. The passcode gate is **obfuscation, not security**. Don't describe it as secure. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#security-model).

## Map

| Path | What |
|---|---|
| `public/index.html` | DOM skeleton (gate, envelope, curtain, sheet dialog, particle layers); inline `<head>` script that sets `html.has-motion` |
| `public/css/styles.css` | 12 numbered sections, from 1 Tokens to 12 Motion layer (see its header comment) |
| `public/js/data.js` | All content |
| `public/js/app.js` | Routing, gate, envelope, curtain, sheets, countdown, CSS-fallback confetti; lazily imports `motion.js` |
| `public/js/motion.js` | anime.js motion layer: entrances, particles, fireworks |
| `public/vendor/` | Vendored anime.js v4.5.0 (`anime-4.5.0.esm.min.js`, MIT) and `anime-LICENSE.md` |
| `public/img/photos/` | Background photos `01.jpg` … `12.jpg` (none added yet) |
| `scripts/hash-passcode.mjs` | `npm run hash -- "Passcode"` prints a hash for `data.js` |
| `scripts/optimize-photos.swift` | Converts originals in `pics/` → `public/img/photos/NN.jpg` (resized, GPS/EXIF stripped); see docs/CONTENT.md |
| `pics/` | Owner's original photos: private, never deployed or committed |
| `scripts/dev-server.mjs` | Local server that mimics the Vercel SPA rewrite |
| `vercel.json`, `.vercelignore` | Deploy config |

## Docs

- [README.md](README.md): quick start, guest URLs and passcodes, deploy
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): screen flow, module loading, routing, state, z-index, envelope geometry, security model
- [docs/CONVENTIONS.md](docs/CONVENTIONS.md): code style, accessibility, manual test checklist
- [docs/CONTENT.md](docs/CONTENT.md): editing itinerary, guests, passcodes, photos; adding a guest or audience
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md): Vercel, `.vercelignore`, verification, domain
- [docs/DESIGN.md](docs/DESIGN.md): palette and gradients, type, motifs, CSS motion timings, breakpoints
- [docs/MOTION.md](docs/MOTION.md): the anime.js layer: vendoring and upgrades, loading and fallback, rules, what animates and when, particle layers
