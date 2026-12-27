/**
 * tools.soupup.ai — Zero-Upload, Offline-First Mobile Utility Hub
 * Serves SPA tool & preset routes with tailored SEO metadata, sitemap.xml, and immutable vendor caching.
 */

const ROUTES = {
  "/": {
    title: "soupup tools — Free Offline Phone & Privacy Tools (Zero Upload)",
    desc: "7 fast offline tools that run right on your phone without uploading your files: Exact-KB Photo Resizer, Pixel Redactor & EXIF Cleaner, Offline PDF Unlocker/Merger/Signer, Video & Audio Helper, Reels Safe-Zone & Carousel Splitter, Safe QR/UPI Inspector, and Voice Silence Cutter.",
  },
  "/photo-resizer": {
    title: "Exact-KB Photo & Signature Resizer (20KB, 50KB, Passport) — Offline",
    desc: "Resize passport photos, UPSC/SSC/NEET exam photos, and signatures to exact KB & pixel dimensions offline on your phone. Zero uploads.",
  },
  "/upsc-photo-resizer": {
    title: "UPSC / SSC Photo & Signature Resizer (20KB–50KB, 300 DPI) — Offline",
    desc: "Instant offline UPSC, SSC, NEET, JEE photo & signature resizer with white-background boost. Files never leave your phone.",
  },
  "/passport-photo-50kb": {
    title: "Passport & Visa Photo Resizer (3.5×4.5cm, Under 50KB) — Offline",
    desc: "Resize passport and visa photos to exact 3.5×4.5cm / 2×2 inch dimensions under 50KB offline with zero uploads.",
  },
  "/redact": {
    title: "Hide Private Info (True Pixel Redactor & EXIF/GPS Scrubber) — Offline",
    desc: "Permanently black out or blur sensitive info on bank statements, Aadhaar/PAN, PDFs, and photos — plus strip hidden GPS/EXIF metadata offline.",
  },
  "/pdf-tools": {
    title: "Offline PDF Helper — Unlock, Merge, Split, Compress & Sign on Phone",
    desc: "Unlock password-protected bank or Aadhaar PDFs, merge, split, compress to exact KB, and finger-sign PDFs 100% offline with zero uploads.",
  },
  "/aadhaar-pdf-unlock": {
    title: "Unlock Bank & e-Aadhaar PDF Password Permanently — 100% Offline",
    desc: "Remove passwords from HDFC/ICICI/SBI bank statements and e-Aadhaar PDFs locally on your phone without uploading private files.",
  },
  "/media-helper": {
    title: "Offline Video & Audio Helper — Grab Frame, Extract Audio, Trim & Boost",
    desc: "Grab crisp HD still frames from videos, extract WAV audio, trim clips, and boost quiet audio 100% offline on your phone.",
  },
  "/carousel": {
    title: "Reels Safe-Zone Checker & Seamless 1080×1350 Carousel Splitter — Offline",
    desc: "Check Instagram Reels, YouTube Shorts & TikTok UI safe zones and split wide images into pixel-exact 1080×1350 seamless carousel slides offline.",
  },
  "/qr": {
    title: "Safe QR & UPI Inspector + Permanent Offline QR Generator",
    desc: "Safely scan QR codes to inspect hidden URLs and UPI VPAs before opening, or generate permanent non-expiring Wi-Fi, Link & UPI QR codes offline.",
  },
  "/audio-dsp": {
    title: "Voice Silence Cutter, Live Loudness Meter & Pitch Tuner — Offline",
    desc: "Automatically cut dead air/silence out of voice notes and podcasts, or check real-time microphone loudness and musical pitch offline.",
  },
  "/bg-remove": {
    title: "Offline Background Remover — Instant Transparent PNG Cutout",
    desc: "Remove solid and studio photo backgrounds into transparent HD PNGs locally on your phone with zero uploads.",
  },
  "/convert": {
    title: "Unlimited Batch Image Converter (WebP, PNG, JPG) — 100% Offline",
    desc: "Batch convert unlimited photos between WebP, JPG, and PNG locally in your browser with live size previews and ZIP export.",
  },
  "/invoice": {
    title: "Instant GST & WhatsApp Bill Invoice PDF Maker (with UPI QR) — Offline",
    desc: "Generate clean GST/non-GST PDF invoices with scannable UPI payment QR codes and WhatsApp bill summaries offline with zero login.",
  },
  "/seller-calc": {
    title: "Amazon, Flipkart, Meesho & Etsy Seller Profit Calculator — Offline",
    desc: "Calculate exact net profit and margin after referral commission, closing fees, shipping slabs, GST, and RTO return rates offline.",
  },
  "/recorder": {
    title: "Free Screen Recorder with Studio Padding (No Watermark) — Offline",
    desc: "Record your screen with clean studio gradient padding and optional mic audio right in the browser with zero watermarks.",
  },
  "/data-explorer": {
    title: "Offline CSV & JSON Explorer — Filter Large Spreadsheets Locally",
    desc: "Search, filter, inspect, and export large CSV, JSON, and log files locally in your browser without uploading company data.",
  },
  "/ssc-photo-resizer": {
    title: "SSC / RRB Photo & Signature Resizer with Name & Date Stamp — Offline",
    desc: "Resize SSC, RRB, IBPS, and UPSC exam photos to exact 20KB–50KB with Name & Date bar offline on your phone.",
  },
  "/ibps-photo-resizer": {
    title: "IBPS Photo, Signature & Thumb Impression Resizer (20KB–50KB) — Offline",
    desc: "Instant offline IBPS exam photo (200×230 px), signature, and thumb impression resizer with zero uploads.",
  },
};

function renderSitemap(origin) {
  const urls = Object.keys(ROUTES)
    .map(
      (p) =>
        `  <url><loc>${origin}${p === "/" ? "/" : p}</loc><changefreq>weekly</changefreq><priority>${p === "/" ? "1.0" : "0.85"}</priority></url>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = url.origin;
    const path = url.pathname.replace(/\/+$/, "") || "/";

    if (path === "/sitemap.xml") {
      return new Response(renderSitemap(origin), {
        status: 200,
        headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
      });
    }

    if (path === "/robots.txt") {
      return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`, {
        status: 200,
        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
      });
    }

    // Serve SPA shell with tailored SEO title/description for known tool/preset routes
    const routeMeta = ROUTES[path];
    if (routeMeta && (request.method === "GET" || request.method === "HEAD")) {
      const resp = await env.ASSETS.fetch(new Request(`${origin}/`, request));
      if (!resp.ok) return resp;
      let html = await resp.text();
      const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
      html = html
        .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(routeMeta.title)}</title>`)
        .replace(
          /<meta name="description" content="[^"]*"/,
          `<meta name="description" content="${esc(routeMeta.desc)}"`
        )
        .replace(
          /<link rel="canonical" href="[^"]*"/,
          `<link rel="canonical" href="${origin}${path === "/" ? "/" : path}"`
        );
      return new Response(request.method === "HEAD" ? null : html, {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "public, max-age=300",
        },
      });
    }

    const assetResp = await env.ASSETS.fetch(request);
    if (url.pathname.startsWith("/vendor/") && assetResp.ok) {
      const h = new Headers(assetResp.headers);
      h.set("Cache-Control", "public, max-age=31536000, immutable");
      return new Response(assetResp.body, { status: assetResp.status, headers: h });
    }
    return assetResp;
  },
};
