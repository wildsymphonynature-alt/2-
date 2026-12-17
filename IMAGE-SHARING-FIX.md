# Puzzle image delivery — static previews + browser-generated 4K

This version does not depend on a Next.js image API route for puzzle preview or download.

## Social previews

- 1,200 real JPEG previews are included under `public/puzzle-share/{locale}/{slug}.jpg`.
- Each image is 1200×630 and contains the localized title, puzzle text, numeric expression, Functivo branding, and the direct puzzle path.
- The puzzle page metadata references that static JPG for Open Graph and Twitter cards.
- The metadata origin is read from `NEXT_PUBLIC_SITE_URL`, or derived from `Host` / `X-Forwarded-Host` when the server receives the request.

## 4K downloads and direct image sharing

- The page draws the 3840×2160 PNG in the visitor's browser using Canvas.
- The first click prepares the PNG. A second, direct user click saves or shares the prepared file; this avoids browsers blocking downloads initiated after a long asynchronous render.
- On devices that support file sharing, the generated PNG can be sent via the native share sheet. Otherwise the browser downloads the PNG.
- The on-page preview uses the already generated static JPG directly; it does not wait for JavaScript or Canvas.

## Deployment checklist

1. Deploy the complete project, including the `public/puzzle-share` directory. It must contain 12 locale folders, each with 100 JPG files.
2. Configure `NEXT_PUBLIC_SITE_URL=https://your-real-domain.com` in the hosting environment. This is recommended for canonical metadata and sitemap URLs; request-host detection is used as a fallback for social image URLs.
3. Rebuild and redeploy the application.
4. Open `/puzzle-share/ar/mental-next-number-01.jpg` directly. It must display a 1200×630 JPEG.
5. Open a puzzle page and press **Download 4K image** once to prepare it. When the ready message appears, press **Save 4K image** to download `functivo-{slug}-4k.png` at 3840×2160.

Social crawlers cache previews. After deployment, refresh the exact puzzle URL in the relevant platform debugger/scraper so it fetches the updated Open Graph image. The preview image URL is a static public JPG, not a Next.js API route.

## Browser behavior

The first click on a 4K action builds the file and changes the save button to **Save 4K image**. A second click performs the actual download/share as a direct user gesture. A separate **Download JPG preview** link is always available as a no-Canvas fallback. Social-network share buttons publish the exact puzzle URL; the network reads the static Open Graph JPG from that page.
