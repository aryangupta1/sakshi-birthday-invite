# Conventions

These describe the code as it currently exists. Follow them when changing it.

## General

- Plain static files with **no build, no framework, no npm dependencies**. ES modules load via `<script type="module" src="/js/app.js">`.
- **Third-party code only as vendored ES modules in `public/vendor/`**, with the version in the filename (`anime-4.5.0.esm.min.js`) and the licence file kept next to it (`anime-LICENSE.md`). Import them by absolute path. See [MOTION.md](MOTION.md#vendored-animejs) for upgrading.
- **Content lives in `data.js`**; `app.js` renders and wires behaviour. Add new copy to `data.js`, not to `app.js`.
- Keep `hashPasscode()` **byte-identical** in `public/js/app.js` and `scripts/hash-passcode.mjs`.
- **Absolute asset paths** (`/css/…`, `/js/…`, `/img/photos/`, `/vendor/…`). Relative paths would break on nested routes like `/pamu`, because every route serves the same `index.html`.

## CSS (`public/css/styles.css`)

- **Numbered sections**, listed in the header comment: 1 Tokens · 2 Base · 3 Photo wall · 4 Valance & tassel · 5 Screens & gate · 6 Envelope & invite card · 7 Curtain menu · 8 Detail sheet · 9 Confetti & particles · 10 Responsive · 11 Reduced motion · 12 Motion layer. Put new rules in the matching section, and media queries in section 10. Overrides that apply only under `html.has-motion` (hidden start states, disabled CSS fallbacks) go in section 12.
- **BEM-ish names:** `block__element--modifier` (`.invite-card__script`, `.stop--highlight`, `.divider--light`).
- **State via `.is-*` classes** toggled by `app.js`: `.is-open` (on `#invite` and `#curtain`), `.is-settled` (`#curtain`), `.is-curtain-open` (body), `.is-wrong` (gate form), `.is-swinging` / `.is-attention` (tassel), `.has-photo` (photo tile). `motion.js` adds `.is-in` to `#photo-wall`. `html.has-motion` is set in `<head>` and removed by `app.js` if the motion layer fails to load.
- **Don't put a stylesheet `transform` on an element anime.js animates** (hover lifts and keyframes included). The inline `transform` from anime.js wins and the two fight. Use margins or the individual `translate` / `rotate` / `scale` properties instead, as `.seal`, `.spark` and the `.has-motion` menu-card hover do.
- **Colours only through tokens** in section 1 (`var(--teal-500)` and so on). Some exceptions already exist: `rgba()` tints of token colours for shadows and overlays; the stops inside the gradient tokens (`--metal`, `--grad-*`); some one-off hexes (white text and highlights, lighter shades such as `#a463ff` in the velvet and `#14d6bb` / `#2ee8cc` on the envelope, the `--c` colour on each `.blob`, and the `.sparkle` fill); and the hex colours in inline SVG, `TILE_GRADIENTS` and `burstConfetti()` in `app.js`, and `COLORS` in `motion.js` (they mirror tokens).
- Hide things with the `hidden` attribute (`[hidden] { display: none !important; }`), not ad-hoc classes.

## JavaScript (`public/js/app.js`)

- `$()` is `document.querySelector`. Rendering is template strings plus `innerHTML`.
- **`esc()` every interpolated value** that comes from data. The one deliberate exception is `INVITE_CARD[*].lead`, which is trusted HTML (it contains `<br>`).
- **`pick(value, audience)`** for any text that may vary by audience. **`visibleTo(thing, audience)`** for items and locations with `for: [...]`.
- **`try/catch` around every `localStorage` access**. Use the `storage` helper; never call `localStorage` directly.
- **No inline styles except CSS custom properties.** Existing examples: `--i` on menu cards, `--tile-bg` and `--delay` on photo tiles, `--x`, `--c`, `--w` and similar on confetti, and `--rise` on `#stage`. The exception is `motion.js`: anime.js writes inline `transform` and `opacity`, and the particles it creates get inline position, size and colour.
- Event handling is delegated: one `document` click listener handles `[data-action]` and `[data-sheet]`.
- Guard motion with `reducedMotion()` (timeouts to 0, `scrollTo` behaviour `auto`, and no confetti).
- **All anime.js code lives in `public/js/motion.js`.** `app.js` calls it only through the `motion` variable, as `motion?.fn(…)` or `if (motion) … else <CSS fallback>`, because `motion` is `null` under reduced motion or when loading failed. See [MOTION.md](MOTION.md).
- Section dividers use the form `// ── Name ───`.

## Accessibility rules

- Decorative elements get `aria-hidden="true"`: photo wall, veil, aurora, sparkles, fireworks (`#fx`), valance, seal, sprig, icons and confetti. Particle layers also have `pointer-events: none`.
- The gate input has a `<label>`. `#gate-error` is `role="alert"` with `aria-live="polite"`. The input auto-focuses only when the pointer isn't coarse, to avoid popping the phone keyboard.
- `#envelope-open` is a real `<button>` with visually hidden text (`#envelope-open-label`: "Open the invitation" / "Close the invitation") and `aria-expanded` / `aria-controls`. While sealed it covers the whole envelope. Once open it shrinks to the seal (`--seal` on `.envelope`), so the seal toggles the envelope.
- Envelope transitions are direction-specific: the default rules time the **close** (card slides in, then the flap folds down at +.75 s), and the `.is-open` rules time the **open**. `.is-sealed` (overflow clip) is only re-added once a close has finished.
- After opening, focus moves to `#invite-card-title` (`tabindex="-1"`).
- The tassel is a `<button>` with `aria-controls="curtain"` and `aria-expanded`, and its label switches between Menu and Close.
- The curtain is `role="dialog" aria-modal="true"`. While it's open, `#main` is `inert`, and focus moves to the first `.menu-card` after 1 s. That timer is cancelled if the curtain closes first. While closed, the curtain is `inert` and has `pointer-events: none`. It closes three ways: the tassel, the in-curtain `#curtain-close` button (needed for VoiceOver, because the tassel sits outside the modal), and Escape (unless a sheet is open). On close, focus returns to the tassel. The invite card is `inert` until the envelope is opened.
- The sheet is a native `<dialog>` with `showModal()`, which gives it a focus trap, Escape and focus return. The close button has `aria-label="Close"`, and each sheet renders `h2#sheet-title`.
- The big countdown has `role="timer"`. Map links use `target="_blank" rel="noopener noreferrer"`.
- Keep `:focus-visible` outlines (`--pink-400`). Keep tap targets ≥ 40px.
- Every animation must collapse under `prefers-reduced-motion` (CSS section 11 plus the JS checks). anime.js animations are covered automatically because `motion.js` isn't loaded then.

## Manual test checklist

Run `npm run dev` and test in a desktop browser and in device emulation at **375px, 768px and 1280px**.

**Routes and passcodes**
- [ ] `/rizu-salin` + `RajSalmanKhan` shows the full weekend and "Rizu & Salin" everywhere
- [ ] `/pamu` + `Pamu` shows the full weekend
- [ ] `/family` + `Sakshi2027` shows only 1 Jan and the Narrabeen picnic; Places lists only Narrabeen Lakes; the countdown targets 2:30 pm on 1 Jan
- [ ] `/sakshi` + `BirthdayGirl27` shows the personalised copy, "Happy 27th, Sakshi!" tab title, and a bigger finale (7 big fireworks and 170 confetti, against 3 and 80) with more frequent ambient fireworks
- [ ] Case and whitespace: ` pAMu ` works
- [ ] `/` + any valid passcode rewrites the URL to `/<slug>` and shows that guest
- [ ] `/pamu` + the family passcode routes to `/family`
- [ ] `/unknown-path` shows the generic gate
- [ ] Wrong passcode shakes the card and shows "Hmm, that's not quite it"; empty shows "Please enter your passcode."
- [ ] After unlocking, reloading `/pamu` skips the gate; reloading `/` still shows the gate; a private window always shows the gate

**Envelope**
- [ ] Envelope drops in, then floats; the seal glow pulses; the seal tilts on hover
- [ ] Clicking the seal on an open envelope closes it (card slides in, flap folds, hint returns, no page scroll); clicking again re-opens and replays the reveal; rapid open/close/open ends cleanly
- [ ] Tap: the seal spins with a burst, the flap flips, the card rises fully on screen (not clipped at the top), the sprig draws itself and the card contents spring in, fireworks and confetti go off, and the tassel nudges
- [ ] Resize while open: the card stays in view (`--rise` recalculated)

**Curtain and sheets**
- [ ] The tassel and the "See the full plan" button both drop the curtain; the title words spring in and the cards flip in; the page behind doesn't scroll
- [ ] Hovering a menu card lifts it and wiggles its icon; countdown digits animate as they change
- [ ] Tassel again or Escape raises it; focus returns to the tassel
- [ ] All four sheets open: Itinerary, Countdown (ticks every second), Places (Maps links open in a new tab), Note
- [ ] The sheet closes via ×, backdrop click and Escape; Escape with a sheet open closes only the sheet, not the curtain
- [ ] Keyboard only: Tab, Enter and Escape work through the whole flow with visible focus

**Layout**
- [ ] 375px: 3×5 photo wall, 2-column menu cards, smaller valance scallops
- [ ] ≤360px: 1-column menu cards
- [ ] 768px: 2-column menu cards; 1280px: 4 columns and a 4×3 photo wall
- [ ] Landscape phone (for example 844×390): smaller envelope, nothing cut off, curtain scrolls
- [ ] iOS notch: the tassel isn't hidden under the safe area

**Motion layer** (see [MOTION.md](MOTION.md))
- [ ] DevTools console shows no errors and no "Motion layer unavailable" warning; Network shows `/vendor/anime-4.5.0.esm.min.js` loading with a 200
- [ ] Tap or click anywhere: a small sparkle burst appears; sparkles twinkle and the colour blobs drift
- [ ] Fireworks pause while the curtain is down and while a sheet is open, and resume once both are closed
- [ ] Fallback: temporarily rename `public/vendor/anime-4.5.0.esm.min.js` and reload. The console shows one "Motion layer unavailable" warning, `<html>` has no `has-motion` class, and the whole flow still works with the CSS animations (gate, envelope, curtain cards and sheets all visible). Rename it back afterwards.

**Reduced motion** (OS setting, or DevTools → Rendering → Emulate CSS media feature `prefers-reduced-motion: reduce`, then reload)
- [ ] `<html>` has no `has-motion` class; no confetti, sparkles or fireworks, no wall drift, instant transitions, and the flow still works end to end

**Photos**
- [ ] With no photos, dashed placeholders numbered 01–12 appear; a dropped-in `01.jpg` replaces tile 1 (and tile 13 on phones)
