# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Crypto Dash is a React 19 + Vite single-page app that browses cryptocurrency data from the public [CoinGecko API](https://www.coingecko.com/). No backend — the browser calls CoinGecko directly.

## Commands

```bash
npm install      # install dependencies
npm run dev      # start Vite dev server (default http://localhost:5173)
npm run build    # production build to dist/
npm run preview  # serve the production build locally
npm run lint     # run ESLint over **/*.{js,jsx}
```

There is no test framework configured.

## Required environment

The app reads two Vite env vars at build/runtime from `.env` (already present locally, git-ignored). Both are **required** — without them `fetch` calls hit `undefined` URLs and every page shows a fetch error:

- `VITE_COINS_API_URL` — markets-list endpoint, **includes the `?vs_currency=usd` query string** (App.jsx appends `&order=...&per_page=...`).
- `VITE_COIN_API_URL` — base `coins` endpoint with **no** query string (coin-details and CoinChart append `/${id}` and `/${id}/market_chart`).

Vite only exposes vars prefixed with `VITE_`; changing `.env` requires restarting the dev server.

## Architecture

**Provider/routing nesting is set up in `main.jsx`**: `<BrowserRouter>` → `<CryptoProvider>` → `<App />`. `App.jsx` is now just `<Header />` plus the `<Routes>` (`/`, `/about`, `/coin/:id`, `*`) — it owns no state. `react-router` v7 is imported from the `react-router` package directly (not `react-router-dom`).

**The coins-list state lives in a single React Context (`src/context/CryptoContext.jsx`), not in `App.jsx`.** `CryptoProvider` owns `coins`, `loading`, `error`, `limit`, `filter`, and `sortBy` (plus their setters) and the markets `fetch`; everything is consumed through the `useCrypto()` hook rather than props. The control components (`FilterInput`, `LimitSelector`, `SortSelector`) and `HomePage` each call `useCrypto()` directly — there is no prop-drilling. Key consequence: the fetch in the provider only re-runs when `limit` changes (`useEffect` dep is `[limit]`). `coin-details.jsx` and `CoinChart` are *outside* this context — they fetch their own data with local `useState`/`useEffect`.

**Filtering and sorting are client-side, not API-driven.** The markets request always hard-codes `order=market_cap_desc`; `HomePage` reads `coins`/`filter`/`sortBy` from `useCrypto()`, then re-filters (by name/symbol) and re-sorts the in-memory array. Changing the filter or sort dropdown does *not* trigger a refetch — only `limit` does.

**Two different CoinGecko response shapes** — easy to confuse:
- Markets list (`/coins/markets`, used by `App.jsx` → `CoinCard`) returns *flat* objects: `coin.current_price`, `coin.market_cap`, `coin.image`.
- Single coin (`/coins/{id}`, used by `coin-details.jsx`) returns *nested* objects: `coin.market_data.current_price.usd`, `coin.image.large`, `coin.description.en`, `coin.links.*`.

**`CoinChart`** is self-contained: it takes a `coinId` prop and independently fetches `/coins/{id}/market_chart?vs_currency=usd&days=7`, transforms `data.prices` (`[timestamp, price]` pairs) into `{x, y}` points, and renders a Chart.js time-series line. Chart.js components/scales are registered via `ChartJS.register(...)` at module load, with the `chartjs-adapter-date-fns` adapter providing the time-axis support.

## Conventions

- Components live in `src/components/`, route-level views in `src/pages/`, shared state in `src/context/`. Pages are lowercase filenames; components and context providers are PascalCase.
- ESLint flat config (`eslint.config.js`); `no-unused-vars` ignores identifiers matching `^[A-Z_]` (constants/components).
