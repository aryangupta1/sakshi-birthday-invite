# Architecture

One HTML page (`public/index.html`), one stylesheet and three ES modules: `app.js` imports `data.js` statically and `motion.js` dynamically, and `motion.js` imports the vendored anime.js bundle (`/vendor/anime-4.5.0.esm.min.js`). There's no build and no framework. The only third-party code is that self-hosted anime.js file; the only external request is Google Fonts.

## Module loading

1. An inline `<head>` script adds `html.has-motion` unless `prefers-reduced-motion: reduce` matches. A `modulepreload` link starts fetching anime.js.
2. `<script type="module" src="/js/app.js">` runs `init()`: `buildPhotoWall()`, then `motion = await loadMotion()`, then `motion?.ambient()`, then the gate or the invite.
3. `loadMotion()` returns `null` without `has-motion`. Otherwise it imports `./motion.js`; on failure it logs a warning, removes `has-motion` and returns `null`, so the site falls back to the CSS animations.

The module-level `motion` variable in `app.js` is either the `motion.js` module or `null`. Details are in [MOTION.md](MOTION.md).

## Screen flow

```
URL /:slug ─▶ 1 Gate ─▶ 2 Envelope ─▶ (tap) card slides out ─▶ 3 Curtain (tassel / "See the full plan") ─▶ 4 Sheet
              #gate      #invite                                 #curtain                                  <dialog id="sheet">
```

| # | Screen | Element | Entered by | Left by |
|---|---|---|---|---|
| 1 | Passcode gate | `section#gate` > `form#gate-form` | Default on load unless this slug is already unlocked | Valid passcode → `showInvite(slug)` |
| 2 | Envelope | `section#invite` (`.screen--invite`) | `showInvite()` unhides it and the tassel | `button#envelope-open` → `toggleEnvelope()`. `openEnvelope()` adds `.is-open` and removes `.is-sealed`. Once open the button shrinks to the seal, and clicking the seal runs `closeEnvelope()`: it removes `.is-open`, makes the card `inert`, returns focus, and re-adds `.is-sealed` after 1800 ms. |
| 3 | Curtain menu | `div#curtain` (`role="dialog"`) | `button#tassel` or the card's `[data-action="open-curtain"]` button → `setCurtain(true)` | Tassel again, or Escape (when no sheet is open) |
| 4 | Detail sheet | `dialog#sheet` | A `.menu-card[data-sheet]` click → `openSheet(id)` → `showModal()` | `#sheet-close`, backdrop click, native Escape |

Sheet ids, defined in the `SHEETS` object in `app.js`, are `itinerary`, `countdown`, `places` and `note`. The `MENU` array in `app.js` defines the four curtain cards in that order.

After the envelope opens, a 1100 ms timeout (0 ms under reduced motion) focuses `#invite-card-title`. With the motion layer, `motion.openEnvelope()` runs the reveal, fireworks and confetti (see [MOTION.md](MOTION.md#what-animates)), and `motion.tasselNudge()` runs after 3200 ms unless the curtain is already open. Without it, the same 1100 ms timeout fires CSS confetti (`burstConfetti()`: 140 pieces for `sakshi`, 60 otherwise) and adds `.is-attention` to the tassel.

## Routing

- **Vercel:** `vercel.json` has `outputDirectory: "public"`, `cleanUrls: true`, `trailingSlash: false` and a rewrite `/((?!css/|js/|img/|vendor/|robots\.txt).*)` → `/index.html`. Real files are served first. Every other path gets `index.html`, except under `/css`, `/js`, `/img` and `/vendor`, so a missing photo or library returns a real 404 instead of HTML. (`motion.js` also gives up after 4 s and falls back to CSS animations.)
- **Local:** `scripts/dev-server.mjs` mimics this. One difference: a missing path *with* an extension returns 404 locally, while on Vercel the catch-all rewrite would return `index.html`.
- **Client:** `currentSlug()` takes `location.pathname`, URL-decodes it, strips leading and trailing slashes, lowercases it and returns it only if it is an own key of `GUESTS`. Unknown paths, including `/`, give `null`, and the gate shows generic copy ("Enter the passcode from your invitation").
- **Passcode-driven routing:** on submit, the hash is compared against *every* guest. If the match differs from the current slug, `history.replaceState(null, '', '/' + match)` rewrites the URL (no reload, no history entry), then `showInvite(match)` runs.
- Asset URLs are absolute (`/css/styles.css`, `/js/app.js`, `/img/photos/`, `/vendor/anime-4.5.0.esm.min.js`) so they resolve from any route depth. `app.js` imports `./data.js` and `./motion.js` relative to its own URL, which is always `/js/`.

## State

| Where | What |
|---|---|
| `state` (in `app.js`) | `{ slug, guest, curtainOpen, curtainTimer }` |
| `motion` (in `app.js`) | The `motion.js` module, or `null` for CSS-only |
| `html.has-motion` | The anime.js layer is active. Set in `<head>`, removed by `loadMotion()` on failure. Gates CSS section 12. |
| `localStorage['sakshi27:unlocked']` | JSON object `{ [slug]: hash }`. On load, a slug auto-unlocks only if its stored hash equals the current `GUESTS[slug].hash`, so changing a passcode re-locks that guest. Reads and writes are wrapped in try/catch, so private mode works but won't remember the unlock. |
| `body[data-audience]` | Set to the guest's audience in `showInvite()` (no CSS currently uses it) |
| `body.is-curtain-open` | Locks page scroll while the curtain is down |
| `#main.inert` | `true` while the curtain is open |
| `#invite.is-open` | Envelope opened (drives all open-state CSS) |
| `#curtain.is-open` / `hidden` | `hidden` is removed, `motion.curtainIn()` sets its start states, a reflow forces the start position, then `.is-open` is added. On close, `hidden` is re-added after 1400 ms (0 ms under reduced motion). |
| `#curtain.is-settled` | Added 1000 ms after opening (0 ms under reduced motion), when the first `.menu-card` is focused; enables the menu-card hover lift. Removed on close. |
| `#tassel` classes | `aria-expanded` and label "Menu"/"Close" always. CSS fallback only: `.is-swinging` on every toggle and `.is-attention` after the envelope opens (with motion, `tasselPull()` / `tasselNudge()` do this instead). |
| `#photo-wall.is-in` | Added by `motion.ambient()` once the tiles have popped in |
| `#sheet[data-kind]` | Current sheet id (no CSS currently uses it) |

Visiting `/` with **exactly one** remembered unlock goes straight back to that guest's page (`history.replaceState`). With none, or with several (for example on a shared test browser), the gate shows and any valid passcode routes the visitor to their page.

A `setInterval(tick, 1000)` started in `showInvite()` refreshes the mini countdown on the menu card (`[data-mini-count]`) and, while the sheet is open, the big one (`[data-big-count]`). `updateCount()` changes only the `[data-u]` digits whose text differs, calling `motion?.bump(el)` on each, and re-renders the whole block only when the countdown ends.

## DOM IDs

`photo-wall`, `sparkles`, `fx`, `tassel`, `tassel-label`, `main`, `gate`, `gate-form`, `gate-eyebrow`, `gate-title`, `gate-for`, `passcode`, `gate-error`, `invite`, `invite-eyebrow`, `invite-hint`, `stage`, `envelope`, `invite-card`, `seal`, `envelope-open`, `invite-foot`, `curtain`, `curtain-dear`, `curtain-sub`, `curtain-title`, `menu-cards`, `sheet`, `sheet-close`, `sheet-body`, `confetti`.

IDs created at render time: `invite-card-title` (the card's `<h1>`, `tabindex="-1"`), `sheet-title` (each sheet's `<h2>`), plus the SVG gradient ids `tg` (tassel) and `wax` (seal).

Other elements created at runtime: `<span class="seal__glow">` (inserted into `#seal` by `showInvite()`); with the motion layer only, the `.w` word spans in `#curtain-title` and the character spans in the gate eyebrow (both from `splitText`) and the particles in `#sparkles` and `#fx`. `#confetti` gets particles in both modes.

## Z-index layering

| z | Layer |
|---|---|
| 0 | `.photo-wall` (fixed, rotated −3°) |
| 1 | `.photo-veil` (darkening gradient), then in DOM order above it: `.aurora` (colour blobs), `#sparkles` (twinkles), `#fx` (fireworks). All `pointer-events: none`. |
| 2 | `main` (gate and envelope screens) |
| 50 | `.curtain` |
| 55 | `.valance` (stays above the curtain) |
| 60 | `.tassel` (always clickable) |
| 70 | `#confetti` (`pointer-events: none`): confetti, plus the tap, gate-out and seal bursts |
| top layer | `dialog#sheet` via `showModal()`, above everything |

Inside `.envelope`: back 0 → card clip 2 → pocket 3 → flap 4 (drops to 1 when open) → seal 5 → invisible open button 6.

## Envelope geometry

- **Size:** CSS vars `--env-w: min(86vw, 500px)` and `--env-h: calc(var(--env-w) * .66)` on `:root`. They're overridden at ≤640px (`min(92vw, 440px)`) and on landscape phones (`min(60vw, 420px)`).
- **Parts:** `.envelope__back` (full rectangle); `.envelope__flap` (top 60%, `clip-path: polygon(0 0,100% 0,50% 100%)`, flips with `rotateX(180deg)`); `.envelope__pocket` (full rectangle, `clip-path: polygon(0 0,50% 58%,100% 0,100% 100%,0 100%)`, which cuts the V for the front); `.seal` at 58% top, width `--env-w * .19`, centred with negative margins rather than a transform so anime.js can own its `transform`.
- **The clip-path trick:** `.invite-card` sits inside `.envelope__card-clip` (inset 4% top, 6% sides). Closed, the clip is `inset(0 -12% 0 -12%)`, so nothing of the card shows above the envelope. On open, after a 0.3s delay, it switches to `inset(-500% -12% 0 -12%)`, so the card can rise out the top while its bottom stays hidden in the pocket. The card has bottom padding `--env-h * .78` and translates to `calc(-100% + var(--env-h) * .92)`.
- **The flap z-index swap:** `z-index` transitions with a 0.4s delay, so the flap goes behind the card midway through its 0.8s flip.
- **`measureRise()`:** before opening, and again via a `ResizeObserver` on `#invite-card` and `#envelope` once open (fonts loading late, rotation, resize), it computes `max(0, cardHeight − envHeight × 0.96) + 16` and sets `--rise` (px) on `#stage`. `.is-open .stage` transitions `padding-top` to `var(--rise)`, so the risen card never goes off the top. The page then scrolls to the top.

## Security model

**This is obfuscation, not security.** The owner deliberately chose a client-side-only gate.

- `data.js` is a public file. It contains every guest's itinerary, note and passcode hash. Anyone who opens DevTools or `/js/data.js` can read *all* content, including what the family audience doesn't see.
- Hashes use **cyrb53** (a fast non-cryptographic 53-bit hash, seed 7) over `trim().toLowerCase()` of the input. They are trivially brute-forceable for short passcodes.
- The localStorage unlock can be forged by hand.
- Mitigations in place are all about discoverability, not access: `X-Robots-Tag: noindex, nofollow` and `Referrer-Policy: no-referrer` headers, `<meta name="robots" content="noindex, nofollow">`, and `robots.txt` `Disallow: /`.
- Don't put anything in `data.js` that would be a problem if a guest read it. Real protection would need server-side auth, such as Vercel password protection or an edge function, which this project intentionally doesn't use.
