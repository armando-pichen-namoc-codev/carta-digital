# Carta Digital — Shogun Criollo

Single-page React menu app (React 19, Vite, Tailwind CSS v4). Customers browse the menu and send orders via WhatsApp; there is no backend or database.

## Developer commands

- `npm install` — install dependencies (Node.js + npm required)
- `npm run dev` — start Vite dev server (usually http://localhost:5173)
- `npm run dev -- --host 0.0.0.0` — allow devices on the same Wi-Fi for mobile testing; open `http://<computer-ip>:5173`
- `npm run lint` — run oxlint (rules in `.oxlintrc.json`; `react/rules-of-hooks` is an error)
- `npm run build` — production build into `dist/`
- `npm run preview` — serve the production build locally

There is no `test`, `typecheck`, or `tsc` script: do not run them. Source files are `.jsx`, not `.tsx`, even though `@types/react` is installed.

## Entrypoints and layout

- `index.html` -> `src/main.jsx` -> `src/App.jsx`
- `src/Components/` — CartBar, CartDrawer, DishCard, DishSearch, Header
- `src/data/menuData.js` — menu, categories, prices, and business info
- `src/Utils/search.js` — `normalizarTextoBusqueda`
- `src/Utils/whatsapp.js` — `enviarPedidoWhatsApp`, opens a `wa.me/` link in a new tab
- `src/index.css` — `@import "tailwindcss"` plus custom theme vars; no `tailwind.config.js` (Tailwind v4)

## Config an agent is likely to edit

Edit `src/data/menuData.js` to change the restaurant info: `INFO_LOCAL.telefonoWhatsApp` (country code, digits only, no `+`), `CATEGORIAS`, `PLATOS`, `NIVELES_PICANTE`, `SALSAS_EXTRA`. Images live in `src/assets/food/`.

## Order flow

Cart -> `enviarPedidoWhatsApp` -> `window.open(https://wa.me/<phone>?text=...)`. The app does not save orders; it only opens WhatsApp. Delivery address uses browser geolocation + OpenStreetMap, with a manual fallback.

## Gotchas

- `vite.config.js` sets `preview.allowedHosts: [".trycloudflare.com"]` — relevant if you tunnel the preview server.
- Geolocation and WhatsApp links may be blocked unless served over HTTPS or localhost.
- `dist/` and `node_modules` are gitignored; do not commit build output.
