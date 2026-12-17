# Functivo Phase 46 — PuzzleDetail Runtime Fix

## Root cause

`src/components/PuzzleDetail.tsx` read `content.title` and `content.prompt` while constructing contextual FAQs before `content` had been initialized. This triggered:

`ReferenceError: Cannot access 'content' before initialization`

## Applied fix

Moved:

```ts
const content = localizePuzzle(puzzle, locale);
```

above the `getContextualFaqs(...)` call. No puzzle behavior, content, routes, or other pages were removed or changed for this fix.

## Regression protection

Added a regression test in `tests/puzzles-seo.test.mts` that verifies localized puzzle content is initialized before contextual FAQ generation.

## Validation

- `npm test`: 279 passed, 0 failed.
- `npm run check:i18n`: passed for all 11 non-English locales; 3,033 keys per locale.
- Full Next.js build was not run because this source ZIP does not include `node_modules`. Install dependencies with `npm ci`, then run `npm run build` before deployment.
