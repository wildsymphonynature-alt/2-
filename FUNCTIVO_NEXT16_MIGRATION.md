# Functivo — Next.js 16 migration assessment

**Assessment date:** 12 December 2026  
**Current framework:** Next.js `14.2.15`  
**Current React:** `18.3.1`  
**Current TypeScript:** `5.5.4`  
**Target runtime:** Node.js `26.15.0` (LTS)  
**Stable Next.js target verified:** `16.5.1` (official Next.js documentation)

## Support status and release risk

The official Next.js support policy lists 16.x as Active LTS, 15.x as Maintenance LTS, and 14.x as unsupported. Next.js 15 security releases are currently extended through 31 January 2027. The project must leave Next.js 14 before another production release; the support status is a security and maintenance blocker, not a cosmetic version update.

Node.js `26.15.0` is listed by the Node.js project as an LTS release. The Next.js 16 minimum runtime is Node.js `20.9.0`; the project's Node 26 engine constraint meets that documented minimum, but this environment only runs Node.js `22.16.0`, so compatibility with Node 26 has not been demonstrated locally.

## Required upgrade order

The project's current major version is 14. The official upgrade guides document the 14-to-15 transition and the 15-to-16 transition separately. Use a controlled two-hop migration:

1. Move Next.js 14 to the latest stable Next.js 15 release and React 18 to React 19. Next.js 15 requires React/React DOM 19 and introduces asynchronous Request APIs, including `params`, `searchParams`, `cookies()`, `headers()`, and `draftMode()`.
2. Run the full verification and staging suite on that intermediate version. Next.js 15 is a temporary bridge only; it is not the final target.
3. Move the validated intermediate build to stable Next.js 16 and React 19.2, then regenerate the lockfile from npm. Next.js 16 removes synchronous access to the Request APIs and makes Turbopack the default for both development and production builds.
4. Validate the Cloudflare adapter against the exact Next.js 16 release before pinning OpenNext/Wrangler. Do not choose `@latest`, a canary, or an unverified alternative for production.

Do not edit `package-lock.json` by hand to simulate the upgrade. A release requires a clean `npm ci` from the regenerated lockfile.

## Source-level migration inventory

The following current-source findings were verified by scanning `src/app` and route modules:

- **15 page modules** currently declare route `params` as synchronous objects: `src/app/[locale]/[info]/page.tsx`, `src/app/[locale]/calculator-preview/[slug]/page.tsx`, `src/app/[locale]/calculators/[slug]/examples/[example]/page.tsx`, `src/app/[locale]/calculators/[slug]/guide/page.tsx`, `src/app/[locale]/calculators/[slug]/page.tsx`, `src/app/[locale]/calculators/page.tsx`, `src/app/[locale]/games/[slug]/page.tsx`, `src/app/[locale]/games/page.tsx`, `src/app/[locale]/how-it-works/page.tsx`, `src/app/[locale]/markets/[[...slug]]/page.tsx`, `src/app/[locale]/page.tsx`, `src/app/[locale]/puzzles/[slug]/page.tsx`, `src/app/[locale]/puzzles/page.tsx`, `src/app/[locale]/saved/page.tsx`, and `src/app/embed/[locale]/[slug]/page.tsx`.
- `src/app/[locale]/layout.tsx` also receives synchronous locale `params` and requires the async layout-prop migration.
- `src/app/[locale]/calculators/page.tsx` uses synchronous `searchParams` in its page component. The `searchParams` prop needs to be awaited before reading `category`.
- Keep `generateStaticParams` parent arguments synchronous where the Next.js contract specifies plain parent params. Do not mechanically convert every variable named `params`; migrate Page, Layout, metadata and route-time Request API consumers according to generated Next.js types.
- The only `next/headers` use found in the initial source was `src/lib/public-origin.ts`. It has now been removed entirely (see the canonical-origin hardening below); `headers()`, `cookies()` and `draftMode()` are no longer imported by project source.
- `src/app/sitemap.ts` exports a normal sitemap and does not use `generateSitemaps`; the async sitemap `id` change therefore does not currently apply.
- No `middleware.*` or `proxy.*` file exists in the source tree, so there is no middleware filename to migrate.
- `next.config.mjs` has redirects only and no custom `webpack` or `turbopack` configuration. The actual Next.js 16 Turbopack build still must be run.
- The app uses App Router and three route handlers. Their request URL parameters are read through `NextRequest.nextUrl.searchParams`; these are not the page `searchParams` prop.

## Cloudflare deployment compatibility

The project contains `open-next.config.ts` and `wrangler.jsonc`, but `@opennextjs/cloudflare` and `wrangler` are not pinned in the current `package.json`/`package-lock.json`. The deployment script correctly fails closed until these tools are pinned. Resolve the adapter version against the selected Next.js 16 release and Node 26 runtime, then run an actual Worker build and staging deployment. The repository's config files alone do not prove deployment compatibility.

## Verification requirements after npm access is restored

- Use Node.js `26.15.0` and the npm version shipped with that runtime.
- Apply the official 14-to-15 migration and then the 15-to-16 migration codemods, reviewing every diff rather than accepting mechanical edits blindly.
- Run `next typegen`, TypeScript, the full unit/integration suite, localization checks, and the production build after each hop.
- Check all dynamic `[locale]` pages and layouts, `generateMetadata`, the calculator category query, `generateStaticParams`, JSON-LD, sitemap, robots, game pages, puzzle pages, and all three API routes.
- Test Node 26, the selected Turbopack build, Cloudflare OpenNext Worker output, and a staging deployment before release.
- Run dependency audit and browser/device QA only after the exact lockfile has installed successfully.

## Work completed in this audit

- Pinned the requested Node runtime target in `.nvmrc`, `.node-version`, `package.json` engines, and the package-lock root metadata. The lockfile dependency graph was not manually rewritten.
- Replaced request-header-based canonical-origin inference with deterministic resolution from `NEXT_PUBLIC_SITE_URL` or documented hosting-provider environment variables. The resolver rejects credentials, paths, queries, fragments, and non-HTTP(S) schemes. This avoids trusting request-controlled `Host`/`X-Forwarded-Host` values and removes a request-time `headers()` dependency from the puzzle routes.
- Added five direct tests for canonical-origin precedence, hosting fallback, invalid candidate skipping, malformed-origin rejection, and the no-origin case.
- Existing environment validation continues to require a real HTTPS origin before production deployment.

## Environment blocker and release decision

A new `npm ping --fetch-retries=0 --fetch-timeout=10000` check still fails with `EAI_AGAIN` resolving `registry.npmjs.org`. The local npm cache contains no packages. Consequently, `npm ci`, Next/React migration, `next typegen`, TypeScript, framework build, dependency audit, and Cloudflare Worker build cannot be performed here.

**Decision:** the migration is prepared and the source inventory is documented, but Next.js remains `14.2.15` and React remains `18.3.1`. This project is **not release-ready** until a clean, internet-connected environment completes the staged upgrade and all required tests.

## Official references

- Next.js support policy: https://nextjs.org/support-policy
- Next.js 14 to 15 upgrade guide: https://nextjs.org/docs/app/guides/upgrading/version-15
- Next.js 15 to 16 upgrade guide: https://nextjs.org/docs/app/guides/upgrading/version-16
- Node.js release schedule: https://nodejs.org/en/about/previous-releases
- Node.js 26.15.0 release: https://nodejs.org/en/blog/release/v26.15.0
