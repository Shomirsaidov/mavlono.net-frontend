# mavlono.net — frontend

Website of [mavlono.net](https://www.mavlono.net), a platform for Persian-Tajik poetry.
Built with **Nuxt 4 (Vue 3)**, **Pinia** and **Tailwind CSS 4**. Poem, poet, biography and
catalog pages are rendered on the server, so search engines receive complete HTML plus
per-page title, description, Open Graph / Twitter tags, canonical URL and JSON-LD
(see `app/composables/useSeo.js`).

The website needs the API from the separate repository/folder [`../server`](../server) —
set that up and start it first.

## Requirements

- **Node.js 20.19+ or 22.12+** and npm (`node -v` to check)
- A running backend (local, or the public one)

## 1. Install dependencies

```sh
cd client
npm install
```

`npm install` also runs `nuxt prepare`, which generates the `.nuxt` folder.

## 2. Configure the environment

```sh
cp example_env .env
```

Edit `.env`:

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | **yes** | Origin of the backend, **no trailing slash**. Local: `http://localhost:3000`. The app refuses to start without it |
| `NUXT_PUBLIC_SITE_URL` | no | Public address of the website, used for canonical links and the sitemap (default `https://www.mavlono.net`) |
| `NUXT_API_URL` | no | Backend address used by the server for `/sitemap.xml` (defaults to `VITE_API_URL`) |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_CLOUDINARY_CLOUD_NAME` | no | Declared in `app/config.js` but not used by the app at the moment; can stay empty |

Example for local development:

```
VITE_API_URL=http://localhost:3000
```

`VITE_*` values are baked in when the app is **built**, so rebuild after changing them.
Never put secret keys in the frontend: everything starting with `VITE_` is visible to visitors.

## 3. Run in development

The backend uses port 3000 by default, so start the frontend on another port:

```sh
npm run dev -- --port 3001
```

Open <http://localhost:3001>. Pages reload automatically when you edit files.

Without a backend running, pages that load data show errors or empty lists. Start it first
(see [`../server/README.md`](../server/README.md)). Add poets and poems at `/admin/login`.

## 4. Build and run for production

```sh
npm run build                  # creates .output/
node .output/server/index.mjs  # serves the site, default port 3000 (set PORT to change it)
```

`npm start` / `npm run preview` start a local preview of the production build for a quick check.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build into `.output/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run oxlint and ESLint (fixes what it can) |
| `npm run format` | Format `app/` with Prettier |

## Deployment

Deploy on any Node-capable host (Vercel, Render, …). Static hosting is not supported because
pages are rendered on the server.

- **Build command:** `npm install && npm run build`
- **Start command:** `node .output/server/index.mjs`
- **Environment:** set `VITE_API_URL` (public URL of the backend) **before** the build, and
  optionally `NUXT_PUBLIC_SITE_URL`.

## Project structure

```
app/
  pages/          routes (file-based): home, poems, poets, search, ai, collection, admin/...
  components/     shared UI (PoetAvatar, BaseModal, PoemSelectionToolbar, admin/...)
  composables/    useSeo, useApi, useAdminApi, useLoadMore (infinite scroll)
  stores/         Pinia stores (auth, admin)
  layouts/        default, admin, blank
  i18n.js         Tajik source text and English translations
  config.js       reads the VITE_* variables
server/routes/    /sitemap.xml and /robots.txt
nuxt.config.ts    Nuxt configuration and per-route rendering rules
```

Client-only pages (not server-rendered, `noindex`): `/admin/**`, `/profile`, `/users/**`,
`/write`, `/settings`, `/auth`, `/collection`.

## Troubleshooting

- **`VITE_API_URL is not set`** — create `.env` (step 2) and restart the dev server.
- **Pages load but show no poems / network errors** — the backend is not running, or
  `VITE_API_URL` points to the wrong address or has a trailing slash.
- **Browser blocks requests (CORS)** — the API allows all origins; check the address and that
  the backend is reachable from the browser.
- **Port already in use** — pick another: `npm run dev -- --port 3002`.
- **Stale or odd build errors** — delete `.nuxt` and `.output`, then run `npm install` again.
- **Changed `.env` but nothing happens** — restart `npm run dev`; for production, rebuild.
