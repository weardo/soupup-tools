# soupup tools (`tools.soupup.ai`)

**13 free, zero-upload, 100% offline phone & privacy tools** running entirely in your browser as a Progressive Web App (PWA) on Cloudflare Workers. Your files never leave your device — every library (`pdf-lib`, `pdf.js`, `jsQR`, `qrcode`, `JSZip`) is self-hosted locally with an offline Service Worker (`sw.js`).

Live site: **[https://tools.soupup.ai](https://tools.soupup.ai)**

## Tools Included (All with Live Preview Before Download)

1. **Photo & Exam Size** (`/photo-resizer`, `/upsc-photo-resizer`, `/ssc-photo-resizer`, `/ibps-photo-resizer`, `/passport-photo-50kb`) — Exact KB targeting (`15KB`, `20KB`, `50KB`, `100KB`, custom), interactive drag-to-crop, zoom, 90° rotation, Name & Date stamp bar, and signature white-bg cleaner.
2. **Hide Private Info & Strip GPS** (`/redact`) — Irreversible black-box & mosaic blur redaction for photos and multi-page PDFs (raster-flattened), plus JPEG EXIF/GPS detector and wiper.
3. **Offline PDF Helper** (`/pdf-tools`, `/aadhaar-pdf-unlock`) — Merge, unlock password-protected bank/e-Aadhaar PDFs, compress/split pages, and finger-sign PDFs with page thumbnail previews before saving.
4. **Remove Background** (`/bg-remove`) — Local flood-fill & global cutout with tap-to-sample color, strength slider, and 1-tap swap to transparent, pure white, passport blue, or custom color.
5. **Batch Image Converter** (`/convert`) — Unlimited JPG / PNG / WebP batch conversions with quality slider, optional max-width downscale, before/after KB previews, and ZIP download.
6. **Video & Audio Helper** (`/media-helper`) — Scrub & preview HD PNG video frames inline; extract, trim, auto-normalize, and preview WAV audio locally.
7. **Reels & Carousel Splitter** (`/carousel`) — Interactive panorama framing canvas with live seam cut-guides, drag-to-pan, zoom, pixel-exact `1080×1350` / `1080×1080` slide export + Reels/Shorts/TikTok safe-zone overlay checker.
8. **Voice Silence Cutter & Live Mic Meter** (`/audio-dsp`) — Automatic dead-air remover with blue/red waveform & playable preview, plus real-time offline loudness & pitch tuner.
9. **Clean Screen Recorder** (`/recorder`) — Zero-watermark local screen recorder with raw or studio rounded-padding backdrops and optional microphone voice.
10. **GST & UPI Bill Invoice Maker** (`/invoice`) — Live paper invoice preview with CGST/SGST auto-split, embedded scannable UPI QR, local shop memory (`localStorage`), PDF export, and WhatsApp bill text copy.
11. **Seller Profit Calculator** (`/seller-calc`) — Offline net profit & margin simulator for Amazon IN, Flipkart, Meesho, and Etsy (commission, closing, shipping, 18% fee GST, product GST, RTO return drain).
12. **Safe QR & UPI Tool** (`/qr`) — Permanent offline QR generator (Link, UPI with optional amount, Wi-Fi, Text; PNG/SVG) and phishing-aware QR/UPI scanner.
13. **CSV & JSON Explorer** (`/data-explorer`) — Instant client-side search, column filter, live table preview, and filtered CSV/JSON export.

## Local Development & Deploy

```bash
npm install
npx wrangler dev
npx wrangler deploy
```

## License

MIT © 2026 SoupUp AI
