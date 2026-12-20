# Sakshi's 27th: private invitation

A passcode-gated invitation site for Sakshi's 27th birthday celebration: New Year's Eve (Thu 31 Dec 2026) and her birthday (Fri 1 Jan 2027) on Sydney's Northern Beaches. It is plain static HTML, CSS and JS with no build step, deployed on Vercel. Animations use [anime.js](https://animejs.com) v4.5.0, vendored in `public/vendor/` (no npm install), with a CSS-only fallback.

## Quick start

Requires Node 18 or later (only for the dev server and hash script).

```sh
npm run dev          # node scripts/dev-server.mjs 3000
```

Then open a guest URL, for example http://localhost:3000/pamu, and enter the passcode.

The dev server has no dependencies. It serves `public/`, and any path that has no file extension and no matching file falls back to `index.html` (like the Vercel rewrite). A missing file *with* an extension returns 404. Pass a different port as `node scripts/dev-server.mjs 4000`, or set `PORT`.

## Guest URLs and passcodes

Passcodes are case-insensitive, and spaces around them are ignored. Any valid passcode works on any URL (including `/`) and takes the guest to their own page.

| URL | Who | Audience | Passcode | Sees |
|---|---|---|---|---|
| `/rizu-salin` | Rizu & Salin | `guest` | `RajSalmanKhan` | Full weekend, 31 Dec – 1 Jan |
| `/pamu` | Pamu | `guest` | `Pamu` | Full weekend |
| `/isha` | Isha | `guest` | `isha` | Full weekend |
| `/nirjala` | Nirjala | `guest` | `Naresh` | Full weekend |
| `/nowrafamily` | Nowra Family | `guest` | `Nowra` | Full weekend (`/NowraFamily` also works) |
| `/family` | BJ Mama, Maiju, Noah & Myra | `family` | `Sakshi2027` | Only the Narrabeen Lakes picnic & paddle, 1 Jan from 2:30 pm |
| `/sakshi` | Sakshi (birthday girl) | `sakshi` | `BirthdayGirl27` | Full weekend, personalised tone, more fireworks and confetti |

Only `public/` is served, so this README is never served, and `.vercelignore` keeps it and `docs/` out of the upload. Even so, the passcodes are effectively public to anyone who reads the site's JS. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#security-model).

## Common edits

- Change itinerary, notes, places or countdowns: edit `public/js/data.js`. See [docs/CONTENT.md](docs/CONTENT.md).
- Change a passcode: run `npm run hash -- "NewPasscode"` and paste the result into `GUESTS[slug].hash` in `data.js`.
- Add photos: drop `01.jpg` … `12.jpg` into `public/img/photos/`.
- Change or add an animation: edit `public/js/motion.js`. See [docs/MOTION.md](docs/MOTION.md) for the rules and the CSS fallback.

## Deploy

Use Vercel with the framework preset **Other** and no build command. `vercel.json` sets `outputDirectory: "public"`. Either import the repo in the Vercel dashboard or run `npx vercel` from the repo root. Full steps and post-deploy checks are in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## More docs

[CLAUDE.md](CLAUDE.md) · [Architecture](docs/ARCHITECTURE.md) · [Conventions](docs/CONVENTIONS.md) · [Content](docs/CONTENT.md) · [Deployment](docs/DEPLOYMENT.md) · [Design](docs/DESIGN.md) · [Motion](docs/MOTION.md)
