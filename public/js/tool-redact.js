import { downloadBlob, formatBytes, getPdfJs, loadImageFile, showToast, wireDropzone } from "./app.js";

// Lightweight binary EXIF/APP1/GPS marker detector for JPEGs
async function detectJpegMetadata(file) {
  if (!/jpe?g$/i.test(file.name) && file.type !== "image/jpeg") return [];
  const buf = new Uint8Array(await file.slice(0, 131072).arrayBuffer());
  const found = [];
  const text = new TextDecoder("latin1").decode(buf);
  if (text.includes("Exif\0\0")) found.push("Camera EXIF");
  if (text.includes("http://ns.adobe.com/xap")) found.push("XMP / Edit History");
  if (text.includes("Photoshop") || text.includes("ICC_PROFILE")) found.push("Software / Profile");
  if (text.includes("GPS") || /\x88\x25|\x25\x88/.test(text)) found.push("Possible GPS Location");
  return found;
}

export function renderRedactTool(root) {
  let mode = "black"; // 'black' | 'blur'
  let fileType = null; // 'image' | 'pdf'
  let origFile = null;
  let pages = []; // [{ img: HTMLImageElement|HTMLCanvasElement, boxes: [{x,y,w,h,mode}] }]
  let pageIdx = 0;

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>🕶️ Hide Private Info &amp; Strip GPS</h1>
        <p class="tool-sub">Permanently black out IDs, bank numbers &amp; remove hidden photo metadata</p>
      </div>
    </div>

    <div class="tool-split">
      <div class="tool-col">
        <div class="panel">
          <div class="step-label"><span class="step-num">1</span> Pick a photo, screenshot, or PDF</div>
          <div class="dropzone" id="rdDrop">
            <input type="file" accept="image/*,application/pdf" aria-label="Choose a photo or PDF to redact" />
            <div class="drop-ico" aria-hidden="true">🛡️</div>
            <div class="drop-title">Tap to pick photo or PDF</div>
            <div class="drop-sub">Aadhaar, PAN, Bank Statement, Screenshot · 100% offline</div>
          </div>
        </div>

        <div class="panel hidden" id="rdToolsPanel">
          <div class="step-label"><span class="step-num">2</span> Brush or 1-Tap Local AI Auto-Hide</div>

          <div id="rdMetaBar" class="stat-bar" style="margin-bottom:10px;"></div>

          <div class="chip-row" style="margin-bottom:10px;">
            <button type="button" class="chip active" aria-pressed="true" id="rdBlackBtn">⬛ Black Box</button>
            <button type="button" class="chip" aria-pressed="false" id="rdBlurBtn">🌫️ Heavy Blur</button>
            <button type="button" class="chip" id="rdUndoBtn">↩ Undo</button>
            <button type="button" class="chip" id="rdClearBtn">Clear</button>
          </div>

          <div class="btn-row" style="margin-bottom:10px;">
            <button type="button" class="btn btn-primary" id="rdAutoFaceBtn" style="flex:1 1 160px;">🤖 Auto-Blur Faces (AI)</button>
            <button type="button" class="btn" id="rdAutoPiiBtn" style="flex:1 1 160px;">🔍 Auto-Hide IDs/Phones</button>
          </div>
          <div id="rdAiStat" class="stat-bar hidden" style="margin-bottom:10px;"></div>

          <div id="rdPageNav" class="btn-row hidden" style="margin-top:6px;flex-wrap:nowrap;justify-content:space-between;">
            <button type="button" class="chip" id="rdPrev">← Prev</button>
            <span id="rdPageLbl" style="font-weight:800;font-size:14px;white-space:nowrap;"></span>
            <button type="button" class="chip" id="rdNext">Next →</button>
          </div>
        </div>
      </div>

      <div class="tool-col tool-sticky">
        <div class="panel hidden" id="rdWork">
          <div class="step-label"><span class="step-num">3</span> Drag across anything to hide &amp; Save</div>
          <div class="canvas-stage" style="background:#E2E8F0;padding:8px;">
            <canvas id="rdCanvas" style="touch-action:none;cursor:crosshair;border-radius:8px;"></canvas>
          </div>

          <div class="btn-row" style="margin-top:14px;">
            <button type="button" class="btn btn-save" id="rdSaveBtn">↓ Save Permanently Redacted File</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const drop = root.querySelector("#rdDrop");
  const toolsPanel = root.querySelector("#rdToolsPanel");
  const work = root.querySelector("#rdWork");
  const metaBar = root.querySelector("#rdMetaBar");
  const aiStat = root.querySelector("#rdAiStat");
  const canvas = root.querySelector("#rdCanvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const pageNav = root.querySelector("#rdPageNav");
  const pageLbl = root.querySelector("#rdPageLbl");
  const saveBtn = root.querySelector("#rdSaveBtn");

  let drawing = false;
  let startPt = null;
  let liveBox = null;

  function drawPage(idx, targetCanvas = canvas) {
    const p = pages[idx];
    if (!p) return;
    const tctx = targetCanvas.getContext("2d");
    const srcW = p.img.naturalWidth || p.img.width;
    const srcH = p.img.naturalHeight || p.img.height;
    targetCanvas.width = srcW;
    targetCanvas.height = srcH;
    tctx.drawImage(p.img, 0, 0, srcW, srcH);

    const allBoxes = liveBox && targetCanvas === canvas ? [...p.boxes, liveBox] : p.boxes;
    for (const b of allBoxes) {
      const rx = Math.round(Math.min(b.x, b.x + b.w));
      const ry = Math.round(Math.min(b.y, b.y + b.h));
      const rw = Math.max(2, Math.round(Math.abs(b.w)));
      const rh = Math.max(2, Math.round(Math.abs(b.h)));
      if (b.mode === "black") {
        tctx.fillStyle = "#000000";
        tctx.fillRect(rx, ry, rw, rh);
      } else {
        // Pixelate block (irreversible heavy mosaic)
        const block = Math.max(10, Math.round(Math.min(srcW, srcH) * 0.022));
        const tmp = document.createElement("canvas");
        tmp.width = Math.max(1, Math.ceil(rw / block));
        tmp.height = Math.max(1, Math.ceil(rh / block));
        const tc = tmp.getContext("2d");
        tc.drawImage(p.img, rx, ry, rw, rh, 0, 0, tmp.width, tmp.height);
        tctx.imageSmoothingEnabled = false;
        tctx.drawImage(tmp, 0, 0, tmp.width, tmp.height, rx, ry, rw, rh);
        tctx.imageSmoothingEnabled = true;
      }
    }
  }

  function updatePageUI() {
    drawPage(pageIdx);
    pageNav.classList.toggle("hidden", pages.length <= 1);
    pageLbl.textContent = `Page ${pageIdx + 1} of ${pages.length}`;
  }

  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (!pages.length) return;
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    drawing = true;
    startPt = getCanvasCoords(e);
    liveBox = { x: startPt.x, y: startPt.y, w: 0, h: 0, mode };
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!drawing || !startPt) return;
    const pt = getCanvasCoords(e);
    liveBox = { x: startPt.x, y: startPt.y, w: pt.x - startPt.x, h: pt.y - startPt.y, mode };
    drawPage(pageIdx);
  });

  const finishDraw = () => {
    if (!drawing) return;
    drawing = false;
    if (liveBox && (Math.abs(liveBox.w) > 6 || Math.abs(liveBox.h) > 6)) {
      pages[pageIdx].boxes.push(liveBox);
    }
    liveBox = null;
    startPt = null;
    drawPage(pageIdx);
  };
  canvas.addEventListener("pointerup", finishDraw);
  canvas.addEventListener("pointercancel", finishDraw);

  wireDropzone(drop, async (files) => {
    origFile = files[0];
    pages = [];
    pageIdx = 0;

    if (origFile.type === "application/pdf" || /\.pdf$/i.test(origFile.name)) {
      fileType = "pdf";
      showToast("Loading PDF pages locally...");
      try {
        const pdfjs = await getPdfJs();
        const pdf = await pdfjs.getDocument({ data: await origFile.arrayBuffer() }).promise;
        const maxPages = Math.min(pdf.numPages, 25);
        for (let i = 1; i <= maxPages; i++) {
          const pg = await pdf.getPage(i);
          const vp = pg.getViewport({ scale: 1.8 });
          const c = document.createElement("canvas");
          c.width = vp.width;
          c.height = vp.height;
          await pg.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
          pages.push({ img: c, boxes: [] });
        }
        metaBar.innerHTML = `<span class="badge ok">✓ ${pages.length} PDF page${pages.length > 1 ? "s" : ""}</span><span>Hidden areas are permanently erased and cannot be uncovered.</span>`;
        saveBtn.textContent = "↓ Save Safe Redacted PDF";
      } catch (err) {
        showToast("Could not read PDF (if password-locked, unlock in PDF Helper first)");
        return;
      }
    } else {
      fileType = "image";
      try {
        const img = await loadImageFile(origFile);
        pages = [{ img, boxes: [] }];
        const meta = await detectJpegMetadata(origFile);
        metaBar.innerHTML = meta.length
          ? `<span class="badge warn">⚠ Found: ${meta.join(", ")}</span><span>Will be 100% stripped on save</span>`
          : `<span class="badge ok">✓ Clean export</span><span>All hidden EXIF &amp; GPS stripped on save</span>`;
        saveBtn.textContent = "↓ Save Clean Redacted Image";
      } catch (err) {
        showToast("Could not load this image");
        return;
      }
    }

    toolsPanel.classList.remove("hidden");
    work.classList.remove("hidden");
    aiStat.classList.add("hidden");
    updatePageUI();
    showToast("Drag over private info or tap Auto-Blur Faces / Auto-Hide IDs");
  });

  // 1-Tap AI Face Auto-Blur (230 KB MediaPipe BlazeFace, lazy-loaded!)
  root.querySelector("#rdAutoFaceBtn").addEventListener("click", async () => {
    const p = pages[pageIdx];
    if (!p) return;
    const btn = root.querySelector("#rdAutoFaceBtn");
    btn.disabled = true;
    aiStat.classList.remove("hidden");
    aiStat.textContent = "Loading tiny Face AI (~230 KB)...";
    try {
      const { detectFacesAI } = await import("./ai-models.js");
      const faces = await detectFacesAI(p.img, ({ text }) => { aiStat.textContent = text; });
      if (!faces.length) {
        aiStat.innerHTML = `<span class="badge warn">No faces found on this page</span><span>Drag manually to hide any area</span>`;
      } else {
        for (const f of faces) {
          const pad = Math.round(f.w * 0.14);
          p.boxes.push({ x: Math.max(0, f.x - pad), y: Math.max(0, f.y - pad), w: f.w + pad * 2, h: f.h + pad * 2, mode: "blur" });
        }
        drawPage(pageIdx);
        aiStat.innerHTML = `<span class="badge ok">✓ Blurred ${faces.length} face${faces.length > 1 ? "s" : ""}</span><span>Tap Undo if needed</span>`;
        showToast(`Auto-blurred ${faces.length} face(s)!`);
      }
    } catch (err) {
      aiStat.innerHTML = `<span class="badge bad">⚠ ${err.message || "Face AI failed to load"}</span>`;
    } finally {
      btn.disabled = false;
    }
  });

  // 1-Tap OCR Auto-Hide Sensitive Numbers (Aadhaar, PAN, Phone, Card, Email)
  root.querySelector("#rdAutoPiiBtn").addEventListener("click", async () => {
    const p = pages[pageIdx];
    if (!p) return;
    const btn = root.querySelector("#rdAutoPiiBtn");
    btn.disabled = true;
    aiStat.classList.remove("hidden");
    aiStat.textContent = "Scanning page locally for phones, emails, PAN & Aadhaar...";
    try {
      const { loadTesseractAI } = await import("./ai-models.js");
      const Tesseract = await loadTesseractAI();
      const res = await Tesseract.recognize(p.img, "eng", {
        logger: (m) => { if (m.status) aiStat.textContent = `Local PII scan: ${m.status} (${Math.round((m.progress || 0) * 100)}%)`; },
      });
      const words = res?.data?.words || [];
      const piiRe = /^([A-Z]{5}\d{4}[A-Z]|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|\+?\d[\d\s-]{8,16}\d|\d{4,})$/;
      let count = 0;
      for (const wd of words) {
        const clean = String(wd.text || "").replace(/[,:;()]/g, "").trim();
        if (clean.length >= 4 && (piiRe.test(clean) || /\d{4}/.test(clean))) {
          const bb = wd.bbox;
          if (bb && bb.x1 > bb.x0) {
            p.boxes.push({ x: Math.max(0, bb.x0 - 4), y: Math.max(0, bb.y0 - 3), w: bb.x1 - bb.x0 + 8, h: bb.y1 - bb.y0 + 6, mode: "black" });
            count++;
          }
        }
      }
      drawPage(pageIdx);
      aiStat.innerHTML = count
        ? `<span class="badge ok">✓ Auto-hid ${count} number/ID block${count > 1 ? "s" : ""}</span><span>Review preview &amp; tap Undo if over-redacted</span>`
        : `<span class="badge warn">No IDs/phones auto-matched</span><span>Drag manually over sensitive text</span>`;
      if (count) showToast(`Auto-hid ${count} sensitive block(s)!`);
    } catch (err) {
      aiStat.innerHTML = `<span class="badge bad">⚠ ${err.message || "OCR PII scan failed"}</span>`;
    } finally {
      btn.disabled = false;
    }
  });

  const setMode = (m) => {
    mode = m;
    const blackBtn = root.querySelector("#rdBlackBtn");
    const blurBtn = root.querySelector("#rdBlurBtn");
    blackBtn.classList.toggle("active", m === "black");
    blackBtn.setAttribute("aria-pressed", String(m === "black"));
    blurBtn.classList.toggle("active", m === "blur");
    blurBtn.setAttribute("aria-pressed", String(m === "blur"));
  };
  root.querySelector("#rdBlackBtn").addEventListener("click", () => setMode("black"));
  root.querySelector("#rdBlurBtn").addEventListener("click", () => setMode("blur"));
  root.querySelector("#rdUndoBtn").addEventListener("click", () => {
    if (pages[pageIdx]?.boxes.length) {
      pages[pageIdx].boxes.pop();
      drawPage(pageIdx);
    }
  });
  root.querySelector("#rdClearBtn").addEventListener("click", () => {
    if (pages[pageIdx]) {
      pages[pageIdx].boxes = [];
      drawPage(pageIdx);
    }
  });
  root.querySelector("#rdPrev").addEventListener("click", () => {
    if (pageIdx > 0) { pageIdx--; updatePageUI(); }
  });
  root.querySelector("#rdNext").addEventListener("click", () => {
    if (pageIdx < pages.length - 1) { pageIdx++; updatePageUI(); }
  });

  saveBtn.addEventListener("click", async () => {
    if (!pages.length) return;
    saveBtn.disabled = true;
    const base = (origFile?.name || "document").replace(/\.[^.]+$/, "");
    try {
      if (fileType === "image") {
        const out = document.createElement("canvas");
        drawPage(0, out);
        const blob = await new Promise((r) => out.toBlob(r, "image/jpeg", 0.92));
        downloadBlob(blob, `${base}-redacted-clean.jpg`);
        showToast(`Saved clean image (${formatBytes(blob.size)}) — EXIF & GPS wiped!`);
      } else {
        const { PDFDocument } = window.PDFLib;
        const pdfDoc = await PDFDocument.create();
        for (let i = 0; i < pages.length; i++) {
          const out = document.createElement("canvas");
          drawPage(i, out);
          const jpgBlob = await new Promise((r) => out.toBlob(r, "image/jpeg", 0.88));
          const jpgImg = await pdfDoc.embedJpg(await jpgBlob.arrayBuffer());
          const pg = pdfDoc.addPage([out.width * 0.5, out.height * 0.5]);
          pg.drawImage(jpgImg, { x: 0, y: 0, width: pg.getWidth(), height: pg.getHeight() });
        }
        const pdfBytes = await pdfDoc.save();
        downloadBlob(new Blob([pdfBytes], { type: "application/pdf" }), `${base}-redacted-safe.pdf`);
        showToast("Saved permanently redacted PDF!");
      }
    } finally {
      saveBtn.disabled = false;
    }
  });
}
