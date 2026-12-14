# Motion

Animation comes in two layers:

- **CSS** (`public/css/styles.css`) does the structural motion that the flow relies on: the envelope flap flip, the card clip and rise, the stage `padding-top`, and the curtain drop. It also provides a complete fallback set of entrances (`rise-in`, `float`, `tile-in`, `sheet-in`, tassel swing and nudge, menu-card transitions, CSS confetti).
- **anime.js** (`public/js/motion.js`) adds choreography on top: springy entrances, staggered reveals, particles and fireworks. Every anime.js animation lives in `motion.js`. `app.js` only calls its exports.

## Vendored anime.js

| | |
|---|---|
| File | `public/vendor/anime-4.5.0.esm.min.js`, served at `/vendor/anime-4.5.0.esm.min.js` |
| Version | **v4.5.0**, minified ESM bundle |
| Licence | MIT. `public/vendor/anime-LICENSE.md` must stay next to the bundle. |
| Source | Copied from the official `animejs@4.5.0` npm tarball and verified byte-identical. SHA-256: `a19015a1a92d52025a2fb6703b6d67eadd1cc2aeaf880770e96e04cf6aa07be1` |
| Imports used | `animate`, `createTimeline`, `stagger`, `splitText`, `createDrawable`, `random`, `utils` |

It is self-hosted, not loaded from a CDN, and there's still no build step and no `npm install`. `package.json` has no dependencies.

anime.js **v5** exists but was deliberately not used: it is brand new and has a different API.

**To upgrade** (or replace) the library:

1. Put the new bundle in `public/vendor/` with the version in the filename (e.g. `anime-4.6.0.esm.min.js`), delete the old one, and update `anime-LICENSE.md` if the licence changed.
2. Update **both** paths that name the file: the `import … from '/vendor/anime-…'` at the top of `public/js/motion.js`, and the `<link rel="modulepreload">` in `public/index.html`.
3. Update the version in this file and in `CLAUDE.md`.
4. Re-test the whole flow, including the motion items in the [manual test checklist](CONVENTIONS.md#manual-test-checklist). Check the console for errors.

## How it loads

1. An inline `<script>` in `<head>` adds `html.has-motion` unless `prefers-reduced-motion: reduce` matches.
2. `<link rel="modulepreload" href="/vendor/anime-4.5.0.esm.min.js">` starts fetching anime.js early.
3. `init()` in `app.js` calls `buildPhotoWall()`, then `motion = await loadMotion()`. `loadMotion()` returns `null` straight away if `has-motion` is absent. Otherwise it races `import('./motion.js')` against a 4-second timeout. If the import fails or times out (missing file, network error, wrong MIME type, very slow connection), it logs `console.warn('Motion layer unavailable — using CSS-only animations.', err)`, removes `has-motion`, and returns `null`, so the CSS fallbacks take over. This path was tested by temporarily removing the vendor file.
4. `motion?.ambient()` runs, then the gate or the invite renders.

Every hook in `app.js` is written as `motion?.fn(…)` or `if (motion) … else <CSS fallback>`, so `motion === null` always means "CSS only".

**CSS section 12 ("Motion layer")** applies only under `.has-motion`. It hides start states that anime.js reveals (`.gate-card`, `.envelope`, `.seal__glow` and the photo tiles start at `opacity: 0`; `.valance` starts at `translateY(-110%)`). It also switches off the CSS fallbacks that would fight anime.js (`tile-in`, `blob-drift`, `rise-in` / `float`, `seal-pulse`, the gate `shake`, tassel `.is-swinging` / `.is-attention`, `sheet-in`, and the menu-card opacity and transform transitions).

| Mode | When | What runs |
|---|---|---|
| Full motion | `html.has-motion` and `motion.js` loaded | CSS structural motion plus anime.js; CSS fallbacks disabled by section 12 |
| CSS fallback | `motion.js` or anime.js failed to load | Sections 3–9 animations, `burstConfetti()` (140 pieces for `sakshi`, 60 otherwise), tassel classes. No sparkles, fireworks or tap bursts, and the curtain title is plain `--pink-100` (no `.w` spans, so no gradient). |
| Reduced motion | `prefers-reduced-motion: reduce` at load | `motion.js` is never imported. Section 11 collapses all CSS animation and transition durations; `.confetti`, `.sparkles` and `.fx` are hidden; `burstConfetti()` returns early. |

## Rules

1. **Never make content depend on an animation finishing.** Functional state (`.is-open`, `inert`, `hidden`, focus) is set by `app.js` on its own timers, not in animation callbacks. Start states only hide things until their entrance runs.
2. **Never let anime.js and a CSS rule both own `transform` on the same element.** anime.js writes an inline `transform`, which beats any stylesheet `transform` (hover lifts, keyframes). When CSS needs to move an element that anime.js also animates, use margins or the individual `translate` / `rotate` / `scale` properties instead. Existing examples:
   - `.seal` is centred with negative margins, not `translate(-50%, -50%)`, so anime.js can scale and spin `#seal`.
   - The menu-card hover under motion is `.has-motion .curtain.is-settled .menu-card:hover { translate: 0 -6px; }`.
   - `.spark` and `.confetti-bit` centre themselves with `translate: -50% -50%`.
   - `.invite-card__script span + span` is offset with `translate: .5em 0`.
3. **A new animation** goes in `motion.js` as an export and is called from `app.js` as `motion?.…`. Hide its start state and disable any competing CSS animation in section 12 under `.has-motion`, and make sure the flow still works with `motion === null`.
4. Particles are created in JS and removed in each animation's `onComplete`.

## What animates

All timings are in ms and relative to the call unless noted.

| Export | Called from | What it does |
|---|---|---|
| `ambient()` | `init()`, once | The valance drops in (`outBounce`, 1500). Visible `.photo-tile`s pop in from the centre of the grid (`stagger(65, { grid: [cols, rows], from: 'center' })`, elastic, random start rotation); the wall then gets `.is-in`. The four `.blob`s drift forever on random `x` / `y` / `scale` keyframes (5–8 s legs, `alternate`). 28 `.sparkle`s (14 below 640px wide) twinkle at random spots in `#sparkles`. A `pointerdown` listener fires a small `burst()` into `#confetti` on every tap or click. |
| `gateIn(form)` | `setupGate()` | The card springs in (elastic). The eyebrow is split into characters with `splitText` and staggered in. `#gate-title` scales up out of a blur, then the rest of the form staggers in. |
| `shake(form)` | Gate submit with a wrong or empty passcode | Damped `x` shake. |
| `gateOut(form)` | Gate submit with a valid passcode; `app.js` awaits it before `showInvite()` | Burst into `#confetti` from the card centre, then the card scales up, blurs and fades (520). |
| `prepareInvite()` | `showInvite()`, after rendering | Hides the card panel's children, the script lines, the sprig flowers and leaves, and sets the vine's draw to `'0 0'` (`createDrawable`). Splits `#curtain-title` into `.w` word spans. |
| `bindMenuHovers(root)` | `showInvite()`, with `#curtain` | `pointerenter` on each `.menu-card` wiggles and pops its `.menu-card__icon`. |
| `envelopeIn()` | `showInvite()` | The envelope drops in from above (elastic, 1700). The header items stagger in, `#seal` spins in (from 750), then `#invite-foot` (from 1000). Afterwards, unless the envelope is already open, an idle float loop and a `.seal__glow` pulse loop start. `app.js` inserts `<span class="seal__glow">` into `#seal` in `showInvite()`. |
| `openEnvelope({ audience })` | `openEnvelope()` in `app.js` | Pauses the idle loops, pops and spins the seal `+=360` with a burst into `#confetti`, and fades the hint. **At 950** the card contents are revealed: the vine draws itself (`createDrawable`), the leaves fade in, the flowers spin in, panel items rise, the script lines spring in, the `.date`s flip in (`rotateY`), and finally the `.dates__join` heart beats on a loop. **At 1250** the finale fires: 7 big fireworks and 170 confetti for `sakshi`, 3 fireworks and 80 confetti for everyone else. **At 4500** ambient fireworks start (see below). Each pending step is skipped if the envelope was closed meanwhile (`openToken`). |
| `closeEnvelope()` | `closeEnvelope()` in `app.js` (seal clicked while open) | Stops the heart loop, pops and spins the seal `-=360`, and fades the hint back in at 1000 ms. At 1700 ms (unless re-opened) it re-hides the card contents so the next open replays the reveal, and restarts the idle bob and seal glow (`startIdle()`). |
| `tasselNudge()` | `app.js`, 3200 after opening, unless the curtain is already open | Tassel wiggle, `loop: 4`, `loopDelay: 2200`. |
| `tasselPull()` | `setCurtain()`, on every toggle | Cancels the nudge; the tassel swings on a spring and the icon bobs. |
| `curtainIn(curtain)` | `setCurtain(true)`, **before** `.is-open` is added | Pauses fireworks. `#curtain-dear` and `#curtain-sub` drop in (from 480), the title's `.w` words spring in (from 560), the `.menu-card`s flip in in 3D (`rotateX: -70 → 0`, from 760), the icons spin in (from 980), and `#curtain-close` fades in (1400). |
| `curtainOut()` | `setCurtain(false)` | Resumes fireworks. |
| `sheetIn(sheet)` | `openSheet()`, after `showModal()` | Pauses fireworks. `.sheet__card` springs in, the content (eyebrow, title, intro, day heads, stops, places, note paragraphs, countdown units) staggers up, and `.chip`s pop. |
| `sheetOut()` | `#sheet` `close` event | Resumes fireworks unless `body.is-curtain-open`. |
| `bump(el)` | `updateCount()`, for each countdown digit whose text changed | The digit drops in and settles (`outBack`). `updateCount()` edits `[data-u]` digits in place so this can animate; it re-renders only when the countdown ends. |

The particle helpers `burst(x, y, opts)`, `firework(x, y, opts)` and `confetti(count, origin)` are exported too, but `app.js` doesn't call them directly.

### Ambient fireworks

`startFireworks(range)` fires one `firework()` at a random spot in the top part of the viewport, then waits a random delay within `range` before the next. The range depends on the audience: `[2200, 4200]` ms for `sakshi` and `[5500, 10000]` ms for everyone else. A shot is skipped while `pauseFireworks(true)` is in effect or the tab is hidden. `curtainIn()` and `sheetIn()` pause the fireworks, and `curtainOut()` and `sheetOut()` resume them. Once started they run until the page unloads; there is no stop function.

## Layers and colours

| Layer | z-index | Contents |
|---|---|---|
| `.aurora` | 1 | Four `.blob`s (teal, pink, purple, green radial gradients, `mix-blend-mode: screen`) |
| `#sparkles` (`.sparkles`) | 1 | `.sparkle` four-point stars |
| `#fx` (`.fx`) | 1 | Fireworks: `.spark--rocket` rockets and `burst()` `.spark`s (the default `burst()` host) |
| `#confetti` (`.confetti`) | 70 | `confetti()` `.confetti-bit`s, plus the tap, gate-out and seal bursts (`host: '#confetti'`), and the fallback `burstConfetti()` `<i>` pieces |

The z-1 layers sit after `.photo-veil` in the DOM (so above it) and below `main` (z 2). All four are fixed, `pointer-events: none` and `aria-hidden="true"`. The full stack is in [ARCHITECTURE.md](ARCHITECTURE.md#z-index-layering).

Particle colours come from the `COLORS` array at the top of `motion.js`, which mirrors the palette tokens (see [DESIGN.md](DESIGN.md#palette-root-in-stylescss)). A firework or burst uses one tint for about 70% of its sparks.

## Testing

See the **Motion** items in the [manual test checklist](CONVENTIONS.md#manual-test-checklist): check the console, test the fallback by temporarily renaming the vendor file, test reduced motion with DevTools' rendering emulation, and check that fireworks pause behind the curtain.
