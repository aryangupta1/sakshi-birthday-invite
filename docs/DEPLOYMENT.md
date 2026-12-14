# Deployment (Vercel)

It's a static site with no build and no install step. Vercel serves `public/` directly, including the vendored anime.js in `public/vendor/` (see [MOTION.md](MOTION.md#vendored-animejs)).

## First deploy

**Option A: Git import**
1. Push the repo to GitHub, GitLab or Bitbucket. `.gitignore` excludes `node_modules`, `.vercel`, `.DS_Store`, and the owner's private `notes.md` and `prompt.md`. `README.md` and `docs/` *are* committed and contain the plaintext passcodes, so use a private repo.
2. In Vercel, go to **Add New → Project** and import the repo.
3. Set **Framework Preset: Other**. Leave Build Command and Install Command empty and leave Root Directory as the repo root. The output directory comes from `vercel.json` (`"outputDirectory": "public"`).
4. Deploy.

**Option B: CLI**, from the repo root:
```sh
npx vercel          # preview deploy; answer the prompts (framework: Other, no build)
npx vercel --prod   # production
```
This creates a `.vercel/` folder, which is already git-ignored.

## `vercel.json`

| Setting | Effect |
|---|---|
| `framework: null`, `outputDirectory: "public"` | No build; serve `public/` |
| `cleanUrls: true` | `/index.html` → `/` |
| `trailingSlash: false` | `/pamu/` redirects to `/pamu` |
| rewrite `/((?!css/\|js/\|img/\|vendor/\|robots\.txt).*)` → `/index.html` | Any other path without a real file gets the app, which routes on `location.pathname`. `/css`, `/js`, `/img` and `/vendor` are excluded so missing files 404. If the vendor file is missing, the import fails and the site falls back to CSS animations. |
| header `X-Robots-Tag: noindex, nofollow` (all paths) | Keeps it out of search engines (also via `<meta name="robots">` and `robots.txt`) |
| header `Referrer-Policy: no-referrer` (all paths) | Guest URLs aren't leaked to Google Maps or other links |
| `Cache-Control: public, max-age=0, must-revalidate` on `/css/*`, `/js/*`, `/vendor/*` | Edits to `data.js`, `motion.js` and styles show up immediately; there are no hashed filenames. |

## `.vercelignore`

It excludes the following from the upload:

| Entry | Why |
|---|---|
| `notes.md`, `prompt.md` | The owner's private notes; must never be deployed |
| `docs`, `CLAUDE.md`, `README.md` | Internal docs (`README.md` and `docs/` contain plaintext passcodes) |
| `scripts` | Dev-only tooling (hash generator, dev server) |
| `.DS_Store` | macOS junk |

Since only `public/` is served, files outside it couldn't be fetched by URL anyway. The ignore list also keeps them off Vercel's servers and out of the dashboard's source view.

## Verify after each deploy

1. Open each guest URL: `/rizu-salin`, `/pamu`, `/family` and `/sakshi`. Enter its passcode and run through envelope → curtain → all four sheets.
2. With DevTools open, check the console has no errors and no "Motion layer unavailable" warning, and that `/vendor/anime-4.5.0.esm.min.js` returns 200 with a JavaScript content type (not `index.html`).
3. **Refresh on a deep link** (e.g. `/family`). It must load the app, not a 404, which proves the rewrite works. Once unlocked, it should skip the gate.
4. Open `/` and enter any passcode. The URL should change to that guest's slug.
5. `/robots.txt` should return `Disallow: /`. In DevTools → Network, the document response should include `X-Robots-Tag: noindex, nofollow`.
6. Spot-check on a real phone in portrait and landscape.

## Custom domain

The owner will set up the production URL or custom domain in the Vercel dashboard (**Project → Settings → Domains**). Nothing in the code depends on the domain, since all paths are absolute and root-relative. After it's connected, share links as `https://<domain>/<slug>` with the passcode sent separately.
