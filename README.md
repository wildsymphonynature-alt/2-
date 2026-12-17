# Functivo


## Functivo Brain Arena: player progression and online play

The arcade now records completed rounds for all 21 currently published standalone game pages. Guest progression and personal best scores are stored locally; when a player signs in, XP, completed-game totals and achievement badges are synchronized to the account across devices. The online panel adds Supabase Auth accounts, a per-game global leaderboard, invite links and asynchronous score challenges between two registered players.

### Enable online accounts and competitions

1. Create a Supabase project and open its SQL Editor.
2. Run `supabase/migrations/202612040001_arcade_online.sql` in the SQL Editor.
3. Copy the project URL and its **publishable** key. Do not use or expose a `service_role` key.
4. Add `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` to `.env.local` for local development. In production, add them under **Cloudflare Dashboard → Workers & Pages → functivo-calculators → Settings → Variables and Secrets**. Use the project URL and publishable key only; never use `service_role`.
5. Save the production variables and redeploy the Worker. The deployment script passes `--keep-vars` so dashboard-managed variables are preserved. For Workers Builds, also configure any required build-time variables under Build variables and secrets.
6. Configure the Supabase Auth email provider and allowed redirect/site URLs for your domain.

The API stores Supabase access and refresh tokens in HttpOnly cookies and calls Supabase from server routes. Score tables are not directly readable through the public REST API; the public leaderboard is exposed through a restricted database function. The SQL migration enables row-level security and grants only the required operations.

**Competition model:** challenges are asynchronous score duels. One player creates an invitation, a second account joins, and each player submits a completed run; the server compares scores and duration. This release does not synchronize a live chess board or simultaneous in-game moves. Client-reported score values are bounded and rate-limited, but are not cryptographically verified against every move, so the leaderboard should not be treated as cheat-proof or used for cash prizes.

Without the Supabase variables, all solo games and local progression remain available; the online panel shows setup instructions and does not block gameplay.

Run locally: install Node.js `22.16.0` or newer (Node.js `26.15.0` remains the repository-pinned preferred version in `.nvmrc` and `.node-version`), then run `npm ci && npm run dev`. On Windows, extract the ZIP and double-click `START-WINDOWS.bat`; it installs missing dependencies and opens the browser after the local server is ready. The initial dependency install requires internet access.

**Framework support notice:** this source snapshot still uses Next.js `14.2.15` and React `18.3.1`. Next.js 14 is outside the official support window. Do not deploy this snapshot as a production release until the documented Next.js 16 / React migration in `FUNCTIVO_NEXT16_MIGRATION.md` is completed and the clean production build passes.

## Languages

The main site includes English, Arabic, Spanish, French, German, Hindi, Japanese, Turkish, Simplified Chinese and Russian, plus two Portuguese regional editions:

- `/pt` — Brazilian Portuguese (`pt-BR`).
- `/pt-pt` — European Portuguese (`pt-PT`), also used as the European-standard edition for other Portuguese regional browser tags.

The root language redirect respects the order of the browser's preferred languages. Brazilian Portuguese tags (`pt-BR`) select `/pt`; Portugal and other regional Portuguese tags select `/pt-pt`; a generic `pt` tag remains on `/pt` for backward compatibility. Visitors can always change the language manually. Hindi is available at `/hi` (`hi-IN`) with native-script labels and system Devanagari fonts. Japanese is available at `/ja` (`ja-JP`) and is fully localized across calculators, formulas, worked examples, games, legal pages and metadata. All 11 non-English editions currently contain the complete 3,312-key translation dictionary.

To add a language: create a complete JSON dictionary in `src/i18n/locales`, register it in `src/i18n/index.ts` and `src/i18n/routing.ts`, and add a flag where appropriate. Run `npm run check:i18n` and `npm test` before committing.


## Currency & Forex Calculators (Phase 60)

The currency category now contains 12 published calculators: fiat currency conversion, crypto conversion, multi-currency comparison, exchange-rate and inverse-rate lookup, exchange fees, international transfers, travel currency budgeting, forex pip value, forex profit/loss, forex position sizing, forex margin and spread cost. The nine new tools have dedicated routes, calculator UI mappings, icons, localized names/descriptions/formulas in all 12 locales, and crawlable worked examples. The Pip calculator is grouped with the currency tools rather than the general finance category.

Fiat reference rates are fetched from Frankfurter v2 (`/v2/rates?base=USD`) together with its dedicated `/v2/currencies` catalogue. The catalogue is used as an allow-list so non-fiat assets (including metals and crypto) cannot leak into the fiat selector. Each currency retains its own observation date; rates older than five days, future-dated values, invalid rows, or responses without a valid currency catalogue are rejected. The site labels the values as indicative reference rates, not executable bank, remittance, or trading quotes. Provider and underlying source terms apply; review https://frankfurter.dev/license/ before changing the delivery model or redistributing data. The crypto converter continues to use its separate Coinbase source. Live API reachability could not be verified from the QA environment, so the app is designed to show rates as unavailable rather than silently trust stale data. See [Phase 60 — Currency Calculators (Arabic)](docs/PHASE-60-CURRENCY-CALCULATORS-UPDATE-AR.md) and [the browser QA report](docs/PHASE-60-CURRENCY-CALCULATORS-BROWSER-QA-AR.md).

Forex calculations expose their assumptions (contract units, pip size, quote-to-account conversion, leverage and transaction costs). They are calculation aids, not trading recommendations or broker execution estimates.

## Travel Calculators (Phase 61)

A dedicated **Travel Calculators** category adds 20 tools: flight duration across time zones, flight connection buffer, passport validity, visa stay duration, hotel comparison, car-rental cost, EV charging trip estimate, road toll cost, road-trip fuel stops, baggage weight, luggage dimensions, excess baggage fees, flight sleep planning, jet-lag schedule adjustment, eSIM data planning, roaming cost comparison, plug and voltage checking, travel carbon estimates, transport comparison and customs-duty estimation. Each tool has its own registry slug and SVG icon, localized name, description, formula and input/result labels in all 12 locales, a calculator page, and a worked-example SEO page. Calculations run locally from visitor-entered assumptions; no travel, passport, visa, customs, airline, roaming or charging-station API is implied. See [Phase 61 — Travel Calculators (Arabic)](docs/PHASE-61-TRAVEL-CALCULATORS-AR.md) for formulas, examples and limitations.

Travel rules and prices vary by citizenship, destination, airline, carrier and date. Passport and visa limits, customs rates, baggage fees, tolls, rental quotes, roaming rates and hotel prices must be entered by the visitor and verified with the relevant official authority or provider. Connection, EV charging, fuel-stop, jet-lag and carbon outputs are estimates, not live route guidance, booking confirmation, medical advice or certified emissions reporting.

## Practical Calculators (Phase 53)

A dedicated **Practical Calculators** category adds 20 distinct tools: progressive income-tax estimator, rent-vs-buy comparison, mortgage affordability, debt-to-income ratio, emergency-fund planner, refinance comparison, extra loan-payment savings, commission calculator, vehicle depreciation, business-day counter, time-zone converter, speed/distance/time solver, download-time estimator, dimensional shipping weight, recipe scaler, cooking volume/mass conversion, concrete volume, tile quantity, flooring packs and swimming-pool volume. Each has a unique registry slug, a custom SVG icon, its own calculator route, localized field and result labels in all 12 locales, unit notes and a worked-example page. The calculations are deterministic and run locally in the browser.

The practical calculators use configurable or approximate assumptions where local rules differ. Income-tax bands are user-entered estimates, not official tax tables. Finance outputs are estimates rather than credit approval or financial advice. Shipping divisors vary by carrier; cooking volume-to-mass conversion uses approximate ingredient density; construction and pool calculations depend on the dimensions, waste factors and average depth supplied. See [Phase 53 — Practical Calculators (Arabic)](docs/PHASE-53-PRACTICAL-CALCULATORS-AR.md) for formulas and limitations.


## Cross-device QR sharing

The localized homepage header includes a compact QR icon immediately beside the light/dark theme toggle. The icon uses the same 40px control size as the neighboring header buttons; the previous wide floating banner has been removed. It opens an accessible popup only after the visitor taps the icon. The QR generator (`src/lib/qr-code.ts`) is dynamically imported at that moment, creates the SVG locally in the browser, and embeds the current page URL without sending it to a third-party QR service. Reopening the popup reads the latest URL; route/language changes while it is open refresh the code. The popup close button uses logical `inset-inline-end` placement and follows the locale direction in both RTL and LTR. The QR icon is mounted in the header only on the localized homepage, not on calculator or other pages. QR instructions, errors and copy-link actions are localized in all 12 current editions.

## Development checks

- `npm test` — unit and integration tests.
- `npm run check:i18n` — checks missing/extra/empty keys, placeholders and formatting across all locales.
- `npm run typecheck` — TypeScript validation (requires installed dependencies).
- `npm run build` — production build (requires installed dependencies).

Latest homepage discovery work: [Phase 51 — Larger calculator previews with touch and mobile support](docs/PHASE-51-CALCULATOR-PREVIEW-RESPONSIVE-AR.md), building on [Phase 50 — Expandable calculator categories and a separate calculator catalogue](docs/PHASE-50-HOMEPAGE-CATEGORY-EXPLORER-AR.md). Calculator previews open beside names on wide screens and through an eye button on touch screens; tapping the preview opens that calculator. Category cards remain in place, and the full searchable catalogue is available at `/[locale]/calculators`. The registry now has 197 published entries across those categories, including 20 practical calculators added in Phase 53, 9 additional currency and forex tools added in Phase 60, 20 dedicated travel calculators added in Phase 61, and 12 trending calculators added in Phase 84.


Previous security work: [Phase 47 — Arcade API mutation hardening](docs/PHASE-47-ARCADE-API-CSRF-HARDENING-AR.md).

Calculator registry: `src/calculators/registry.ts`.
Ads configuration: `src/config/ads.ts`.

## Market feature status

The global market ticker and public market directory/detail pages were intentionally removed in Phase 44. Historical market data utilities are retained only where still required by existing calculator workflows. The standalone Gold Value calculator and its dedicated `/api/gold/quote` endpoint remain available; old localized market URLs redirect to the localized homepage. See [docs/PHASE-44-REMOVE-MARKET-TICKER.md](docs/PHASE-44-REMOVE-MARKET-TICKER.md) for the exact scope and compatibility behavior.

## Search-intent calculation pages

The site currently includes 218 worked-example pages covering all 197 published registry entries (194 calculator tools and 3 game entries). Each page has a stable URL under `/[locale]/calculators/[slug]/examples/[example]`, a worked input set, calculation/formula, result or live market quote, links back to the calculator and guide, metadata, structured data, and language alternates. The current set produces 2,232 localized page URLs across all 12 supported locales. Popular examples are also linked from each calculator page.

Puzzle pages include 1,200 localized static JPEG social-preview cards (1200×630) for Open Graph/Twitter, plus browser-generated downloadable 4K UHD PNGs (3840×2160) that do not depend on an image API route, branded share icons for WhatsApp, Facebook, X, Telegram, LinkedIn, Pinterest, Reddit, Threads, Bluesky, Instagram, TikTok and email, plus the native device share sheet. The generated image carries the puzzle prompt, Functivo branding, and the exact puzzle URL. Instagram and TikTok use image sharing/download because their web share intents do not provide a universal prefilled post URL; include the visible URL in the caption. Arabic cards pre-shape Arabic glyphs for the LTR image renderer and request a Noto Sans Arabic subset at runtime with a built-in font fallback. Social preview metadata requires the canonical `NEXT_PUBLIC_SITE_URL` to be configured before deployment.


Before deploying, set `NEXT_PUBLIC_SITE_URL` to the canonical public origin (for example, `https://your-domain.com`) in the hosting provider's environment settings. This enables canonical/hreflang URLs and populates `sitemap.xml`; without it, the sitemap intentionally returns no absolute URLs. Submit `https://your-domain.com/sitemap.xml` in Google Search Console after deployment. Indexing and search traffic are determined by search engines and are not guaranteed by creating these pages. Run `npm run check:release-env` to validate the production domain and optional server-side integrations before deployment; see `docs/DEPLOYMENT-ENVIRONMENT.md`.


## Site-wide FAQs

Every regular localized content page renders a localized FAQ section with at least eight question-and-answer pairs. The first answer is contextualized with the current page title and description; the remaining questions cover usage, free access, responsive support, direct sharing, language selection, result assumptions and local data handling. This shared section is part of the locale layout, so it is present on home, calculator, guide, calculation-example, puzzle, game, saved-results and information pages. Compact calculator embed routes intentionally omit the FAQ so they remain suitable for iframe placement.

## Daily return experience

The separate `/[locale]/games` daily-math-question experience is deterministic for the visitor's local calendar date, allows up to three attempts, and awards 10 points for a correct answer once per player per day. Its player profiles, points, streaks and mini-leaderboard remain in browser `localStorage` (`fx-daily-players`, `fx-daily-active-player`). This is distinct from the Brain Arena catalog of 21 standalone games, whose per-game global leaderboards and account progression use the Supabase integration described above.

Calculator favorites are stored in `fx-favorites` and can be managed from the Favorites tab on `/[locale]/saved`. Saved calculation snapshots remain in `fx-saved`; users can select two snapshots from the same calculator and compare the visible result fields. All of these features work locally without sending calculator inputs or player profile details to a server. Clearing browser site data removes local profiles, favorites and saved results.

## Math Puzzles and standalone SEO pages

The main navigation includes a separate Math Puzzles section (`/[locale]/puzzles`) with 100 stable, individually shareable puzzle pages under `/{locale}/puzzles/[slug]`. The catalog is split into mental arithmetic, finance puzzles, and scientific logic. Each page has a localized title and prompt, a left-to-right math expression for RTL pages, an interactive answer check, hint, solution/explanation, a related calculator link, a next-puzzle link, a self-canonical URL plus reciprocal `hreflang` alternates for all 12 locales and `x-default` (when the site URL is configured), and structured WebPage/BreadcrumbList data. Each puzzle detail page offers both previous- and next-puzzle navigation with a direct link back to the puzzle directory. The listing filters and reveals more puzzles client-side; internal navigation uses Next.js links rather than full page reloads.

There are 12 puzzle locale editions: English, Arabic, Spanish, French, German, Brazilian Portuguese, European Portuguese, Turkish, Simplified Chinese, Russian, Hindi, and Japanese. This produces 1,200 locale-specific puzzle URLs. The homepage daily puzzle teaser links directly to that day's shareable puzzle page and displays a countdown to the next local day.

The source catalog and localized puzzle copy live in `src/lib/puzzles.ts` and `src/lib/puzzle-locales.ts`. Add puzzle variants there, keep slugs stable, and run `npm test` plus `npm run check:i18n` before deployment. Puzzle pages are included in `sitemap.xml` alongside the existing site routes.

## Cloudflare deployment

This project uses Next.js App Router and dynamic API route handlers. For a full deployment on Cloudflare, use Cloudflare Workers with the OpenNext adapter rather than uploading the source ZIP as static Pages assets. The project includes `open-next.config.ts`, `wrangler.jsonc`, and `DEPLOY-CLOUDFLARE-WORKERS.bat`. Run that batch file on Windows with Node.js 26 LTS (26.15.0 recommended) and an internet connection. It will refuse to install unpinned `@latest` packages: the OpenNext adapter and Wrangler must first be added to both dependency files at reviewed compatible versions. Cloudflare now recommends vinext for new Workers applications, while existing OpenNext apps should maintain their current adapter and evaluate migration when compatibility permits; see `FUNCTIVO_NEXT16_MIGRATION.md`. For local preview, extract the ZIP and run `START-WINDOWS.bat` (Node.js 22.16.0 or newer; 26.15.0 remains preferred). See `START-HERE-AR.md` for Arabic instructions.

## Playable Brain Arena (12 locales)

Functivo includes an interactive game hub at `/{locale}/games` and 21 standalone localized game pages at `/{locale}/games/{slug}`:

- **Sudoku** — daily deterministic boards, four difficulty levels, conflict checking, hints, timer, best-time tracking and keyboard entry.
- **2048** — seeded boards for shareable sessions, keyboard and touch/swipe controls, score and best score, undo, and localized directional controls.
- **Minesweeper** — beginner/intermediate/expert boards, flags, safe first reveal, flood-fill, timer, and share links that reproduce the selected daily board and first reveal.
- **Number Sequences** — daily and practice challenges using arithmetic, geometric, square, triangular and Fibonacci patterns, with localized answer entry and hints.
- **Make 24**, **Math Sprint**, **Soccer Penalty**, and **Daily Puzzle** — timed arithmetic, number challenges, penalty shootouts, and a daily sequence puzzle.
- **Basketball Shootout**, **Eight Ball Pool**, and **Table Tennis Rally** — interactive sports games. Table Tennis Rally uses a Three.js 3D arena with animated player characters, rackets, a moving ball, touch/pointer/keyboard controls and locally saved preferences.
- **Chess**, **Word Guess**, **15 Puzzle**, **Memory Match**, **Tic-Tac-Toe**, and **Tower of Hanoi** — board strategy, vocabulary, sliding tiles, memory, two-player noughts-and-crosses and disk puzzles.
- **Mini Crossword**, **Mahjong Match**, **Color Match**, and **Logic IQ Quiz** — short word, tile-matching, attention and reasoning games. Mahjong Match is a simplified pair-matching variant; Logic IQ Quiz is not a standardized IQ test.

The game catalog, controls, instructions, status messages, accessibility labels and FAQs are localized across all 12 site locales: English, Arabic, Spanish, French, German, Brazilian Portuguese, European Portuguese, Turkish, Simplified Chinese, Russian, Hindi and Japanese. Grids and mathematical input areas preserve left-to-right number order inside right-to-left Arabic/Hebrew-style page layouts. Each game has optimized original cover artwork and 1200×630 JPEG social preview artwork. Individual game pages include localized metadata, canonical/hreflang alternates, VideoGame/FAQPage/BreadcrumbList structured data and sitemap entries. Twenty-one games across 12 locales produce 252 localized game-page URLs. The retired Tennis Rally game is no longer in the registry; the 3D Table Tennis Rally remains available.

The game engines are isolated in `src/lib/arcade-games.ts` and can be tested without rendering React. Run `npm test` and `npm run check:i18n` after changing game logic or translations. Best scores for each game remain on the device; account XP, completed-run totals and public best-score rankings are synchronized through the optional Supabase service.

### Legacy World Cricket League component (not in the active public game catalog)

The repository retains the Phase 76 `CricketPowerplayGame` implementation and its tests, but it is not registered in `src/lib/arcade-registry.ts` and is not mapped by `ArcadeGameClient`. It therefore does not currently produce a public `/games/cricket-powerplay` page. Do not advertise it as an active public game until it is deliberately integrated, localized, and tested end to end. Its canvas scene is a pseudo-3D perspective render, not a Three.js/GLB skeletal simulation. See `PHASE-76-CRICKET-LEAGUE-AR.md` for the legacy implementation record.

## Phase 59 — Image tools section removal

The complete image-tools section was removed from the application routes, navigation, sitemap, implementation, and locale dictionaries. Calculator, games, puzzles, markets, account features, shared privacy pages, and the rest of the site remain in place.

## Phase 62 – Calculator hover preview

The calculator previews on the homepage now use a responsive 16:9 landscape frame. The real calculator is rendered at a 960×540 desktop viewport and scaled to the available card width. A dark animated skeleton stays visible until the iframe has loaded and the frame has been measured, preventing the previous white flash. Preview pages are prefetched when a visitor hovers or focuses a calculator, and the entrance/exit transitions are shorter and smoother. See `docs/PHASE-62-CALCULATOR-HOVER-PREVIEW-AR.md` for the Arabic implementation notes and validation results.

## المرحلة 63 – تسريع فتح الصفحات

أضيف تجهيز للروابط عند المرور أو التركيز أو اللمس، وشريط تقدم علوي خفيف، وانتقال صفحات قصير، وهياكل تحميل عامة وخاصة بالحاسبات. التفاصيل في `docs/PHASE-63-FAST-NAVIGATION-AR.md`.

## Phase 84 — Trending Calculators

Added a localized **Trending Calculators** category inside the existing calculator catalogue with 12 new, non-duplicate tools: tax refund, calorie deficit, one-rep max, weekly work hours, overtime pay, aspect ratio, body surface area, golf handicap estimate, pet age, credit utilization, price per unit, and 401(k) calculator. Every tool has its own registered icon, calculator route, localized formula/fields/results/guide in all 12 locales, and a crawlable worked example. All calculations run locally in the browser. See `docs/PHASE-84-TRENDING-CALCULATORS-AR.md` for formulas, assumptions, caveats and QA details.
