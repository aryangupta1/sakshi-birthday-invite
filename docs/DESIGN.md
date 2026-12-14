# Design

The design is inspired by the Framer template **"Velvet Vow"** (https://velvet-vow.framer.website/), a wedding invite with a scalloped velvet valance, a tap-to-open envelope with a wax seal, and a tassel that drops a velvet curtain menu. This is an **original reimplementation** in a saturated teal, green, pink and purple palette, with an anime.js motion layer on top (see [MOTION.md](MOTION.md)). Don't copy Framer code or assets.

## Palette (`:root` in `styles.css`)

Saturated, party-bright teal, green, pink and purple on a deep violet night.

| Token | Hex | Used for |
|---|---|---|
| `--ink` | `#12062b` | Page background, under three radial glows (teal top-left, pink top-right, purple bottom). `theme-color` is the same `#12062b`. |
| `--teal-950` / `--teal-800` | `#043a3d` / `#036a62` | Envelope back |
| `--teal-700` | `#00897b` | Envelope flap and pocket, placeholder-tile fallback; labels on paper (gate label, `.invite-card__place`, `.menu-card__cta`, `.stop__time`) |
| `--teal-500` | `#00c2a8` | Envelope pocket, menu-icon gradient, timeline rail and dots |
| `--teal-300` | `#5ff5dc` | Not used via `var()`; appears as hex in `--metal`, `--grad-text-light` and the particle `COLORS` |
| `--green-500` / `--green-300` | `#19c37d` / `#7cf2b5` | Not used via `var()`; appear as hex in `--grad-cta`, `--grad-border`, `.blob--green`, the sprig leaves (300) and the particle `COLORS` |
| `--pink-100` | `#fff0f7` | Body text on dark, tassel label, curtain title (fallback fill), curtain hint hover |
| `--pink-300` | `#ffb8dc` | Eyebrows on dark, light divider, tassel cord, `.invite-foot`, curtain hint |
| `--pink-400` | `#ff7ac0` | `:focus-visible` outline, valance scallop trim |
| `--pink-600` | `#ff3d9a` | Dividers, the dates heart, input focus, menu-icon gradient, timeline rail, highlighted stops (dot and title), countdown separators and "done" text, `.place` hover ring |
| `--rose-800` | `#c2185b` | Gate error text, `.invite-card__closing` |
| `--purple-950` | `#12062b` | Same value as `--ink`; not used via `var()` |
| `--purple-900` / `--purple-800` | `#2a0b5e` / `#42128f` | Curtain velvet folds and valance drape; headings on paper (`.menu-card__title`, `.day__title`, `.stop__title`, `.place__name`: 900); sheet close icon (800) |
| `--purple-600` / `--purple-500` | `#6a1fd1` / `#8b3dff` | Valance scallops and curtain folds; eyebrows on paper (600); menu-icon gradient and timeline rail (500) |
| `--purple-300` | `#c4a1ff` | Not used via `var()`; appears as hex in `--metal`, `--grad-text-light` and the particle `COLORS` |
| `--paper` / `--paper-2` | `#fff8fc` / `#ffe6f3` | Gate card, invite card, menu cards and sheets (with a dotted pink texture); timeline dots |
| `--paper-ink` / `--paper-muted` | `#2a0b5e` / `#6b4a8f` | Text on paper |

### Gradients

| Token | Stops | Used for |
|---|---|---|
| `--metal` | `90deg`: `#ff7ac0`, `#fff0f7`, `#5ff5dc`, `#c4a1ff`, `#fff0f7`, `#ff7ac0` (holographic) | Valance rod, scrolled by `holo` (6s). The tassel SVG's `#tg` gradient is separate and still uses dusty pinks. |
| `--grad-text` | `100deg`: `#6a1fd1`, `#ff3d9a`, `#ff7ac0`, `#00b39b`, `#6a1fd1` | Shimmering lettering on paper (see below) |
| `--grad-text-light` | `100deg`: `#ffb8dc`, `#fff0f7`, `#5ff5dc`, `#c4a1ff`, `#ffb8dc` | The same shimmer on velvet: the curtain title words |
| `--grad-cta` | `120deg`: `#00c2a8`, `#19c37d`, `#00b4d8` | `.btn` (plus a looping light sweep, `btn-sweep` 3.2s), the `.day__date` pill, the `.place__go` pill |
| `--grad-border` | `135deg`: `#ff3d9a`, `#8b3dff`, `#00c2a8`, `#19c37d` | Gradient borders on the gate card, menu cards and sheet card (a `border-box` background layer under a `padding-box` paper fill), and the rules above and below each `.date` (`border-image`) |

### Gradient lettering (`.grad-text`)

One rule in CSS section 2 gives a shimmering gradient fill to `.grad-text` and to `.invite-card__script span`, `.gate-card__title`, `.sheet__title`, `.date__num`, `.big-count__num`, `.mini-count__num` and `.curtain__title .w`. It paints `--grad-text` at 250% width, clips it to the glyphs (`background-clip: text` with a transparent fill), and slides it back and forth with `shimmer-text` (7s, alternate, infinite). `.curtain__title .w` swaps in `--grad-text-light`. No markup uses the `.grad-text` class itself yet; it's there for new elements.

- **Swashes:** `background-clip: text` paints only inside the element's box, so Great Vibes swashes that overhang it would be clipped. The script headings (`.invite-card__script span`, `.gate-card__title`, `.sheet__title`) get `padding: .12em .3em .2em` cancelled by an equal negative `margin`, which enlarges the painted box without moving the layout.
- **Curtain title words:** `.curtain__title .w` gets the same vertical padding and negative margin, but horizontal padding only (`.14em`) and **no negative inline margin**, because the word spans are inline and a negative inline margin would swallow the spaces between words.
- The `.w` spans are created by `splitText` in `motion.js`, so in the CSS fallback the curtain title is solid `--pink-100`.

## Typography

Both fonts load from Google Fonts in `index.html`.

- **Cormorant Garamond** (`--font-serif`; weights 400, 500 and 600 plus italic 400 and 500) is used for everything by default. Body is 18px (17px on phones). Italic is used for hints, leads and summaries.
- **Great Vibes** (`--font-script`, class `.script`) is used for big display moments: the gate title, the card's script lines, the curtain title, sheet titles, the countdown "done" text and the seal letter. Most of these get the [gradient lettering](#gradient-lettering-grad-text).
- **Eyebrows and labels** are small uppercase text, weight 600, with wide letter-spacing (`.22em`–`.32em`).
- Numbers use `font-variant-numeric: tabular-nums`.

## Motifs

| Motif | Implementation |
|---|---|
| **Valance** | `.valance`: a fixed strip with a 7px holographic `--metal` rod plus `.valance__drape`, whose scallops are a repeating `radial-gradient` (purple velvet with a pink trim ring). Scallop radius comes from `--scallop-rx` (43px by default, 30px at ≤640px), on an 80px tile (56px on phones). With the motion layer it drops in with a bounce. |
| **Tassel** | `button.tassel`: a cord, an inline SVG tassel (`#tg` gradient, pink glow) and a "Menu"/"Close" label, fixed at top-left below the valance. It swings when pulled and nudges after the envelope opens. |
| **Envelope** | Glowing teal layers built with `clip-path`: back, triangular flap and V-cut pocket, with a holographic `sheen` sweeping across the pocket (4.5s). It floats gently until opened. |
| **Wax seal** | `sealSvg()` in `app.js`: a wavy-edged polygon with 14 lobes, a radial hot-pink `#wax` gradient, rings and a Great Vibes `S` monogram. A `.seal__glow` ring pulses behind it until the envelope opens. |
| **Sprig** | `SPRIG` SVG at the top of the card: a green `.vine` with `.lv` leaves and five-petal pink, purple and teal `.fl` flowers. With the motion layer the vine draws itself and the flowers spin in. |
| **Invite card** | A pale pink dotted card with an inner panel framed by teal and pink inset lines. Dates sit between `--grad-border` rules and are joined by a glowing pink heart. |
| **Velvet curtain** | `.curtain`: vertical `repeating-linear-gradient` purple folds plus pink and teal radial sheens. It drops from `translateY(-102%)`. |
| **Menu cards** | Four paper cards with `--grad-border` borders and circular pink-purple-teal gradient icons with white glyphs (calendar, timer, pin, heart). |
| **Photo wall** | A fixed full-screen grid rotated −3° that drifts slowly, under a dark violet `.photo-veil`. Placeholders are bright gradient tiles (`TILE_GRADIENTS` in `app.js`) with a dashed border, a camera icon and a number. |
| **Aurora** | `.aurora`: four huge radial-gradient `.blob`s (teal, pink, purple, green) with `mix-blend-mode: screen`, drifting over the veil. |
| **Sparkles** | `.sparkle`: four-point stars (`clip-path`) in white and pink with a pink glow, twinkling in `#sparkles`. Motion layer only. |
| **Fireworks** | Glowing `.spark` dots and `.spark--rocket` trails in `#fx`. Motion layer only. |
| **Confetti** | Motion layer: `.confetti-bit` rectangles and dots that shoot up and tumble down, in the particle `COLORS`. CSS fallback: falling `<i>` pieces from `burstConfetti()`. |

## Motion timings

These are the CSS timings and the `app.js` timers. The anime.js choreography (entrances, springs, particles, fireworks) and its timings are in [MOTION.md](MOTION.md#what-animates).

**Always on** (structural motion, timers and ambient loops, in every mode):

| What | Timing |
|---|---|
| Flap flip | .8s; z-index swap after .4s |
| Card clip expansion | instant, after .3s |
| Card rise and stage `padding-top` | 1.1s, .25s delay |
| Focus the card title after opening | 1100 ms |
| Curtain drop or raise | 1s `--ease-curtain`; `hidden` re-applied after 1400 ms |
| Focus first menu card, add `.is-settled` | 1000 ms |
| Menu-card hover lift (once settled) | .3s (`transform` in the fallback, `translate` under `.has-motion`) |
| Photo wall `wall-drift`; photo `ken-burns` | 60s alternate; 18s alternate |
| Gradient lettering `shimmer-text` | 7s alternate |
| Valance rod `holo` / `.btn` `btn-sweep` / pocket `sheen` | 6s linear / 3.2s / 4.5s loops |

**CSS fallback only** (switched off by section 12 when `html.has-motion` is set):

| What | Timing |
|---|---|
| Gate card and envelope entrance (`rise-in`) | .9s |
| Wrong passcode `shake` | .45s |
| Envelope `float` | 5s loop, starts after 1s |
| Seal glow `seal-pulse` | 2.2s loop |
| Confetti and tassel nudge after opening | 1100 ms |
| Menu cards fade/rise in (transition) | .7s, delay `.55s + i × .08s`; they stay visible while the curtain rises and reset 1.1s later |
| Tassel swing / nudge | 1s / 2.4s × 3 |
| Sheet `sheet-in` | .45s |
| Photo tiles `tile-in` | 1.2s, staggered 0.07s per tile |
| Aurora `blob-drift` | 22s alternate |
| Confetti fall | 2.6–4.8s, up to .6s delay; DOM cleared at 5.5s |

**Reduced motion:** `html.has-motion` is never set, so anime.js isn't loaded. CSS section 11 collapses all animations and transitions to .01ms with one iteration, stops the photo wall drifting, and hides `.confetti`, `.sparkles` and `.fx`. In JS, `burstConfetti()` returns early, the focus and curtain timeouts become 0, and `scrollTo` uses `auto`.

## Breakpoints (CSS section 10)

| Query | Changes |
|---|---|
| `max-width: 900px` | Menu cards go to 2 columns (max 560px wide) |
| `max-width: 640px` | `--valance-h: 52px`, `--env-w: min(92vw, 440px)`, 17px body, smaller scallops, a 3×5 photo wall showing all 15 tiles, a smaller tassel at `left: 6px`, tighter card, menu and sheet padding, and a narrower timeline |
| `max-width: 420px` | The timeline time sits above each stop instead of in its own column |
| `max-width: 360px` | Menu cards go to 1 column; dates are tighter |
| `orientation: landscape` and `max-height: 520px` | `--env-w: min(60vw, 420px)`, less top padding on screens |

Test at 375px, 768px, 1280px and a landscape phone.
