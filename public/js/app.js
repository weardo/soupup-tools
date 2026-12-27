/**
 * soupup tools — Lightweight Offline SPA Router & Shared Utilities (13 Zero-Upload Tools)
 */
import { renderPhotoTool } from "./tool-photo.js";
import { renderRedactTool } from "./tool-redact.js";
import { renderPdfTool } from "./tool-pdf.js";
import { renderBgRemoveTool } from "./tool-bgremove.js";
import { renderConvertTool } from "./tool-convert.js";
import { renderMediaTool } from "./tool-media.js";
import { renderCarouselTool } from "./tool-carousel.js";
import { renderQrTool } from "./tool-qr.js";
import { renderAudioTool } from "./tool-audio.js";
import { renderInvoiceTool } from "./tool-invoice.js";
import { renderSellerTool } from "./tool-seller.js";
import { renderRecorderTool } from "./tool-recorder.js";
import { renderDataTool } from "./tool-data.js";

export const TOOL_LIST = [
  { id: "photo", group: "privacy", route: "/photo-resizer", name: "Photo & Exam Size", hint: "20KB / 50KB · Name & Date", icon: "🖼️", bg: "#DBEAFE", render: renderPhotoTool },
  { id: "redact", group: "privacy", route: "/redact", name: "Hide Private Info", hint: "Black out ID · Strip GPS", icon: "🕶️", bg: "#FEE2E2", render: renderRedactTool },
  { id: "pdf", group: "privacy", route: "/pdf-tools", name: "PDF Helper", hint: "Unlock · Merge · Sign", icon: "📄", bg: "#EDE9FE", render: renderPdfTool },
  { id: "bgremove", group: "media", route: "/bg-remove", name: "Remove Background", hint: "Instant PNG cutout", icon: "✂️", bg: "#CFFAFE", render: renderBgRemoveTool },
  { id: "convert", group: "media", route: "/convert", name: "Batch Converter", hint: "Unlimited JPG/PNG/WebP", icon: "🔄", bg: "#FEF3C7", render: renderConvertTool },
  { id: "media", group: "media", route: "/media-helper", name: "Video & Audio", hint: "HD Frame · Extract · Trim", icon: "🎬", bg: "#FFEDD5", render: renderMediaTool },
  { id: "carousel", group: "media", route: "/carousel", name: "Reels & Carousel", hint: "Safe Zone · Split Slides", icon: "📐", bg: "#FCE7F3", render: renderCarouselTool },
  { id: "audio", group: "media", route: "/audio-dsp", name: "Voice & Tuner", hint: "Cut Silence · Mic Meter", icon: "🎙️", bg: "#E0F2FE", render: renderAudioTool },
  { id: "recorder", group: "media", route: "/recorder", name: "Screen Recorder", hint: "Studio Pad · No Watermark", icon: "🎥", bg: "#E0E7FF", render: renderRecorderTool },
  { id: "invoice", group: "biz", route: "/invoice", name: "GST & UPI Bill", hint: "PDF Invoice + WhatsApp", icon: "🧾", bg: "#DCFCE7", render: renderInvoiceTool },
  { id: "seller", group: "biz", route: "/seller-calc", name: "Seller Profit", hint: "Amazon · Flipkart · Meesho", icon: "📊", bg: "#FEF9C3", render: renderSellerTool },
  { id: "qr", group: "biz", route: "/qr", name: "Safe QR & UPI", hint: "Scan Safely · Permanent QR", icon: "📱", bg: "#D1FAE5", render: renderQrTool },
  { id: "data", group: "biz", route: "/data-explorer", name: "CSV & JSON View", hint: "Filter Large Files Offline", icon: "🔎", bg: "#F1F5F9", render: renderDataTool },
];

const PRESET_ROUTES = {
  "/upsc-photo-resizer": { route: "/photo-resizer", preset: "upsc" },
  "/ssc-photo-resizer": { route: "/photo-resizer", preset: "upsc" },
  "/ibps-photo-resizer": { route: "/photo-resizer", preset: "ibps" },
  "/passport-photo-50kb": { route: "/photo-resizer", preset: "passport" },
  "/aadhaar-pdf-unlock": { route: "/pdf-tools", preset: "unlock" },
};

const appMain = document.getElementById("appMain");
const backHomeBtn = document.getElementById("backHomeBtn");
const brandLink = document.getElementById("brandLink");
const toastEl = document.getElementById("toast");
const offlineText = document.getElementById("offlineText");

let activeCleanup = null;
let activeToolId = "home";
let homeGroup = "all";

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
  const visible = homeGroup === "all" ? TOOL_LIST : TOOL_LIST.filter((t) => t.group === homeGroup);
  appMain.innerHTML = `
    <div class="home-head">
      <h1>Quick Offline Tools</h1>
      <span class="privacy-chip">🔒 Files never leave your device</span>
    </div>
    <div class="chip-row" role="tablist" aria-label="Filter tools by category" style="margin-bottom:14px;">
      <button type="button" role="tab" aria-selected="${homeGroup === "all"}" class="chip ${homeGroup === "all" ? "active" : ""}" data-g="all">All (${TOOL_LIST.length})</button>
      <button type="button" role="tab" aria-selected="${homeGroup === "privacy"}" class="chip ${homeGroup === "privacy" ? "active" : ""}" data-g="privacy">🛡️ Docs &amp; Privacy</button>
      <button type="button" role="tab" aria-selected="${homeGroup === "media"}" class="chip ${homeGroup === "media" ? "active" : ""}" data-g="media">🎬 Photos &amp; Video</button>
      <button type="button" role="tab" aria-selected="${homeGroup === "biz"}" class="chip ${homeGroup === "biz" ? "active" : ""}" data-g="biz">💼 Business &amp; Data</button>
    </div>
    <section class="tool-grid" aria-label="Available offline tools">
      ${visible
        .map(
          (t) => `
        <a class="tool-card" href="${t.route}" data-nav="${t.route}">
          <span class="tool-ico" style="background:${t.bg}" aria-hidden="true">${t.icon}</span>
          <div>
            <div class="tool-name">${t.name}</div>
            <div class="tool-hint">${t.hint}</div>
          </div>
        </a>`
        )
        .join("")}
    </section>
  `;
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

export function navigate(rawPath, push = true) {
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

  // Clear stale live-region toast and update document.title on every route change
  clearTimeout(showToast._t);
  toastEl.classList.remove("show");
  toastEl.textContent = "";
  document.title = tool
    ? `${tool.name} — soupup tools (Free & Offline)`
    : "soupup tools — Free Offline Phone & Privacy Tools (Zero Upload)";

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
  if (!tool) renderHome();
  else activeCleanup = tool.render(appMain, { preset }) || null;
  window.scrollTo({ top: 0, behavior: "instant" });
}

backHomeBtn.addEventListener("click", () => navigate("/"));
brandLink.addEventListener("click", (e) => { e.preventDefault(); navigate("/"); });
document.querySelectorAll(".bottom-nav .nav-item").forEach((el) => {
  el.addEventListener("click", (e) => { e.preventDefault(); navigate(el.getAttribute("data-route")); });
});
window.addEventListener("popstate", () => navigate(location.pathname, false));

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").then(() => {
    offlineText.textContent = "Offline Ready";
  }).catch(() => {});
}

navigate(location.pathname, false);
