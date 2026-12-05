# MediaSaver

**Save the media you are allowed to keep.**

MediaSaver is a personal media-saving web app for Android phones and desktop browsers. Version 1 runs entirely in the browser: it validates URLs, detects platforms honestly, processes **direct public media file links** when CORS permits, and keeps a local history in `localStorage`.

MediaSaver does **not** bypass DRM, authentication, or platform download restrictions. YouTube, Instagram, Facebook, X, TikTok, and Vimeo are **detected only**—use each platform’s official export or save features when you are allowed to keep a copy.

## Features (v1)

- Mobile-first dashboard with light/dark/system theme
- URL validation (blocks `javascript:`, `data:`, local/private hosts, embedded credentials)
- Platform badges with honest support status
- Direct media links (`.mp4`, `.webm`, `.mp3`, etc.) with real browser metadata when available
- Download with progress when `Content-Length` is exposed; fallback link download
- Web Share API where supported
- localStorage history (processed vs downloaded) — never stores files
- Installable PWA manifest
- Provider architecture ready for future official API integrations

## Folder structure

```
src/
  app/                 # Next.js App Router (layout, page, globals)
  components/          # UI components
  hooks/               # useTheme, useDownloadHistory
  lib/
    providers/         # MediaProvider registry (direct + stubs)
    platforms.ts       # Platform detection
    validators.ts      # URL safety validation
    history.ts         # localStorage helpers
    download.ts        # Browser download helper
public/
  manifest.webmanifest
  icon.svg
```

## Dependencies

- **next**, **react**, **react-dom** — app framework
- **tailwindcss** — styling
- **lucide-react** — icons
- **zod** — URL input schema
- **vitest** — unit tests (validators & platform detection)

## Commands

```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck    # tsc --noEmit
npm run lint         # ESLint
npm run test         # Vitest
npm run build        # Production build
npm run start        # Serve production build
```

## Deploy free (e.g. Vercel)

1. Push this repository to GitHub.
2. In [Vercel](https://vercel.com), **Import** the repo.
3. Framework preset: **Next.js** (defaults are fine).
4. Deploy — open the URL on your Android phone and use **Add to Home screen** for an app-like shortcut (PWA manifest included).

No paid services or backend are required for v1.

## Security note (future backend)

If you add a server-side fetch or proxy later, protect against:

- **SSRF** — block private/link-local/metadata IPs and restrict outbound schemes/ports
- **Redirects** — cap redirect chains and re-validate each hop
- **Size limits** — enforce max download bytes and timeouts
- **Resource exhaustion** — rate limits and concurrency caps per user/IP

v1 performs **no server-side URL fetching** and exposes **no proxy endpoint**.

## Official platform references

- [YouTube Premium offline](https://support.google.com/youtube/answer/10542581)
- [Instagram — Download your information](https://help.instagram.com/181231772500920)
- [Facebook — Download your information](https://www.facebook.com/dyi)
- [TikTok — Saving videos](https://support.tiktok.com/en/using-tiktok/exploring-videos/saving-videos)
- [X — Download your archive](https://help.x.com/en/managing-your-account/how-to-download-your-x-archive)
- [Vimeo — Download when enabled](https://help.vimeo.com/hc/en-us/articles/12426200053905-How-do-I-download-a-video)

## Sample direct URL for testing

Google’s public sample (CORS-friendly):

`https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4`