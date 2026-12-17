# Functivo QR sharing update

## Placement
- Homepage: compact QR icon next to the theme (sun/moon) control; hidden below the `md` breakpoint so it does not appear on phones.
- Calculator pages: compact QR icon beside each calculator title, visible on phones, tablets, and desktop.
- Other pages: compact QR icon in the header for sharing that page.
- The long QR text button previously shown beside the popular-calculators heading has been removed.

## Popup and behavior
- The QR popup opens only after the icon is pressed.
- The QR encoder is dynamically imported only after opening the popup.
- The close button uses logical `insetInlineEnd`, and the dialog direction follows the current locale (RTL/LTR).
- Reopening the popup reads the latest URL, selected currency, and calculator form values.
- Calculator values and currency are encoded in the URL fragment, not sent to the server. When opened on another device, the calculator inputs and currency are restored and the result is recalculated.
- The QR encoder supports up to QR version 20 for longer calculator-state links.
- Tooltip, popup labels, and instructions are translated in all 12 supported locales.

## Validation
- `npm test`: 233 passed, 0 failed.
- `npm run check:i18n`: 12 locales passed, 2,680 keys per locale.
- Modified TS/TSX files passed TypeScript transpilation/syntax checks.
- A version-16 QR matrix was compared with the standard Python `qrcode` implementation and matched exactly.

A full Next.js production build and `tsc --noEmit` were not run because dependency installation did not complete in this environment. Run `npm ci`, `npm run typecheck`, and `npm run build` before deployment.

## QR popup visibility fix
- Dialog is centered and limited to a medium width (`390px` maximum), with a viewport-aware maximum height and internal scrolling on short screens.
- QR is rendered inside a fixed square responsive frame (up to `256 × 256px`) and the image uses `object-contain` so the entire code remains visible without clipping or stretching.
- The dialog frame no longer relies on a minimum-height QR placeholder that could make the visible code appear partial on constrained viewports.
- `tests/device-qr.test.mts` asserts the medium dialog width, viewport height constraint, square QR frame, and non-cropping image fit.
