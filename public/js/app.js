/**
 * soupup tools — Ultra-Fast Lazy-Loaded Offline SPA Router (29 Zero-Upload Tools)
 * Keeps initial bundle < 12 KB for 100/100 Core Web Vitals; lazy-loads each tool on demand.
 */

export const TOOL_LIST = [
  // --- 🚨 Emergency & Browser-AI ---
  { id: "medical", group: "emergency", route: "/medical-card", name: "Emergency SOS Card", hint: "Lock-Screen & Wallet ICE", icon: "🩺", bg: "#FEE2E2", load: () => import("./tool-medical.js").then((m) => m.renderMedicalCardTool) },
  { id: "ocr", group: "emergency", route: "/ocr", name: "Prescription & ID OCR", hint: "Offline Image to Text AI", icon: "🔍", bg: "#DBEAFE", load: () => import("./tool-ocr.js").then((m) => m.renderOcrTool) },
  { id: "transcribe", group: "emergency", route: "/transcribe", name: "Auto-Captions (Whisper)", hint: "12 Viral Styles · .SRT/.ASS", icon: "🎙️", bg: "#EDE9FE", load: () => import("./tool-transcribe.js").then((m) => m.renderTranscribeTool) },
  { id: "docsearch", group: "emergency", route: "/doc-search", name: "PDF & Manual Q&A", hint: "Offline First-Aid RAG", icon: "📚", bg: "#CCFBF1", load: () => import("./tool-docsearch.js").then((m) => m.renderDocSearchTool) },

  // --- 🎬 Creator Audio, Video & Green Screen Studio ---
  { id: "audioclean", group: "creator", route: "/audio-clean", name: "Audio Noise Cleaner", hint: "Kill Fan Hum · Boost Voice", icon: "🧹", bg: "#E0F2FE", load: () => import("./tool-audioclean.js").then((m) => m.renderAudioCleanTool) },
  { id: "chromakey", group: "creator", route: "/chroma-key", name: "Green Screen Keyer", hint: "Composite Any Backdrop", icon: "🟩", bg: "#DCFCE7", load: () => import("./tool-chromakey.js").then((m) => m.renderChromaKeyTool) },
  { id: "audio", group: "creator", route: "/audio-dsp", name: "Silence Remover & Mic", hint: "Cut Dead Air · Pitch Tuner", icon: "✂️", bg: "#E0F2FE", load: () => import("./tool-audio.js").then((m) => m.renderAudioTool) },
  { id: "carousel", group: "creator", route: "/carousel", name: "Reels & Carousel", hint: "Safe Zone · Split Slides", icon: "📐", bg: "#FCE7F3", load: () => import("./tool-carousel.js").then((m) => m.renderCarouselTool) },
  { id: "media", group: "creator", route: "/media-helper", name: "Video & Audio Helper", hint: "HD Frame · Extract · Trim", icon: "🎬", bg: "#FFEDD5", load: () => import("./tool-media.js").then((m) => m.renderMediaTool) },
  { id: "recorder", group: "creator", route: "/recorder", name: "Screen Recorder", hint: "Studio Pad · No Watermark", icon: "🎥", bg: "#E0E7FF", load: () => import("./tool-recorder.js").then((m) => m.renderRecorderTool) },
  { id: "bgremove", group: "creator", route: "/bg-remove", name: "Remove Background", hint: "Transparent / Passport BG", icon: "🪄", bg: "#CFFAFE", load: () => import("./tool-bgremove.js").then((m) => m.renderBgRemoveTool) },
  { id: "convert", group: "creator", route: "/convert", name: "Batch Converter", hint: "Unlimited JPG/PNG/WebP", icon: "🔄", bg: "#FEF3C7", load: () => import("./tool-convert.js").then((m) => m.renderConvertTool) },

  // --- 🛡️ Docs & Privacy ---
  { id: "photo", group: "privacy", route: "/photo-resizer", name: "Photo & Exam Size", hint: "20KB / 50KB · Name & Date", icon: "🖼️", bg: "#DBEAFE", load: () => import("./tool-photo.js").then((m) => m.renderPhotoTool) },
  { id: "redact", group: "privacy", route: "/redact", name: "Hide Private Info", hint: "Black out ID · Strip GPS", icon: "🕶️", bg: "#FEE2E2", load: () => import("./tool-redact.js").then((m) => m.renderRedactTool) },
  { id: "pdf", group: "privacy", route: "/pdf-tools", name: "PDF Helper", hint: "Unlock · Merge · Sign", icon: "📄", bg: "#EDE9FE", load: () => import("./tool-pdf.js").then((m) => m.renderPdfTool) },
  { id: "password", group: "privacy", route: "/password-generator", name: "Password Generator", hint: "Local Crypto · Passphrase", icon: "🔑", bg: "#FEF9C3", load: () => import("./tool-password.js").then((m) => m.renderPasswordTool) },
  { id: "notepad", group: "privacy", route: "/notepad", name: "Offline Notepad", hint: "Auto-Save · Zero Login", icon: "📝", bg: "#F1F5F9", load: () => import("./tool-notepad.js").then((m) => m.renderNotepadTool) },

  // --- 🧮 Calculators & Dates ---
  { id: "date", group: "calc", route: "/date-converter", name: "BS ↔ AD Converter", hint: "Nepali Date · Days Math", icon: "📅", bg: "#DBEAFE", load: () => import("./tool-date.js").then((m) => m.renderDateConverterTool) },
  { id: "share", group: "calc", route: "/share-calculator", name: "NEPSE & NSE Calc", hint: "Broker · SEBON · CGT", icon: "📈", bg: "#DCFCE7", load: () => import("./tool-share.js").then((m) => m.renderShareCalcTool) },
  { id: "emi", group: "calc", route: "/emi-calculator", name: "EMI & Loan Calc", hint: "Monthly EMI · Schedule", icon: "🏦", bg: "#E0E7FF", load: () => import("./tool-emi.js").then((m) => m.renderEmiTool) },
  { id: "salary", group: "calc", route: "/salary-tax", name: "Salary Tax Calc", hint: "Nepal SSF/PF · India Slabs", icon: "🧾", bg: "#FEF3C7", load: () => import("./tool-salary.js").then((m) => m.renderSalaryTaxTool) },
  { id: "gpa", group: "calc", route: "/gpa-calculator", name: "GPA / CGPA Calc", hint: "4.0 & 10.0 Univ Scales", icon: "🎓", bg: "#FCE7F3", load: () => import("./tool-gpa.js").then((m) => m.renderGpaTool) },
  { id: "invoice", group: "calc", route: "/invoice", name: "GST & UPI Bill", hint: "PDF Invoice + WhatsApp", icon: "💵", bg: "#DCFCE7", load: () => import("./tool-invoice.js").then((m) => m.renderInvoiceTool) },
  { id: "seller", group: "calc", route: "/seller-calc", name: "Seller Profit", hint: "Amazon · Flipkart · Meesho", icon: "📊", bg: "#FEF9C3", load: () => import("./tool-seller.js").then((m) => m.renderSellerTool) },

  // --- ⚡ Everyday & Utility ---
  { id: "countdown", group: "daily", route: "/countdown", name: "Exam & QR Countdown", hint: "Festivals · Noticeboard QR", icon: "⏳", bg: "#FFEDD5", load: () => import("./tool-countdown.js").then((m) => m.renderCountdownTool) },
  { id: "timer", group: "daily", route: "/timer", name: "Timer & Stopwatch", hint: "Chime · Background Laps", icon: "⏱️", bg: "#E0F2FE", load: () => import("./tool-timer.js").then((m) => m.renderTimerTool) },
  { id: "qr", group: "daily", route: "/qr", name: "Safe QR & UPI", hint: "Scan Safely · Permanent QR", icon: "📱", bg: "#D1FAE5", load: () => import("./tool-qr.js").then((m) => m.renderQrTool) },
  { id: "data", group: "daily", route: "/data-explorer", name: "CSV & JSON View", hint: "Filter Large Files Offline", icon: "🔎", bg: "#F1F5F9", load: () => import("./tool-data.js").then((m) => m.renderDataTool) },
  { id: "ttt", group: "daily", route: "/tic-tac-toe", name: "Infinite Tic-Tac-Toe", hint: "3 Pieces · Zero Draws", icon: "⭕", bg: "#FEE2E2", load: () => import("./tool-tictactoe.js").then((m) => m.renderTicTacToeTool) },
];

const PRESET_ROUTES = {
  "/upsc-photo-resizer": { route: "/photo-resizer", preset: "upsc" },
  "/ssc-photo-resizer": { route: "/photo-resizer", preset: "upsc" },
  "/ibps-photo-resizer": { route: "/photo-resizer", preset: "ibps" },
  "/passport-photo-50kb": { route: "/photo-resizer", preset: "passport" },
  "/aadhaar-pdf-unlock": { route: "/pdf-tools", preset: "unlock" },
  "/nepse-calculator": { route: "/share-calculator", preset: "nepse" },
  "/festivals": { route: "/countdown", preset: "festivals" },
  "/countdown-poster": { route: "/countdown", preset: "poster" },
  "/exam-countdown": { route: "/countdown", preset: "exam" },
  "/auto-captions": { route: "/transcribe", preset: "captions" },
  "/noise-cleaner": { route: "/audio-clean", preset: "reels" },
};

const appMain = document.getElementById("appMain");
const backHomeBtn = document.getElementById("backHomeBtn");
const brandLink = document.getElementById("brandLink");
const toastEl = document.getElementById("toast");
const offlineText = document.getElementById("offlineText");

let activeCleanup = null;
let activeToolId = "home";
let homeGroup = "all";
let homeQuery = "";
let navToken = 0;

export function trackEvent(name, params = {}) {
  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", name, { tool_id: activeToolId, ...params });
    }
  } catch {}
}

export function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function downloadBlob(blob, filename) {
  const ext = (String(filename || "").split(".").pop() || "bin").toLowerCase().slice(0, 12);
  trackEvent("tool_file_saved", { file_ext: ext, size_kb: Math.round((blob?.size || 0) / 1024) });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function wireDropzone(zoneEl, onFiles) {
  const input = zoneEl.querySelector('input[type="file"]');
  const titleEl = zoneEl.querySelector(".drop-title");
  let changePill = zoneEl.querySelector(".drop-change");
  const compactify = (list) => {
    if (!list.length) return;
    const ext = (String(list[0].name || "").split(".").pop() || "file").toLowerCase().slice(0, 12);
    trackEvent("tool_file_loaded", { file_count: list.length, file_ext: ext });
    zoneEl.classList.add("compact");
    if (titleEl) {
      titleEl.textContent = list.length === 1 ? `✓ ${list[0].name}` : `✓ ${list.length} files added (${list[0].name}...)`;
    }
    if (!changePill) {
      changePill = document.createElement("span");
      changePill.className = "drop-change";
      changePill.setAttribute("aria-hidden", "true");
      zoneEl.appendChild(changePill);
    }
    changePill.textContent = input.multiple ? "+ Add More" : "Change";
  };

  input.addEventListener("change", () => {
    if (input.files && input.files.length) {
      const list = Array.from(input.files);
      compactify(list);
      onFiles(list);
      input.value = "";
    }
  });
  ["dragenter", "dragover"].forEach((ev) =>
    zoneEl.addEventListener(ev, (e) => {
      e.preventDefault();
      zoneEl.classList.add("drag");
    })
  );
  ["dragleave", "drop"].forEach((ev) =>
    zoneEl.addEventListener(ev, (e) => {
      e.preventDefault();
      zoneEl.classList.remove("drag");
    })
  );
  zoneEl.addEventListener("drop", (e) => {
    const files = Array.from(e.dataTransfer?.files || []);
    if (files.length) {
      compactify(files);
      onFiles(files);
    }
  });
}

export function loadImageFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read this image file.")); };
    img.src = url;
  });
}

let pdfjsPromise = null;
export async function getPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import("/vendor/pdf.min.mjs").then((lib) => {
      lib.GlobalWorkerOptions.workerSrc = "/vendor/pdf.worker.min.mjs";
      return lib;
    });
  }
  return pdfjsPromise;
}

export function audioBufferToWavBlob(audioBuffer) {
  const numCh = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const length = audioBuffer.length;
  const bytesPerSample = 2;
  const blockAlign = numCh * bytesPerSample;
  const dataSize = length * blockAlign;
  const buf = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buf);
  const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numCh, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);

  const channels = [];
  for (let c = 0; c < numCh; c++) channels.push(audioBuffer.getChannelData(c));
  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let c = 0; c < numCh; c++) {
      const s = Math.max(-1, Math.min(1, channels[c][i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([buf], { type: "audio/wav" });
}

function renderHome() {
  const q = homeQuery.trim().toLowerCase();
  const visible = TOOL_LIST.filter((t) => {
    if (homeGroup !== "all" && t.group !== homeGroup) return false;
    if (q) return `${t.name} ${t.hint} ${t.route} ${t.group}`.toLowerCase().includes(q);
    return true;
  });

  appMain.innerHTML = `
    <div class="home-hero">
      <div class="home-head">
        <h1>Quick Offline Tools</h1>
        <span class="privacy-chip">🔒 Zero uploads · Works in Airplane Mode</span>
      </div>
      <div class="home-search">
        <span class="home-search-ico" aria-hidden="true">🔍</span>
        <input id="homeSearch" type="search" value="${homeQuery.replace(/"/g, "&quot;")}" placeholder="Search 29 tools: captions, medical SOS, EMI, PDF, photo 20KB, NEPSE..." aria-label="Search offline tools" autocomplete="off" />
      </div>
      <div class="chip-row" role="tablist" aria-label="Filter tools by category">
        <button type="button" role="tab" aria-selected="${homeGroup === "all"}" class="chip ${homeGroup === "all" ? "active" : ""}" data-g="all">All (${TOOL_LIST.length})</button>
        <button type="button" role="tab" aria-selected="${homeGroup === "emergency"}" class="chip ${homeGroup === "emergency" ? "active" : ""}" data-g="emergency">🚨 Emergency &amp; AI</button>
        <button type="button" role="tab" aria-selected="${homeGroup === "creator"}" class="chip ${homeGroup === "creator" ? "active" : ""}" data-g="creator">🎬 Creator Studio</button>
        <button type="button" role="tab" aria-selected="${homeGroup === "privacy"}" class="chip ${homeGroup === "privacy" ? "active" : ""}" data-g="privacy">🛡️ Docs &amp; Privacy</button>
        <button type="button" role="tab" aria-selected="${homeGroup === "calc"}" class="chip ${homeGroup === "calc" ? "active" : ""}" data-g="calc">🧮 Calculators</button>
        <button type="button" role="tab" aria-selected="${homeGroup === "daily"}" class="chip ${homeGroup === "daily" ? "active" : ""}" data-g="daily">⚡ Everyday</button>
      </div>
    </div>
    <section class="tool-grid" id="homeGrid" aria-label="Available offline tools">
      ${visible.length
        ? visible
            .map(
              (t) => `
          <a class="tool-card" href="${t.route}" data-nav="${t.route}">
            <span class="tool-ico" style="background:${t.bg}" aria-hidden="true">${t.icon}</span>
            <div class="tool-card-body">
              <div class="tool-name">${t.name}</div>
              <div class="tool-hint">${t.hint}</div>
            </div>
            <span class="tool-arrow" aria-hidden="true">→</span>
          </a>`
            )
            .join("")
        : `<div class="panel" style="grid-column:1/-1;text-align:center;color:var(--muted);">No tools matched "${homeQuery.replace(/[<>&"]/g, "")}"</div>`}
    </section>
  `;

  const hs = appMain.querySelector("#homeSearch");
  hs.addEventListener("input", () => {
    homeQuery = hs.value;
    const pos = hs.selectionStart;
    renderHome();
    const again = appMain.querySelector("#homeSearch");
    if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch {} }
  });
  appMain.querySelectorAll("[data-g]").forEach((b) =>
    b.addEventListener("click", () => {
      homeGroup = b.dataset.g;
      trackEvent("home_category_filter", { category: homeGroup });
      renderHome();
    })
  );
  appMain.querySelectorAll("a[data-nav]").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      navigate(a.getAttribute("data-nav"));
    });
  });
}

export async function navigate(rawPath, push = true) {
  const token = ++navToken;
  const clean = (rawPath || "/").replace(/\/+$/, "") || "/";
  if (push && location.pathname !== clean) {
    history.pushState({}, "", clean);
  }
  if (typeof activeCleanup === "function") {
    try { activeCleanup(); } catch {}
    activeCleanup = null;
  }

  const presetMap = PRESET_ROUTES[clean];
  const targetRoute = presetMap ? presetMap.route : clean;
  const preset = presetMap ? presetMap.preset : null;

  const tool = TOOL_LIST.find((t) => t.route === targetRoute);
  activeToolId = tool ? tool.id : "home";
  backHomeBtn.classList.toggle("show", Boolean(tool));

  clearTimeout(showToast._t);
  toastEl.classList.remove("show");
  toastEl.textContent = "";
  document.title = tool
    ? `${tool.name} — soupup tools (Free & Offline)`
    : "soupup tools — 29 Free Offline Phone, Emergency & Creator AI Tools";

  trackEvent("page_view", {
    page_path: clean,
    page_title: document.title,
    page_location: window.location.href,
  });
  if (tool) {
    trackEvent("tool_open", { tool_route: tool.route, preset: preset || "default" });
  }

  document.querySelectorAll(".bottom-nav .nav-item").forEach((el) => {
    const r = el.getAttribute("data-route");
    el.classList.toggle("active", tool ? r === tool.route : r === "/");
  });

  appMain.innerHTML = "";
  if (!tool) {
    renderHome();
  } else {
    appMain.innerHTML = `<div class="panel" style="text-align:center;color:var(--muted);font-weight:700;">Loading ${tool.name}...</div>`;
    try {
      const renderFn = await tool.load();
      if (token !== navToken) return;
      appMain.innerHTML = "";
      activeCleanup = renderFn(appMain, { preset }) || null;
    } catch {
      if (token !== navToken) return;
      appMain.innerHTML = `<div class="panel"><span class="badge bad">Could not load tool offline yet — reconnect once to cache</span></div>`;
    }
  }
  window.scrollTo({ top: 0, behavior: "instant" });
}

backHomeBtn.addEventListener("click", () => navigate("/"));
brandLink.addEventListener("click", (e) => { e.preventDefault(); navigate("/"); });
document.querySelectorAll(".bottom-nav .nav-item").forEach((el) => {
  el.addEventListener("click", (e) => { e.preventDefault(); navigate(el.getAttribute("data-route")); });
});
// Make SSR related-tool links navigate smoothly via SPA
document.addEventListener("click", (e) => {
  const a = e.target.closest?.("a[data-spa]");
  if (a) {
    e.preventDefault();
    navigate(a.getAttribute("href"));
  }
});
window.addEventListener("popstate", () => navigate(location.pathname, false));

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").then(() => {
    offlineText.textContent = "Offline Ready";
  }).catch(() => {});
}

navigate(location.pathname, false);
