# soupup tools (`tools.soupup.ai`)

**29 free, zero-upload, 100% offline phone, emergency & creator AI tools** running as an ultra-fast Progressive Web App (PWA) on Cloudflare Workers with full per-route SSR SEO HTML + `WebApplication` / `FAQPage` JSON-LD.

- Live site: **[https://tools.soupup.ai](https://tools.soupup.ai)**
- Zero uploads: every non-AI tool runs 100% offline with bundled local libraries; optional browser-AI models (Whisper-tiny, Tesseract.js OCR, all-MiniLM-L6-v2) lazy-load **only after user click** and cache locally so first paint stays < 20 KB.

## 29 Offline Tools Included

### 🚨 Emergency & Browser-AI (Lazy-Loaded On Click)
1. **Emergency SOS & Medical Card** (`/medical-card`) — 1080×2400 phone lock-screen SOS wallpaper + printable A4 wallet card PDF with embedded offline ICE QR.
2. **Offline Prescription & ID OCR** (`/ocr`) — Tesseract.js in-browser image-to-text with interactive crop selection (English, Hindi, Nepali, Spanish).
3. **Auto-Captions & Whisper Studio** (`/transcribe`, `/auto-captions`) — Quantized Whisper-tiny speech-to-text + **12 trending Reels/Shorts caption styles** (Hormozi Bold, MrBeast Pop, Yellow Highlight, Karaoke Green, Neon Cyber, Dark Glass Pill, Netflix Cinema, Editorial Serif, Viral Hook Red, Soft Aesthetic, Retro VHS Mono, Desi Meme Fire) with `.SRT`, styled `.ASS`, and `.TXT` export.
4. **Offline PDF & First-Aid Manual Q&A** (`/doc-search`) — Local chunked citation search across up to 150 PDF pages + optional 23 MB `all-MiniLM-L6-v2` semantic AI.

### 🎬 Creator Audio, Video & Green Screen Studio
5. **Audio Noise Cleaner & Voice Enhancer** (`/audio-clean`, `/noise-cleaner`) — Fan/AC rumble cut, vocal clarity EQ, noise gate, compressor & loudness boost with Before/After A-B preview.
6. **Green Screen Chroma-Key Compositor** (`/chroma-key`) — Auto key-color detection, green spill cleanup, custom backdrops, PNG frame & WebM export (built for `greenscreen.soupup.ai` clips).
7. **Voice Silence Remover & Live Mic Meter** (`/audio-dsp`) — Blue/red waveform dead-air cutter + real-time loudness/pitch tuner.
8. **Reels Safe-Zone & Seamless Carousel Splitter** (`/carousel`) — Interactive panorama seam-framing canvas + 9:16 Reels/Shorts/TikTok danger-zone checker.
9. **Video & Audio Helper** (`/media-helper`) — Native HD PNG frame capture & trim/normalize WAV extraction.
10. **Clean Screen Recorder** (`/recorder`) — Zero-watermark local screen recorder with Ocean/Sunset studio padding.
11. **Background Remover** (`/bg-remove`) — Edge flood-fill / global cutout + 1-tap Transparent, Pure White, Passport Light Blue, or custom color swap.
12. **Batch Image Converter** (`/convert`) — Unlimited JPG/PNG/WebP conversion + optional max-width downscale + ZIP.

### 🛡️ Documents & Privacy
13. **Photo & Exam Size** (`/photo-resizer`, `/upsc-photo-resizer`, `/ssc-photo-resizer`, `/ibps-photo-resizer`, `/passport-photo-50kb`) — Exact KB targeting, drag-to-crop, zoom, 90° rotate, Name & Date stamp, signature white-bg cleaner.
14. **Hide Private Info & Strip GPS** (`/redact`) — Irreversible black-box / mosaic blur on photos & flattened PDFs + JPEG EXIF/GPS wiper.
15. **Offline PDF Helper** (`/pdf-tools`, `/aadhaar-pdf-unlock`) — Unlock password-protected bank/e-Aadhaar PDFs, merge, compress/split, and finger-sign with page thumbnail previews.
16. **Password & Passphrase Generator** (`/password-generator`) — Web Crypto CSPRNG local random passwords & passphrases with entropy meter.
17. **Private Offline Notepad** (`/notepad`) — Auto-saving local multi-note scratchpad with word/read-time stats & `.txt` export.

### 🧮 Calculators & Dates (India + Nepal + Global)
18. **Bikram Sambat (BS) ↔ AD Date Converter** (`/date-converter`) — 2000–2090 BS calendar table, days between dates, and date +/- N days.
19. **NEPSE & NSE/BSE Share Calculator** (`/share-calculator`, `/nepse-calculator`) — Tiered NEPSE broker slabs, SEBON 0.015%, DP Rs 25, WACC, 5%/7.5% CGT + India delivery charges.
20. **EMI & Loan Calculator** (`/emi-calculator`) — INR/NPR/USD EMI, prepayment savings & yearly/monthly amortisation CSV export.
21. **Salary & Income Tax Calculator** (`/salary-tax`) — Nepal FY 2082/83 (Single/Couple, SSF/PF/CIT) + India FY 2025–26 (New vs Old Regime).
22. **GPA & CGPA Calculator** (`/gpa-calculator`) — 4.0 (TU/KU/PU/US) & 10.0 (Indian Univ) scales with cumulative CGPA.
23. **GST & UPI Bill Invoice Maker** (`/invoice`) — Live paper preview, CGST/SGST split, embedded scannable UPI QR, PDF & WhatsApp copy.
24. **Seller Profit Calculator** (`/seller-calc`) — Amazon IN, Flipkart, Meesho, and Etsy fee/GST/RTO margin simulator.

### ⚡ Everyday & Fun
25. **Exam, Festival & QR Poster Countdowns** (`/countdown`, `/festivals`, `/exam-countdown`, `/countdown-poster`) — Revision week blocks, Nepali/South Asian festival countdowns & printable live QR posters.
26. **Timer & Stopwatch** (`/timer`) — Background-tab-accurate countdown with Web Audio chime + stopwatch with laps.
27. **Safe QR & UPI Tool** (`/qr`) — Permanent PNG/SVG QR generator + phishing-aware QR/UPI scanner.
28. **CSV & JSON Explorer** (`/data-explorer`) — Instant client-side search, column filter & CSV/JSON export.
29. **Infinite Tic-Tac-Toe** (`/tic-tac-toe`) — 3-piece vanishing rule (zero draws!) vs AI or 2 players on the same phone.

## Local Development & Deploy

```bash
npm install
npx wrangler dev
npx wrangler deploy
```

## License

MIT © 2026 SoupUp AI
