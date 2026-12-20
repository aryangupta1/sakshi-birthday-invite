# Editing content

Nearly all content is in **`public/js/data.js`**. Edit it, save, and reload; there's no build step. Use curly quotes and apostrophes (`’`, `“ ”`) to match the existing copy.

## The audience model

Each guest has one `audience`:

| Audience | Who | Sees |
|---|---|---|
| `guest` | Friends (Rizu & Salin, Pamu, Isha, Nirjala, Nowra Family) | Full weekend |
| `family` | BJ Mama, Maiju, Noah & Myra | Only the 1 Jan Narrabeen Lakes picnic & paddle |
| `sakshi` | The birthday girl | Full weekend, personalised and more excited tone |

Two mechanisms:

1. **Per-audience text.** Any text field in `DAYS`, and the menu text in `app.js`, can be a string (the same for everyone) or an object `{ guest, sakshi, family }`. `pick()` returns `value[audience]` and falls back to `value.guest`.
   ```js
   title: 'Birthday brunch',                                   // everyone
   title: { guest: 'Midnight fireworks', sakshi: 'Midnight — you’re 27!' }, // family falls back to guest
   ```
2. **Visibility.** Itinerary items and locations take `for: [...]`. The default when it's omitted is `['guest', 'sakshi']`, which means **family doesn't see an item unless it is listed explicitly**.
   ```js
   for: ['guest', 'sakshi', 'family'],
   ```
   A day whose items are all hidden for an audience is skipped entirely.

`INVITE_CARD`, `SCREEN_COPY` and `COUNTDOWN` are keyed directly by audience (not via `pick()`), so every audience needs its own entry there.

## Itinerary (`DAYS`)

Each day has `{ id, weekday, date, title, items: [...] }`. Each item looks like this:

| Field | Type | Notes |
|---|---|---|
| `time` | string | Shown as written, e.g. `'2:30 pm'` |
| `place` | string | Small caps label above the title |
| `title` | text | String or per-audience object |
| `text` | text | String or per-audience object |
| `bring` | string[] | Optional; renders "Bring" chips |
| `highlight` | bool | Optional; pink dot and rose title |
| `for` | string[] | Optional; default `['guest','sakshi']` |

Items render in array order; nothing sorts them by time.

**Example: change a time.** In `DAYS[1].items`, edit `time: '12:00 pm'` → `time: '12:30 pm'`. If that time is also mentioned in other copy, update it too. Check `INVITE_CARD.family.when`, `COUNTDOWN.family.target` and the `MENU` summary in `app.js` ("Friday 1 January, from 2:30 pm").

**Example: add an item that everyone, family included, sees.**
```js
{
  time: '5:30 pm',
  place: 'Narrabeen Lakes',
  title: 'Birthday cake',
  text: { guest: 'Cake by the water.', sakshi: 'Your cake, by the water.' },
  for: ['guest', 'sakshi', 'family'],
},
```

## Guests, passcodes and notes (`GUESTS`)

```js
pamu: {                       // slug → URL /pamu (lowercase; letters, digits, hyphens)
  names: 'Pamu',              // used in "Dear …", card eyebrow, tab title
  audience: 'guest',
  hash: '1cc65e4ef5f07e',     // Pamu
  note: { title: 'A note for you', body: ['Paragraph 1', 'Paragraph 2'] },
},
```

**Change a passcode:**
```sh
npm run hash -- "NewPasscode"      # or: node scripts/hash-passcode.mjs "NewPasscode"
```
Paste the 14-character hex output into `hash` and update the trailing comment. Passcodes are trimmed and lowercased before hashing, so case doesn't matter. Each passcode must be unique across guests, because the first matching guest wins. Changing a hash re-locks anyone who unlocked with the old one. Also update the table in `README.md`.

**Notes:** `note.title` is the sheet eyebrow, and `note.body` is an array of plain-text paragraphs (they're escaped, so no HTML). The note has no sign-off. The current notes are placeholders the owner may want to rewrite.

## Add a new guest (existing audience)

1. Pick a slug and passcode, then run `npm run hash -- "Passcode"`.
2. Add the entry to `GUESTS`:
   ```js
   'ana-ben': {
     names: 'Ana & Ben',
     audience: 'guest',
     hash: '<output>', // Passcode
     note: { title: 'A note for you two', body: ['…'] },
   },
   ```
3. Add a row to the table in `README.md`, then test `/ana-ben`.

## Add a new audience

Example: `work` friends who only come to NYE.

1. `data.js`: add `work` entries to **`INVITE_CARD`** (all fields; `eyebrow` is a function of `names`), **`SCREEN_COPY`** and **`COUNTDOWN`**. These are required, or the app throws or shows `undefined`.
2. `data.js`: add `'work'` to the `for` arrays of the items and locations they should see. Add `work:` keys to per-audience text where the `guest` fallback doesn't fit.
3. `app.js`: add a `work` key to the `intro` object in `SHEETS.itinerary`. It's resolved with `pick()`, so without the key it falls back to the `guest` intro. Optionally add `work:` keys to `MENU` titles and summaries and to the itinerary sheet title.
4. Review the hard-coded audience branches in `app.js` and `motion.js`. `sakshi` gets special gate, tab-title, "Dear" and countdown-title text plus bigger confetti in `app.js`, and a bigger fireworks finale, more confetti and more frequent ambient fireworks in `openEnvelope()` in `motion.js` (see [MOTION.md](MOTION.md#what-animates)). `family` gets its own `#curtain-sub` date line. Anything else gets the guest wording and the standard effects.
5. Add a guest that uses the audience, update the header comment in `data.js` and the tables in `README.md` and this file.

## Locations (`LOCATIONS`)

```js
{ name: 'Narrabeen Lakes', area: 'Picnic & paddling', query: 'Narrabeen Lakes NSW', for: ['guest', 'sakshi', 'family'] },
```
`query` becomes `https://www.google.com/maps/search/?api=1&query=<encoded query>`. To pin an exact spot, use a street address or a business name as the query. `for` works the same as for itinerary items.

## Countdown (`COUNTDOWN`)

There's one entry per audience: `{ target, label, done }`. `target` is an ISO string with a Sydney offset (AEDT is `+11:00` in summer). `label` shows under the big countdown, and `done` replaces the numbers once the target has passed. Current targets are `guest` and `sakshi` at midnight on 1 Jan 2027, and `family` at 2:30 pm on 1 Jan 2027.

## Card and screen copy

- `INVITE_CARD[audience]` controls the card inside the envelope: `eyebrow(names)`, `script` (two lines), `lead` (**trusted HTML**, not escaped, so `<br>` is allowed), `dates` (`[{ day, num, month }]`, joined by hearts), `when`, `place`, `placeSub` and `closing`.
- `SCREEN_COPY[audience]` holds `gateEyebrow`, `envelopeEyebrow`, `envelopeHint`, `footer` and `curtainScript`. For an unknown slug the gate uses `SCREEN_COPY.guest`.
- `CELEBRANT` holds `{ name, age, monogram }`; the monogram is the letter on the wax seal.

## Photos (`PHOTOS`)

- Drop **`01.jpg` … `12.jpg`** into `public/img/photos/`. They're configured by `PHOTOS = { count: 12, dir: '/img/photos/', ext: '.jpg' }`.
- Missing files keep their styled placeholder (gradient, camera icon, number), so you can add photos gradually.
- Desktop shows 12 tiles (4×3). Phones (≤640px) show 15 tiles (3×5), and tiles 13–15 reuse photos 01–03.
- Tiles are `object-fit: cover` behind a dark veil, slightly rotated. **Use portrait or square crops, about 1200px on the long edge and under 300KB each.**
- To use `.webp`, change `PHOTOS.ext`. Every file must then use that extension.
- **Processing new photos:** the owner's originals live in `pics/` at the repo root. They're private: excluded via `.gitignore` and `.vercelignore`, and their iPhone files carry GPS location. Never copy them into `public/` directly. Convert them with:
  ```sh
  swift scripts/optimize-photos.swift public/img/photos 1000 0.68 pics/<first> pics/<second> …   # output order = argument order → 01.jpg, 02.jpg, …
  ```
  It reads HEIC/JPG/PNG, bakes in the rotation, resizes to 1000px on the long edge, and writes JPEG with **no metadata** (EXIF and GPS are stripped). Check the result with `mdls -raw -name kMDItemLatitude public/img/photos/*.jpg`, which should print `(null)` for every file. The current set is about 2MB in total.

## Strings that live in `app.js`

A few UI strings are not yet in `data.js`. Edit them in place, and consider moving them if they change often:

- `MENU`: curtain card titles and summaries (per-audience objects)
- `SHEETS`: itinerary intros and title, "The plan", countdown titles ("Nearly 27!" / "Almost time"), "Where we’ll be", "The Places", "Tap a place to open it in Google Maps." and "Dear …,"
- `setupGate` / `showInvite`: "for the birthday girl", the gate error messages, the tab titles, the `#curtain-sub` date lines ("31 Dec – 1 Jan" / "1 January 2027") and "Dear birthday girl,"
- `index.html`: default gate title "Sakshi’s 27th", "Open invitation", "Pull the cord again to raise the curtain", and the `<title>` and meta description

## Open items to confirm

- [ ] Exact apartment address in Dee Why, if a precise pin is wanted (currently the Maps query is just `'Dee Why NSW'`; the site never names the building)
- [ ] Exact picnic spot and kayak-hire location at Narrabeen Lakes (currently `'Narrabeen Lakes NSW'`)
- [ ] Personal notes in `GUESTS[*].note` are placeholders the owner may want to rewrite
