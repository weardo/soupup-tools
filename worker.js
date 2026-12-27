/**
 * tools.soupup.ai — Cloudflare Worker with Full Per-Route SSR SEO HTML,
 * WebApplication + FAQPage JSON-LD, XML Sitemap, Robots.txt & IndexNow Key.
 */

const INDEXNOW_KEY = "a421da34tools2026soupupai9921c0de";
const TODAY = "2026-12-27";

const ROUTES = {
  "/": {
    title: "soupup tools — 29 Free Offline Phone, Emergency & Creator AI Tools (Zero Upload)",
    desc: "29 free, fast, zero-upload offline tools that run locally on your phone or laptop: Emergency SOS Medical Card, Offline Prescription OCR, Whisper Auto-Captions (12 viral styles), Local PDF/Manual Q&A, Audio Noise Cleaner, Green Screen Keyer, Exact-KB Photo Resizer, PDF Unlocker, EMI/Tax/NEPSE Calculators & BS-AD Converter.",
    h2: "29 Free Offline Tools That Never Upload Your Files",
    intro: "soupup tools is a privacy-first Progressive Web App (PWA) built for urgent real-world tasks on phones and laptops. Every image, PDF, voice note, prescription, and calculation runs 100% inside your browser using local WebAssembly, Canvas, and Web Audio — zero server uploads, zero ads, and full Airplane Mode support.",
    uses: [
      "Emergency preparedness: create a phone lock-screen SOS card, read prescriptions with offline OCR, or search first-aid PDF manuals without internet.",
      "Video & Reels creators: remove voice silence, clean background fan hum, generate Whisper auto-captions in 12 trending styles (.SRT/.ASS), and composite green screens.",
      "Documents & everyday finance: resize exam photos to exact KB, redact Aadhaar/PAN/bank statements, unlock PDFs, and calculate EMI, Nepal/India salary tax, NEPSE/NSE profits, and BS↔AD dates.",
    ],
    faqs: [
      ["Do my files ever leave my phone or computer?", "No. Every tool runs entirely inside your browser memory using client-side JavaScript and WebAssembly. Even optional AI tools (OCR, Whisper, semantic PDF search) download quantized models directly to your browser cache and process locally."],
      ["Does tools.soupup.ai work offline in Airplane Mode?", "Yes. After your first visit, the built-in Service Worker caches all 29 tools and bundled PDF/QR/ZIP libraries so they open and run without Wi-Fi or mobile data."],
      ["Is it completely free with no watermarks or signups?", "Yes — 100% free, zero login required, no paywalls, and no watermarks on exported images, PDFs, invoices, subtitles, or recordings."],
    ],
    related: ["/medical-card", "/transcribe", "/audio-clean", "/chroma-key", "/photo-resizer", "/redact"],
  },
  "/medical-card": {
    title: "Emergency Medical & Lock-Screen SOS Card Generator (Free & Offline)",
    desc: "Create a high-contrast phone lock-screen SOS wallpaper (1080x2400) and printable wallet emergency medical card PDF with blood group, allergies, medications, ICE contacts, and offline QR code.",
    h2: "Why Put a Medical SOS Card on Your Lock Screen & Wallet?",
    intro: "In a road accident, severe allergic reaction, or sudden medical emergency, paramedics and bystanders often cannot unlock your phone. This free offline generator creates both a lock-screen emergency wallpaper (positioned cleanly below the OS clock) and a printable CR80 wallet card PDF with an embedded scannable ICE QR code.",
    uses: [
      "Display Blood Group, Penicillin/Food allergies, diabetes/asthma conditions, and 2 ICE contacts visibly on your phone lock screen.",
      "Print two standard wallet-size cards on A4 paper for your purse, backpack, bike helmet, or car glovebox.",
      "Store medical details privately in local browser storage so updating medications takes seconds without creating an account.",
    ],
    faqs: [
      ["Is my medical information uploaded to any server?", "Never. Your name, blood group, allergies, and phone numbers stay strictly inside your browser's local storage and are drawn locally onto a PNG/PDF canvas."],
      ["Will the lock-screen card get covered by my phone's clock?", "No. The 1080×2400 layout reserves the top third of the screen specifically for iOS and Android lock-screen clocks and dates."],
      ["Does the embedded QR code work without internet?", "Yes. The QR encodes plain emergency text directly, so any camera app reads your blood group, allergies, and ICE numbers even offline."],
    ],
    related: ["/ocr", "/doc-search", "/redact", "/qr"],
  },
  "/ocr": {
    title: "Offline Prescription, ID & Bill OCR — Free Private Image to Text",
    desc: "Extract text from medical prescriptions, medicine strips, receipts, Aadhaar/IDs, and printed pages directly in your browser. Zero cloud uploads, supports English, Hindi, Nepali, and Spanish.",
    h2: "Private In-Browser OCR for Sensitive Medical & ID Photos",
    intro: "Uploading a doctor's prescription, lab report, or government ID to random cloud OCR sites exposes deeply personal data. This offline OCR tool lets you drag a crop box around the exact paragraph you need and runs Tesseract.js locally in WebAssembly.",
    uses: [
      "Digitize handwritten/printed doctor prescriptions, pharmacy bills, and lab test values privately.",
      "Copy text from ID cards, Aadhaar/PAN scans, utility bills, or screenshots in English, Hindi, Nepali, or Spanish.",
      "Select only a specific region of a dense page to get faster, cleaner text extraction.",
    ],
    faqs: [
      ["Why does the first run download ~12 MB?", "To protect your privacy, the OCR neural engine downloads once into your browser cache so every future scan runs locally without uploading your images."],
      ["Which languages are supported offline?", "English, Hindi (Devanagari), Nepali, and Spanish trained models are available on demand."],
      ["How do I get the sharpest OCR accuracy?", "Drag a blue crop rectangle closely around the text block before tapping Extract Text Locally."],
    ],
    related: ["/medical-card", "/doc-search", "/redact", "/pdf-tools"],
  },
  "/transcribe": {
    title: "Offline Auto-Caption Studio & Whisper AI Voice Transcriber (12 Viral Styles)",
    desc: "Free offline Whisper AI speech-to-text & auto-caption generator with 12 trending Reels/Shorts/TikTok styles (Hormozi, MrBeast, Neon, Highlight Box, Karaoke). Export .SRT, styled .ASS, and .TXT locally.",
    h2: "In-Browser Whisper AI + 12 Viral Caption Styles — Zero Monthly Subscription",
    intro: "Turn Reels, Shorts, WhatsApp voice notes, podcasts, or live microphone speech into accurate transcripts and styled captions right inside your browser using quantized Whisper-tiny AI. Preview 12 trending creator caption styles live and export universal .SRT or styled .ASS subtitles for CapCut, Premiere, DaVinci, and FFmpeg.",
    uses: [
      "Auto-caption Instagram Reels, YouTube Shorts, and TikToks in Hormozi Bold, MrBeast Pop, Yellow Highlight, Karaoke Green, Neon Cyber, or Desi Meme Fire styles.",
      "Transcribe confidential meetings, doctor visits, or personal voice notes privately without uploading audio to cloud APIs.",
      "Export clean .SRT subtitles, styled .ASS subtitle scripts with exact colors/outlines, or plain .TXT transcripts.",
    ],
    faqs: [
      ["Does Whisper really run offline inside my browser?", "Yes. Clicking Auto-Transcribe downloads quantized Whisper-tiny (~40 MB) once into your browser cache via Transformers.js; every transcription afterward runs locally on your CPU/WebGPU."],
      ["Does it support Hindi, Nepali, and other languages?", "Yes — switch the model dropdown to Multilingual Whisper-tiny (~45 MB) to transcribe 99 languages locally."],
      ["What is the difference between .SRT and .ASS export?", ".SRT works universally in YouTube, CapCut, and Premiere. Styled .ASS preserves your exact chosen font, active highlight colors, outline thickness, and vertical position for FFmpeg or VLC."],
    ],
    related: ["/audio-clean", "/audio-dsp", "/chroma-key", "/carousel"],
  },
  "/auto-captions": { aliasOf: "/transcribe", title: "Free Offline Auto-Caption Generator (12 Viral Reels & Shorts Styles)", desc: "Generate Hormozi, MrBeast, Karaoke & Neon captions offline with in-browser Whisper AI. Export .SRT & styled .ASS subtitles free." },
  "/doc-search": {
    title: "Offline PDF & First-Aid Manual Q&A — Private Client-Side RAG Search",
    desc: "Drop any first-aid handbook, medicine leaflet, insurance policy, or 100-page PDF manual and search concepts locally with exact page citations and optional offline MiniLM semantic AI.",
    h2: "Instant Cited Answers From Any PDF Manual — Without AI Hallucinations",
    intro: "In an emergency or while reviewing a dense contract, you need the exact paragraph from the real manual — not a hallucinated summary. This local PDF Q&A tool indexes up to 150 pages right in your browser, highlights matching passages with page numbers, and optionally loads a tiny 23 MB all-MiniLM-L6-v2 semantic AI model for meaning-based search.",
    uses: [
      "Keep a Red Cross first-aid manual or emergency handbook searchable offline during power or network outages.",
      "Search private health insurance policies, rental agreements, or bank statements without uploading them to ChatGPT.",
      "Export exact cited page excerpts cleanly as a .txt reference file.",
    ],
    faqs: [
      ["Can this tool hallucinate medical or legal advice?", "No. It only quotes and highlights verbatim passages directly from the PDF document you loaded, tagged with exact page numbers."],
      ["Do I have to download the 23 MB AI model?", "No. Instant keyword and phrase search works immediately at 0 MB. The optional Smart Semantic AI button loads all-MiniLM-L6-v2 only if you want synonym/meaning search."],
      ["What if my PDF is a scanned photo with no text layer?", "Use our Offline Prescription & ID OCR tool first to extract text from scanned pages."],
    ],
    related: ["/medical-card", "/ocr", "/pdf-tools", "/redact"],
  },
  "/audio-clean": {
    title: "Free Offline Audio Noise Cleaner & Podcast Voice Enhancer (WAV)",
    desc: "Remove fan hum, AC rumble, and background hiss from voice recordings, Reels, and podcasts right in your browser. Compare Before vs After live and export studio-loud WAV with zero uploads.",
    h2: "Clean Fan Hum & Boost Voice Clarity Locally in Seconds",
    intro: "Recorded a great Reel, YouTube voiceover, or voice note with a noisy ceiling fan or AC hum in the background? This offline Web Audio DSP studio chains a high-pass rumble cut, low-mid mud filter, 3.2 kHz vocal presence boost, hiss trimmer, smooth noise gate, broadcast compressor, and loudness normalizer — with instant Before/After A-B playback.",
    uses: [
      "Clean noisy phone voiceovers for Instagram Reels, YouTube Shorts, and podcasts without installing Audacity.",
      "Strip fan, AC, and street rumble from video soundtracks locally (accepts MP4, MOV, MP3, WAV, M4A).",
      "Pair cleaned narration with free loudness-normalized sound effects from sfx.soupup.ai.",
    ],
    faqs: [
      ["Can I hear the cleaned voice before downloading?", "Yes — both Before (Original) and After (Cleaned & Enhanced) audio players appear side by side so you can tune sliders and A/B test live."],
      ["Does it upload my audio to a cloud server?", "No. All DSP filters run locally in your browser's OfflineAudioContext."],
      ["What presets work best for Indian room acoustics?", "Start with Reels / Podcast Voice, or switch to Heavy Fan / AC Cut if you recorded under a ceiling fan."],
    ],
    related: ["/audio-dsp", "/transcribe", "/media-helper", "/chroma-key"],
  },
  "/noise-cleaner": { aliasOf: "/audio-clean", title: "Remove Background Noise & Fan Hum From Audio Online (Free & Offline)", desc: "Free in-browser audio noise reducer and voice enhancer with Before/After preview and zero file uploads." },
  "/chroma-key": {
    title: "Offline Green Screen Chroma-Key Compositor — Remove Green Background Free",
    desc: "Remove green screen backgrounds from MP4 videos or images right in your browser with auto key-color detection, green spill cleanup, custom backdrops, and local PNG/WebM export.",
    h2: "Key Out Green Screen Memes & Overlays Right in Your Browser",
    intro: "Built specifically for creators using greenscreen.soupup.ai and short-form video editors. Drop any green screen video or photo, let the tool auto-detect the exact green chroma hex, dial in spill suppression, place it over transparent, dark, white, or any custom background photo, and export locally.",
    uses: [
      "Quickly test and composite green screen memes from greenscreen.soupup.ai over your own thumbnails or videos.",
      "Eliminate green edge haloing using the built-in Green Spill Cleanup slider.",
      "Export crisp transparent PNG frames for thumbnails or record composited WebM video locally.",
    ],
    faqs: [
      ["Where can I get free verified green screen meme clips?", "Browse 1,220+ pixel-verified, zero-ads green screen MP4s at greenscreen.soupup.ai."],
      ["Does green screen removal require uploading big video files?", "No. Every frame is keyed locally on your device's HTML5 Canvas at 30 FPS."],
      ["Can I adjust overlay size and background?", "Yes — scale the overlay from 30% to 140% and swap between transparent checker, solid backdrops, or any uploaded background photo."],
    ],
    related: ["/bg-remove", "/carousel", "/audio-clean", "/transcribe"],
  },
  "/photo-resizer": {
    title: "Exact-KB Exam & Passport Photo Resizer (20KB, 50KB, UPSC, SSC, IBPS)",
    desc: "Resize passport photos, UPSC/SSC/IBPS exam photos, and signatures to exact KB (15KB, 20KB, 50KB) & pixel limits offline. Includes interactive drag-to-crop, zoom, rotate 90°, and Name & Date stamp.",
    h2: "Never Fail a Government Portal Photo Upload Again",
    intro: "Indian exam and passport portals reject photos that are even 1 KB over limit or slightly off aspect ratio. This 100% offline resizer binary-searches JPEG compression to hit exact 15 KB, 20 KB, or 50 KB targets while giving you interactive drag-to-reposition cropping, zoom, 90° rotation, white-background signature cleanup, and SSC/UPSC Name & Date stamping.",
    uses: [
      "Hit exact UPSC, SSC, IBPS, RRB, NEET, GATE, and Passport Seva KB & pixel dimensions on the first try.",
      "Drag directly on the preview to center your face, zoom in/out, or rotate sideways phone photos.",
      "Clean gray paper shadows off handwritten signatures and thumb impressions in 1 tap.",
    ],
    faqs: [
      ["Are my passport photos or signatures uploaded anywhere?", "No. Resizing, cropping, and Name/Date stamping happen strictly inside your phone's browser."],
      ["How do I add Name and Date below my SSC/UPSC photo?", "Tap the UPSC / SSC preset (or tick 'Add Name & Date bar'), type your name and date, and preview the exact output before saving."],
      ["Can I control which part of my photo gets cropped?", "Yes — drag directly on the live preview image to move your face, adjust the Zoom slider, or rotate 90°."],
    ],
    related: ["/redact", "/pdf-tools", "/bg-remove", "/convert"],
  },
  "/upsc-photo-resizer": { aliasOf: "/photo-resizer", title: "UPSC Photo & Signature Resizer (20KB, 350x450 px + Name/Date Stamp)", desc: "Free offline UPSC CSE & NDA photo resizer to exact 20KB–50KB with drag crop and Name & Date bar." },
  "/ssc-photo-resizer": { aliasOf: "/photo-resizer", title: "SSC Photo & Signature Resizer (20KB, Date Stamp — Offline)", desc: "Resize SSC CGL/CHSL/GD photo under 20KB and signature under 15KB with Name & Date stamp locally." },
  "/ibps-photo-resizer": { aliasOf: "/photo-resizer", title: "IBPS & RRB Photo Resizer (200x230 px, 20KB–50KB — Offline)", desc: "Exact IBPS PO/Clerk/RRB 200x230 px 50KB photo and signature resizer running offline on your phone." },
  "/passport-photo-50kb": { aliasOf: "/photo-resizer", title: "Passport Photo Resizer Under 50KB (413x531 px — Free Offline)", desc: "Resize passport photo to 50KB with interactive drag-to-frame crop and zero server uploads." },
  "/redact": {
    title: "Hide Private Info & Strip GPS EXIF — Permanent Offline Photo & PDF Redactor",
    desc: "Permanently black out or heavy-blur Aadhaar numbers, PAN, bank account numbers, and addresses on photos & multi-page PDFs offline, while automatically wiping hidden camera GPS metadata.",
    h2: "Truly Permanent Redaction — Not Fake Highlight Boxes",
    intro: "Drawing a translucent marker in a phone editor leaves private numbers readable underneath, and PDF boxes often keep the underlying text copy-pasteable. This offline redactor raster-flattens every page and burns solid black or heavy mosaic pixels irreversibly while wiping JPEG EXIF & GPS location tags.",
    uses: [
      "Mask Aadhaar, PAN, bank account numbers, and phone numbers before sharing KYC or rental proofs on WhatsApp.",
      "Verify and strip hidden camera GPS coordinates from photos before posting online.",
      "Redact multi-page PDF statements cleanly and export a flattened safe PDF.",
    ],
    faqs: [
      ["Can someone uncover or copy-paste text behind the black boxes?", "No. Every PDF page is rendered to pixels with solid black or heavy mosaic burned in permanently — the hidden text layer is completely destroyed."],
      ["Does it detect hidden GPS/EXIF metadata on photos?", "Yes. When you load a JPEG, it checks for Camera EXIF, XMP history, and GPS tags and strips all of them on export."],
      ["Do my ID cards ever get uploaded?", "Never. All redaction happens locally in your browser."],
    ],
    related: ["/pdf-tools", "/photo-resizer", "/medical-card", "/ocr"],
  },
  "/pdf-tools": {
    title: "Offline PDF Helper — Unlock Bank/Aadhaar PDF, Merge, Compress & Sign",
    desc: "Unlock password-protected bank statement & e-Aadhaar PDFs, merge multiple PDFs, compress/split pages, and draw your signature locally with page previews before saving.",
    h2: "Handle Sensitive Bank Statements & e-Aadhaar PDFs Offline",
    intro: "Never upload password-protected bank statements, salary slips, or e-Aadhaar PDFs to unknown web servers. This offline PDF suite lets you unlock, merge, reorder, split/compress, and finger-sign PDFs right inside your phone browser — with rendered page thumbnail previews before saving.",
    uses: [
      "Remove annoying passwords from e-Aadhaar and monthly bank statement PDFs permanently.",
      "Merge offer letters, marksheets, and KYC scans into one clean PDF with page reordering.",
      "Sign rent agreements or forms with your finger and verify placement in the live preview.",
    ],
    faqs: [
      ["Is my PDF password sent to any server?", "No. PDF decryption runs locally via bundled PDF.js + pdf-lib inside your browser."],
      ["Can I preview the pages before downloading?", "Yes — all 4 tabs (Merge, Unlock, Compress/Split, and Sign) render page thumbnails so you verify output before saving."],
      ["Does it work without internet?", "Yes, all PDF libraries are bundled locally and cached offline."],
    ],
    related: ["/redact", "/doc-search", "/photo-resizer", "/invoice"],
  },
  "/aadhaar-pdf-unlock": { aliasOf: "/pdf-tools", title: "Unlock e-Aadhaar & Bank Statement PDF Offline (Zero Upload)", desc: "Remove password from e-Aadhaar and bank PDFs permanently inside your browser with zero uploads." },
  "/bg-remove": {
    title: "Free Offline Background Remover — Transparent PNG & Passport White/Blue BG",
    desc: "Remove image backgrounds locally in your browser with edge flood-fill, tap-to-sample color, tolerance slider, and 1-tap swap to Transparent PNG, Pure White, or Passport Light Blue.",
    h2: "Unlimited HD Cutouts & Passport Background Swaps — Offline",
    intro: "Skip credit limits and low-res free exports. This local cutout tool uses fast 4-corner edge flood-fill (keeping matching colors inside your subject intact) or global color mode for logos and signatures, with 1-tap background swaps to transparent, pure white, passport blue, or any custom color.",
    uses: [
      "Make clean transparent PNG cutouts of product shots, logos, and handwritten signatures.",
      "Swap a messy wall behind an ID portrait to Pure White or Passport Light Blue.",
      "Tap any remaining background spot directly on the preview to fine-tune the cutout.",
    ],
    faqs: [
      ["Are there any daily limits or low-resolution caps?", "No — export unlimited full-resolution PNGs completely free."],
      ["What is the difference between Edge Flood-Fill and Global mode?", "Edge Flood-Fill removes connected background areas from the edges so white shirts or eyes inside the subject stay safe. Global mode clears every matching pixel — ideal for logos and signatures."],
      ["Can I replace the background color right away?", "Yes — tap Pure White, Passport Light Blue, or Custom Color and preview live before saving."],
    ],
    related: ["/photo-resizer", "/chroma-key", "/convert", "/redact"],
  },
  "/convert": {
    title: "Unlimited Offline Batch Image Converter — JPG, PNG & WebP + Resize",
    desc: "Convert unlimited photos between JPG, PNG, and WebP locally with quality slider, optional max-width downscale (1920px, 1200px, 800px), live before/after KB previews, and ZIP download.",
    h2: "Convert Dozens of Photos at Once Without 5-File Limits",
    intro: "Bulk-convert WebP downloads to JPG, shrink heavy PNG screenshots for WhatsApp, or optimize website images to fast WebP with zero upload waiting and no batch caps.",
    uses: [
      "Convert 50+ WebP or PNG images to JPG/WebP in seconds and download as one ZIP.",
      "Downscale giant phone photos to 1920px Full HD, 1200px Web, or 800px WhatsApp width.",
      "See exact original vs converted KB per image in the live thumbnail strip.",
    ],
    faqs: [
      ["Is there a limit on how many images I can convert?", "No artificial limit — everything runs directly on your device."],
      ["Does converting reduce image quality?", "Use the Quality slider (40%–100%) for JPG/WebP or pick PNG for lossless conversion."],
      ["Can I download single files or all together?", "Both — tap any individual thumbnail or save all converted files in one ZIP."],
    ],
    related: ["/photo-resizer", "/bg-remove", "/carousel", "/media-helper"],
  },
  "/media-helper": {
    title: "Offline Video & Audio Helper — Grab HD PNG Frame, Extract & Normalize WAV",
    desc: "Scrub any video to capture full-resolution HD PNG frames, or extract, trim, and loudness-normalize clean WAV audio right in your browser with inline previews.",
    h2: "Extract Crisp Video Frames & Loud, Clean Audio Locally",
    intro: "Pull exact thumbnail stills from MP4/MOV clips without blurry screenshots, or extract and auto-normalize the audio track into clean WAV for Reels and YouTube editing.",
    uses: [
      "Capture exact full-resolution PNG frames from any timestamp for YouTube thumbnails.",
      "Extract and trim audio segments from video files with automatic Reels/YouTube loudness boost.",
      "Preview captured frames and extracted audio inline before saving.",
    ],
    faqs: [
      ["Do large video files have to upload first?", "No — the browser reads your local video file directly from disk with zero upload wait."],
      ["What resolution are captured frames?", "Exact native video resolution (1080p, 4K, etc.) saved as lossless PNG."],
      ["Can I clean background noise from the extracted audio?", "Yes — open our Audio Noise Cleaner tool right next door to strip fan hum and hiss."],
    ],
    related: ["/audio-clean", "/audio-dsp", "/transcribe", "/carousel"],
  },
  "/carousel": {
    title: "Reels / Shorts Safe-Zone Checker & Seamless Instagram Carousel Splitter",
    desc: "Split wide photos into pixel-exact 1080x1350 or 1080x1080 Instagram carousel slides with interactive drag-to-frame seam guides, plus check Reels, YouTube Shorts, and TikTok UI safe zones.",
    h2: "Frame Seamless Carousels & Protect Your Reel Captions From UI Buttons",
    intro: "Stop letting Instagram Like buttons or caption bars cover your text, and stop slicing faces across carousel seams. Drag and zoom your panorama directly under live cyan cut-guides before exporting pixel-exact slides as PNG or ZIP.",
    uses: [
      "Split panoramas into 2, 3, 4, or 5 seamless 1080×1350 portrait or 1080×1080 square slides.",
      "Drag & zoom your photo so faces and key text land cleanly inside each slide.",
      "Preview 9:16 Reels, Shorts, and TikTok red danger zones over your video or thumbnail.",
    ],
    faqs: [
      ["Can I control where the carousel seam lines fall?", "Yes — drag directly on the panorama canvas and adjust Zoom or Fit mode while watching the cyan cut lines move in real time."],
      ["What dimensions are exported?", "Pixel-exact 1080×1350 (4:5 portrait) or 1080×1080 (1:1 square) lossless PNGs."],
      ["Does Safe Zone Checker work with videos?", "Yes — drop any 9:16 MP4/MOV video or image to preview exact button and caption overlays."],
    ],
    related: ["/transcribe", "/chroma-key", "/media-helper", "/convert"],
  },
  "/audio-dsp": {
    title: "Offline Voice Silence Remover & Live Mic Loudness / Pitch Tuner",
    desc: "Automatically cut dead air and awkward pauses from voice notes, podcasts, and Reels narration with a live blue/red waveform preview, plus check live mic dB loudness and musical pitch offline.",
    h2: "Cut Awkward Dead Air From Voice Notes Automatically",
    intro: "Tighten Reels voiceovers, podcasts, and study recordings in seconds. Adjust the silence threshold slider, see kept speech (blue) vs cut pauses (red) on the waveform, audition the trimmed audio live, and save clean WAV — plus test your mic level and pitch with 0ms latency.",
    uses: [
      "Remove long pauses from YouTube/Reels voiceovers to boost viewer retention.",
      "Preview exact seconds saved and listen to the cut audio before downloading.",
      "Check live microphone clipping (-6 dB warning) and musical note/Hz pitch.",
    ],
    faqs: [
      ["Does it cut off the starts or ends of words?", "No — it automatically pads speech edges by ~120ms so word attacks and endings stay natural."],
      ["Can I adjust how aggressively silence is removed?", "Yes — slide the Silence Threshold (-50 dB to -18 dB) and watch the blue/red waveform update instantly."],
      ["Does the Live Mic meter record or upload my voice?", "Never — audio stays strictly in real-time browser memory."],
    ],
    related: ["/audio-clean", "/transcribe", "/media-helper", "/recorder"],
  },
  "/recorder": {
    title: "Free Screen Recorder With Studio Padding & Zero Watermarks (Offline)",
    desc: "Record your screen or window locally in the browser with clean raw mode or Screen Studio-style Ocean/Sunset rounded padding, optional microphone voice, and instant preview before saving.",
    h2: "Record Clean Product Demos & Tutorials With Zero Watermarks",
    intro: "No bloated Chrome extensions, no giant corner watermarks, and no cloud uploads. Capture any tab, window, or full screen at 30 FPS with optional gradient rounded-frame padding and microphone narration, preview immediately, and save locally.",
    uses: [
      "Record polished SaaS demos and tutorials with Ocean or Sunset studio backdrop padding.",
      "Capture quick bug reports with microphone commentary and save locally.",
      "Review your recording in the inline video player before downloading.",
    ],
    faqs: [
      ["Are there any time limits or watermarks?", "Zero watermarks and no artificial 5-minute cap — recording runs directly in your browser's MediaRecorder."],
      ["Can I include my microphone voice?", "Yes — check 'Include microphone voice' before clicking Start Recording."],
      ["Does screen recording work on desktop browsers?", "Yes — works on Chrome, Edge, Brave, Arc, Firefox, and Safari desktop browsers."],
    ],
    related: ["/media-helper", "/transcribe", "/audio-clean", "/carousel"],
  },
  "/invoice": {
    title: "Free Offline GST & WhatsApp UPI Bill Invoice PDF Maker",
    desc: "Create clean GST or non-GST PDF invoices with automatic CGST/SGST split, embedded scannable UPI payment QR code, local shop memory, live paper preview, and 1-tap WhatsApp bill copy.",
    h2: "Instant GST Invoices & WhatsApp Bills for Small Businesses",
    intro: "Built for home businesses, freelancers, Instagram shops, and local stores. Enter your shop name, UPI ID, and GSTIN once (remembered privately on your device), add items, see a live paper bill with a scannable exact-amount UPI QR code, and export a crisp PDF or WhatsApp summary.",
    uses: [
      "Generate professional GST bills with automatic CGST + SGST calculation.",
      "Embed a scannable UPI QR locked to the exact invoice total so customers pay faster.",
      "Copy a neat formatted bill straight into WhatsApp or Instagram DMs.",
    ],
    faqs: [
      ["Do I need to create an account?", "No — your shop name, GSTIN, and UPI ID are saved privately in your browser's localStorage."],
      ["Does the UPI QR code work with GPay, PhonePe, and Paytm?", "Yes — it generates standard NPCI upi://pay QR codes recognized by every Indian UPI app."],
      ["Can I make non-GST bills too?", "Yes — simply set GST % to 0% for clean non-GST receipts."],
    ],
    related: ["/seller-calc", "/qr", "/emi-calculator", "/salary-tax"],
  },
  "/seller-calc": {
    title: "Amazon IN, Flipkart, Meesho & Etsy Seller Profit & Fee Calculator",
    desc: "Calculate exact net profit and margin per order after referral commission, closing fee, shipping slabs, 18% fee GST, product GST, and RTO return drain — 100% offline.",
    h2: "Know Your Real Per-Order Profit Before Listing Any Product",
    intro: "Marketplace commissions, 18% GST on fees, and RTO reverse-shipping losses quietly wipe out margins. Test pricing scenarios offline across Amazon India, Flipkart, Meesho (0% commission), and Etsy Global with instant net profit and margin feedback.",
    uses: [
      "Compare margins side-by-side across Amazon IN, Flipkart, Meesho, and Etsy.",
      "Factor in realistic RTO / customer return percentages so reverse shipping doesn't surprise you.",
      "Test selling price tweaks offline without spreadsheets or lead-capture forms.",
    ],
    faqs: [
      ["Does it include 18% GST charged on marketplace fees?", "Yes — 18% GST on referral, closing, and shipping fees is automatically calculated and shown."],
      ["How is RTO / return drain calculated?", "It amortizes estimated forward + reverse shipping loss across delivered orders based on your entered Return/RTO %."],
      ["Can I customize commission and shipping slabs?", "Yes — every preset fills realistic defaults that you can tweak to match your exact category."],
    ],
    related: ["/invoice", "/emi-calculator", "/share-calculator", "/data-explorer"],
  },
  "/qr": {
    title: "Permanent Offline QR Code Generator & Safe Phishing-Aware QR / UPI Scanner",
    desc: "Generate permanent non-expiring QR codes (Link, UPI payment, Wi-Fi, Text) as PNG or SVG, or safely inspect any QR image or camera scan for phishing links, IP URLs, and hidden shorteners.",
    h2: "Permanent QRs That Never Expire + Safe Pre-Open QR Inspector",
    intro: "Many free QR sites sneak tracking redirects that expire after 14 days unless you pay. Every QR created here encodes your direct link, UPI ID, or Wi-Fi password permanently. Use Safe Scan to inspect unknown QR stickers for suspicious HTTP links, raw IPs, punycode lookalikes, or hidden amounts before opening.",
    uses: [
      "Create permanent PNG/SVG QR codes for shops, menus, Wi-Fi guests, and UPI payments.",
      "Inspect suspicious QR codes from screenshots or camera without auto-opening malicious URLs.",
      "Verify exact UPI payee VPA and locked payment amount before paying.",
    ],
    faqs: [
      ["Do QR codes generated here ever expire?", "Never. They encode your raw destination directly with zero redirect servers."],
      ["What phishing threats does Safe Scan flag?", "It warns on unencrypted HTTP links, raw IP addresses, punycode lookalike domains (xn--), and concealed URL shorteners."],
      ["Does Safe Scan work on saved screenshots?", "Yes — upload any QR screenshot or tap Scan With Phone Camera."],
    ],
    related: ["/medical-card", "/invoice", "/countdown", "/password-generator"],
  },
  "/data-explorer": {
    title: "Offline CSV, JSON & JSONL Explorer — Filter & Export Large Files Locally",
    desc: "Inspect, search, column-filter, and export messy CSV, JSON, or JSONL files right inside your browser tab without uploading company data to cloud spreadsheets.",
    h2: "Filter Sensitive CSV & JSON Exports Privately in Your Browser",
    intro: "Need to filter a confidential customer CSV, order log, or JSON API dump without uploading it to Google Sheets or third-party cloud viewers? Drop it here for instant live search, column filtering, clean table preview, and filtered CSV/JSON export.",
    uses: [
      "Search and slice company CSV/JSON logs locally without leaking data.",
      "Filter by specific column or across all columns simultaneously.",
      "Export your filtered subset cleanly as CSV or formatted JSON.",
    ],
    faqs: [
      ["Is my CSV or JSON file uploaded to a server?", "No — parsing, searching, and exporting happen 100% locally in JavaScript."],
      ["What file formats are supported?", "Standard CSV (including quoted commas), JSON arrays/objects, and newline-delimited JSONL."],
      ["Can I download only the filtered rows?", "Yes — click Export CSV or Export JSON to save just the matching rows."],
    ],
    related: ["/seller-calc", "/invoice", "/notepad", "/doc-search"],
  },
  "/date-converter": {
    title: "Bikram Sambat (BS) to AD Date Converter & Days Calculator (Offline)",
    desc: "Accurate Bikram Sambat (BS) to AD and AD to BS Nepali date converter (2000–2090 BS), days between two dates, and add/subtract days from today — 100% offline.",
    h2: "Fast, Offline Nepali Bikram Sambat ↔ Gregorian AD Converter",
    intro: "Convert birthdates, citizenship dates, exam dates, and official documents between Bikram Sambat (BS) and Gregorian (AD) instantly without ads or popups. Also calculates exact days/weeks between any two dates and finds the exact BS & AD date N days from today.",
    uses: [
      "Convert Nepali citizenship, SEE/TU exam, and passport dates between BS and AD accurately.",
      "Find exact days and weeks between two dates for deadlines, contracts, or travel.",
      "Calculate what BS and AD date falls 30, 90, or 180 days from today.",
    ],
    faqs: [
      ["What BS year range is supported?", "Full month-length lookup table covering 2000 BS to 2090 BS (1943 AD to 2034 AD)."],
      ["Does it work without an internet connection?", "Yes — the complete Nepali calendar table is bundled offline."],
      ["Can I also count down to Nepali festivals or exams?", "Yes — open our Exam & Festival Countdown tool for Dashain, Tihar, Chhath, Holi, Teej, and Lhosar."],
    ],
    related: ["/countdown", "/salary-tax", "/share-calculator", "/emi-calculator"],
  },
  "/share-calculator": {
    title: "NEPSE Share Calculator (Nepal) & NSE/BSE Profit Calculator (India)",
    desc: "Calculate NEPSE buy/sell amounts with official broker commission slabs, SEBON fee (0.015%), DP charge (Rs 25), WACC, and 5%/7.5% Capital Gains Tax — plus NSE/BSE India equity delivery charges.",
    h2: "Exact NEPSE & NSE/BSE Share Profit, WACC & Break-Even Calculator",
    intro: "Check exact net profit, break-even selling price, and itemized regulatory fees before placing a trade on NEPSE (Nepal) or NSE/BSE (India). Handles tiered NEPSE broker slabs (0.36% down to 0.24%), SEBON fee, DP charge, and short-term vs long-term Capital Gains Tax offline.",
    uses: [
      "Calculate exact NEPSE WACC, break-even price, and net receivable after 5% (≥1 yr) or 7.5% (<1 yr) CGT.",
      "Switch to NSE/BSE India to estimate equity delivery STT, stamp duty, CDSL DP, GST, and STCG/LTCG.",
      "Bookmark offline for instant checks during market hours with zero login.",
    ],
    faqs: [
      ["Which NEPSE broker commission slabs are used?", "Official revised equity tiers: 0.36% (up to Rs 50k), 0.33% (up to 5L), 0.31% (up to 20L), 0.27% (up to 1Cr), and 0.24% (above 1Cr), minimum Rs 10."],
      ["Does it include SEBON fee and DP charge?", "Yes — 0.015% SEBON fee and Rs 25 DP charge on both buy and sell sides."],
      ["How does holding period affect CGT on NEPSE?", "Holding ≥ 365 days applies 5% CGT on net capital gain; under 365 days applies 7.5% CGT."],
    ],
    related: ["/salary-tax", "/emi-calculator", "/date-converter", "/seller-calc"],
  },
  "/nepse-calculator": { aliasOf: "/share-calculator", title: "NEPSE Share Calculator — Broker Commission, SEBON, DP & CGT (Offline)", desc: "Free offline NEPSE buy/sell calculator with exact broker slabs, SEBON 0.015%, DP Rs 25, WACC & 5%/7.5% CGT." },
  "/emi-calculator": {
    title: "EMI & Loan Calculator With Prepayment Savings & Amortisation Schedule",
    desc: "Calculate exact monthly EMI, total interest, extra prepayment savings, and full yearly/monthly amortisation schedule (CSV export) for home, auto, or personal loans offline.",
    h2: "See True Loan Cost, Interest Split & Prepayment Savings",
    intro: "Compare home loan, car loan, or education loan scenarios in ₹ INR, रू NPR, or $ USD. Test how paying even a small extra amount each month slashes years off your tenure and saves lakhs in interest, then export the full amortisation schedule as CSV.",
    uses: [
      "Simulate home, car, or personal loan EMIs across banks with zero spam calls.",
      "Test monthly prepayment amounts to see exact months saved.",
      "View and download yearly or month-by-month principal/interest schedules as CSV.",
    ],
    faqs: [
      ["Does it support INR, NPR, and USD?", "Yes — tap ₹ INR, रू NPR, or $ USD at the top to switch currency formatting instantly."],
      ["How does Extra Monthly Pay work?", "Every extra rupee goes directly toward reducing principal, compounding interest savings and shortening your loan tenure."],
      ["Can I download the amortisation schedule?", "Yes — tap ↓ CSV to save either the yearly or monthly schedule."],
    ],
    related: ["/salary-tax", "/share-calculator", "/seller-calc", "/invoice"],
  },
  "/salary-tax": {
    title: "Salary & Income Tax Calculator — Nepal (FY 2082/83 SSF/PF) & India (FY 2025-26)",
    desc: "Calculate exact monthly take-home salary and income tax slabs for Nepal (Single/Married, SSF 11%, PF/CIT, Dashain bonus) and India (New Regime vs Old Regime side-by-side).",
    h2: "Accurate Monthly Take-Home & Tax Slabs for Nepal & India",
    intro: "No outdated spreadsheets. Switch between Nepal FY 2082/83 (Single vs Couple slabs, SSF 1% SST exemption, PF/CIT & insurance deductions) and India FY 2025–26 (New Regime ₹12L 87A rebate vs Old Regime comparison) completely offline.",
    uses: [
      "Calculate Nepal monthly in-hand pay factoring in 13 months (Dashain) salary and SSF vs PF deductions.",
      "Compare India's Budget 2025 New Tax Regime (₹75k std deduction + ₹12L rebate) against Old Regime deductions.",
      "Inspect exact slab-by-slab tax amounts and effective tax percentage.",
    ],
    faqs: [
      ["How does SSF affect Nepal income tax?", "Under Nepal tax rules, SSF contributors are exempt from the 1% Social Security Tax on the first income slab (Rs 5L single / Rs 6L couple) and enjoy up to Rs 5L retirement deduction."],
      ["Does India's New Regime include the FY 2025–26 ₹12L rebate?", "Yes — salaried income up to ₹12.75L (₹12L taxable after ₹75,000 standard deduction) gets full Section 87A rebate plus marginal relief."],
      ["Is my salary saved or transmitted anywhere?", "No — calculations happen live in your browser with zero tracking."],
    ],
    related: ["/emi-calculator", "/share-calculator", "/date-converter", "/gpa-calculator"],
  },
  "/gpa-calculator": {
    title: "GPA & CGPA Calculator — 4.0 Scale (TU/KU/PU/US) & 10.0 Scale (India)",
    desc: "Calculate semester GPA and cumulative CGPA from your course credits and grades on 4.0 (Nepali & US universities) or 10.0 (Indian universities / CBSE) grading scales offline.",
    h2: "Semester & Cumulative GPA Built for Real University Credit Systems",
    intro: "Enter each subject's credit hours and letter grade to see your instant Semester GPA, cumulative CGPA (by adding previous semester credits), and approximate percentage equivalent.",
    uses: [
      "Calculate TU, KU, PU, Pokhara Univ, and US 4.0-scale semester and cumulative GPAs.",
      "Switch to 10.0 scale for Indian engineering/college SGPA & CGPA calculations.",
      "Experiment with target grades before finals to see what you need for a 3.5+ or 8.5+ CGPA.",
    ],
    faqs: [
      ["How do I compute Cumulative CGPA across semesters?", "Expand 'Include previous semesters for Cumulative GPA', enter your previous CGPA and total credits completed, and your updated CGPA computes automatically."],
      ["Can I add or remove subjects dynamically?", "Yes — tap '+ Add Subject' for as many courses as your semester has."],
      ["Does it work offline in exam halls or hostels?", "Yes — works completely offline once loaded."],
    ],
    related: ["/countdown", "/timer", "/date-converter", "/photo-resizer"],
  },
  "/countdown": {
    title: "Exam Countdown, Nepali Festival Countdowns & Printable QR Noticeboard Poster",
    desc: "Track days left to your exam (AD or Bikram Sambat) with a week-by-week revision planner, view upcoming Dashain/Tihar/Holi/Chhath dates, and print a live QR countdown poster.",
    h2: "Plan Revision Weeks, Track Festivals & Print Live QR Countdown Posters",
    intro: "Three practical countdown tools in one clean offline view: lay out your exam countdown into actionable revision weeks (supporting both AD and Bikram Sambat), check days left to upcoming Nepali & South Asian festivals, or print a noticeboard QR poster whose live countdown opens when scanned.",
    uses: [
      "Turn an overwhelming exam date into concrete Week 1..N revision & mock-test blocks.",
      "Check exact AD & BS dates and days remaining for Dashain, Tihar, Chhath, Holi, Teej, and Lhosar.",
      "Print a clean classroom/office countdown poster with a QR code anyone can scan for live days left.",
    ],
    faqs: [
      ["How does the QR Countdown Poster stay up to date after printing?", "The QR code links directly to tools.soupup.ai/countdown with your event title and date in the URL, so every time someone scans it, their phone computes today's live days remaining."],
      ["Can I enter my exam date in Bikram Sambat (BS)?", "Yes — expand 'Or pick using Bikram Sambat (BS) date' and convert it in 1 tap."],
      ["Does my exam countdown save automatically?", "Yes — it remembers your exam name and date locally on your device."],
    ],
    related: ["/date-converter", "/timer", "/gpa-calculator", "/qr"],
  },
  "/festivals": { aliasOf: "/countdown", title: "Nepali & Indian Festival Countdowns — Dashain, Tihar, Holi, Chhath & Lhosar", desc: "Exact AD & Bikram Sambat dates and live days left for Dashain, Tihar, Chhath, Holi, Teej, Shivaratri, and Lhosar." },
  "/exam-countdown": { aliasOf: "/countdown", title: "Exam Countdown & Week-by-Week Revision Planner (AD & BS)", desc: "Count days left until your exam in AD or Bikram Sambat with weekly revision blocks saved offline." },
  "/countdown-poster": { aliasOf: "/countdown", title: "Printable QR Countdown Poster Maker — Free Noticeboard Generator", desc: "Create and print a noticeboard countdown poster with 3 custom messages and a live-updating QR code." },
  "/timer": {
    title: "Offline Countdown Timer & Stopwatch With Chime and Lap Splits",
    desc: "1-tap countdown timer (1m, 5m, 10m, 25m Pomodoro, custom) with a pleasant Web Audio chime that stays accurate in background tabs, plus precision stopwatch with lap splits.",
    h2: "Drift-Free Timer & Lap Stopwatch That Works Even in Another Tab",
    intro: "Built with wall-clock timestamp math so browser tab throttling never slows down your countdown. Start in one tap, hear a gentle synthesized Web Audio chime when time's up, or switch to Stopwatch to record lap splits.",
    uses: [
      "Run 25-minute Pomodoro study sessions or timed mock exam sections.",
      "Time kitchen cooking, workouts, or presentations with 1-tap presets.",
      "Track split and cumulative lap times on the stopwatch offline.",
    ],
    faqs: [
      ["Will the timer drift if I switch to another browser tab?", "No — it compares against Date.now() wall-clock timestamps rather than counting ticks, so it stays accurate even in background tabs."],
      ["Does the alarm chime need internet or MP3 files?", "No — it synthesizes a crisp chord directly via the browser's Web Audio API."],
      ["Can I test the chime volume first?", "Yes — tap 🔔 Test Chime anytime."],
    ],
    related: ["/countdown", "/notepad", "/gpa-calculator", "/tic-tac-toe"],
  },
  "/password-generator": {
    title: "Offline Cryptographic Password & Passphrase Generator (Zero Server)",
    desc: "Generate strong random passwords and memorable multi-word passphrases right inside your browser using Web Crypto CSPRNG with live entropy strength calculation.",
    h2: "True Browser-Local Passwords Generated With Web Crypto CSPRNG",
    intro: "Never trust a remote server to generate your bank or email password. This tool uses your device's built-in hardware-backed crypto.getRandomValues() API to create high-entropy random passwords or easy-to-type passphrases completely offline.",
    uses: [
      "Generate 18–48 character passwords for banking, cloud, and email accounts.",
      "Exclude confusing lookalike characters (O/0/l/1) when you need to type a password on a phone.",
      "Create 5-word memorable passphrases with 70+ bits of entropy for Wi-Fi or master vaults.",
    ],
    faqs: [
      ["How random are these passwords?", "They use window.crypto.getRandomValues() — a cryptographically secure pseudorandom number generator (CSPRNG), never Math.random()."],
      ["Are generated passwords logged anywhere?", "No. Nothing is stored or transmitted over the network."],
      ["What entropy is considered strong?", "70+ bits is strong for online accounts; 90+ bits is very strong even against offline cracking."],
    ],
    related: ["/notepad", "/qr", "/redact", "/medical-card"],
  },
  "/notepad": {
    title: "Private Offline Notepad — Auto-Saving Browser Scratchpad (No Login)",
    desc: "A clean, distraction-free offline notepad that auto-saves every keystroke in your browser's localStorage with multiple notes, live word/read-time stats, and 1-tap .txt download.",
    h2: "Instant Blank Scratchpad — Auto-Saved Locally, Zero Account",
    intro: "Need somewhere fast to paste a thought, draft a caption, or keep an offline checklist without signing into Notion or Google Docs? Every keystroke saves privately in your browser and stays available even in Airplane Mode.",
    uses: [
      "Draft Reels captions, video scripts, or study notes distraction-free.",
      "Keep multiple named quick notes separated by tabs locally on your device.",
      "Check live word count, character count, and reading time, then export as .txt.",
    ],
    faqs: [
      ["Will my notes disappear if I refresh or close the tab?", "No — notes auto-save to your browser's localStorage on every keystroke (clearing site data will erase them, so download important notes as .txt)."],
      ["Can anyone else see my notes?", "No — nothing leaves your device."],
      ["Can I create more than one note?", "Yes — tap '+ New Note' to keep multiple notes organized in tabs."],
    ],
    related: ["/password-generator", "/timer", "/transcribe", "/ocr"],
  },
  "/tic-tac-toe": {
    title: "Infinite Tic-Tac-Toe (No Draws!) — Play AI or Friend Offline",
    desc: "Play modern 3-piece vanishing Tic-Tac-Toe offline against a smart computer AI or a friend on the same phone. Place a 4th piece and your oldest vanishes — zero draws, endless strategy.",
    h2: "Tic-Tac-Toe Reinvented: 3 Pieces Each, Zero Boring Draws",
    intro: "Classic Tic-Tac-Toe almost always ends in a draw. In Infinite Tic-Tac-Toe, each player can only hold 3 pieces on the board — when you place your 4th piece, your oldest (faded) piece disappears, keeping every single turn tactical and decisive.",
    uses: [
      "Play quick 30-second strategic rounds offline on flights, trains, or waiting rooms.",
      "Challenge the smart built-in AI or switch to 2 Players (Same Phone) for pass-and-play.",
      "Watch the dashed faded piece indicator to plan traps two moves ahead.",
    ],
    faqs: [
      ["How do I know which piece will disappear next?", "When you already have 3 pieces on the board, your oldest piece automatically fades with a dashed amber border before you tap your next square."],
      ["Can a game ever end in a draw?", "Never! Because pieces keep cycling, every game plays until someone scores 3 in a row."],
      ["Does it work without Wi-Fi?", "Yes — 100% offline."],
    ],
    related: ["/timer", "/countdown", "/notepad", "/password-generator"],
  },
};

function escAttr(s) {
  return String(s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function getRouteMeta(pathname) {
  const clean = (pathname || "/").replace(/\/+$/, "") || "/";
  const raw = ROUTES[clean] || ROUTES["/"];
  if (raw.aliasOf && ROUTES[raw.aliasOf]) {
    const base = ROUTES[raw.aliasOf];
    return { ...base, ...raw, path: clean };
  }
  return { ...raw, path: clean };
}

function buildSeoHtml(meta) {
  const relatedLinks = (meta.related || [])
    .map((r) => {
      const m = ROUTES[r];
      if (!m) return "";
      const shortTitle = m.title.split("—")[0].split("(")[0].trim();
      return `<a href="${r}" data-spa="1">${escAttr(shortTitle)}</a>`;
    })
    .join("");

  const faqHtml = (meta.faqs || [])
    .map(
      ([q, a]) =>
        `<details class="seo-faq"><summary>${escAttr(q)}</summary><p>${escAttr(a)}</p></details>`
    )
    .join("");

  return `<details class="seo-card">
    <summary class="seo-toggle"><span>About ${escAttr(meta.title.split("—")[0].trim())} · Privacy &amp; FAQ</span><span class="seo-chev" aria-hidden="true">▾</span></summary>
    <div class="seo-body">
      <h2>${escAttr(meta.h2)}</h2>
      <p>${escAttr(meta.intro)}</p>
      <h3>Key Uses &amp; Offline Privacy Benefits</h3>
      <ul>${(meta.uses || []).map((u) => `<li>${escAttr(u)}</li>`).join("")}</ul>
      <h3>Frequently Asked Questions</h3>
      ${faqHtml}
      <h3>Related Free Offline Tools</h3>
      <div class="seo-links">
        ${relatedLinks}
        <a href="https://sfx.soupup.ai/" target="_blank" rel="noopener">Free SFX &amp; Meme Sounds</a>
        <a href="https://greenscreen.soupup.ai/" target="_blank" rel="noopener">Free Green Screen Clips</a>
      </div>
    </div>
  </details>`;
}

function buildJsonLd(meta, canonicalUrl) {
  const graph = [
    {
      "@type": "WebApplication",
      name: meta.title.split("—")[0].trim(),
      url: canonicalUrl,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any (Web PWA — Android, iOS, Windows, macOS, Linux)",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: meta.desc,
    },
  ];
  if (meta.faqs && meta.faqs.length) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: meta.faqs.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    });
  }
  return `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph })}</script>`;
}

function buildSitemapXml() {
  const urls = Object.keys(ROUTES).map(
    (p) =>
      `  <url><loc>https://tools.soupup.ai${p === "/" ? "/" : p}</loc><lastmod>${TODAY}</lastmod><changefreq>weekly</changefreq><priority>${p === "/" ? "1.0" : "0.85"}</priority></url>`
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";

    if (path === "/robots.txt") {
      return new Response(
        "User-agent: *\nAllow: /\nSitemap: https://tools.soupup.ai/sitemap.xml\n",
        { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=86400" } }
      );
    }

    if (path === "/sitemap.xml") {
      return new Response(buildSitemapXml(), {
        headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" },
      });
    }

    if (path === `/${INDEXNOW_KEY}.txt`) {
      return new Response(INDEXNOW_KEY, {
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=86400" },
      });
    }

    // Serve static files directly (JS, CSS, vendor libs, icons, SW, manifest)
    if (/\.[a-z0-9]+$/i.test(path)) {
      const assetResp = await env.ASSETS.fetch(request);
      if (assetResp.status === 200) {
        const headers = new Headers(assetResp.headers);
        if (path.startsWith("/vendor/")) {
          headers.set("cache-control", "public, max-age=31536000, immutable");
        } else if (path === "/sw.js") {
          headers.set("cache-control", "no-cache");
        }
        return new Response(assetResp.body, { status: 200, headers });
      }
      return assetResp;
    }

    // SPA route with full per-route SSR SEO HTML + JSON-LD
    const indexReq = new Request(new URL("/index.html", url.origin), { method: "GET" });
    const indexResp = await env.ASSETS.fetch(indexReq);
    let html = await indexResp.text();

    const meta = getRouteMeta(path);
    const canonical = `https://tools.soupup.ai${path === "/" ? "/" : path}`;
    const ogTags = `<meta property="og:type" content="website" />\n  <meta property="og:site_name" content="soupup tools" />\n  <meta property="og:title" content="${escAttr(meta.title)}" />\n  <meta property="og:description" content="${escAttr(meta.desc)}" />\n  <meta property="og:url" content="${canonical}" />\n  <meta name="twitter:card" content="summary" />\n  <meta name="twitter:title" content="${escAttr(meta.title)}" />\n  <meta name="twitter:description" content="${escAttr(meta.desc)}" />\n  ${buildJsonLd(meta, canonical)}`;

    html = html
      .replace(/<title>[^<]*<\/title>/, `<title>${escAttr(meta.title)}</title>`)
      .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${escAttr(meta.desc)}" />\n  ${ogTags}`)
      .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${canonical}" />`)
      .replace("<!--SSR_SEO-->", buildSeoHtml(meta));

    return new Response(html, {
      status: 200,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "public, max-age=300",
        "x-content-type-options": "nosniff",
      },
    });
  },
};
