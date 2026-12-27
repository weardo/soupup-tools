import { downloadBlob, loadImageFile, showToast, wireDropzone } from "./app.js";

let tesseractPromise = null;
function loadTesseract() {
  if (!tesseractPromise) {
    tesseractPromise = new Promise((resolve, reject) => {
      if (window.Tesseract) return resolve(window.Tesseract);
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
      s.onload = () => resolve(window.Tesseract);
      s.onerror = () => { tesseractPromise = null; reject(new Error("Could not load OCR engine — need internet on first run to cache locally.")); };
      document.head.appendChild(s);
    });
  }
  return tesseractPromise;
}

export function renderOcrTool(root) {
  let srcImg = null;
  let cropBox = null; // {x,y,w,h} in natural coords or null for full image

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>🔍 Offline Prescription &amp; ID OCR</h1>
        <p class="tool-sub">Extract text from prescriptions, bills, IDs or notes privately — zero cloud upload</p>
      </div>
    </div>

    <div class="panel">
      <div class="step-label"><span class="step-num">1</span> Pick a photo of a prescription, bill, ID, or document</div>
      <div class="dropzone" id="ocrDrop">
        <input type="file" accept="image/*" aria-label="Choose image for offline OCR" />
        <div class="drop-ico" aria-hidden="true">📄</div>
        <div class="drop-title">Tap to pick image or take photo</div>
        <div class="drop-sub">Images never leave your device · OCR engine (~12 MB) downloads once &amp; caches offline</div>
      </div>
    </div>

    <div class="panel hidden" id="ocrWork">
      <div class="step-label"><span class="step-num">2</span> Optional: drag a box on the image to read only that section</div>
      <div class="canvas-stage" style="background:#0F172A;padding:8px;margin-bottom:10px;">
        <canvas id="ocrCanvas" style="cursor:crosshair;touch-action:none;border-radius:8px;max-height:360px;"></canvas>
      </div>
      <div class="field-grid" style="margin-bottom:12px;align-items:end;">
        <div class="field">
          <label for="ocrLang">Document Language</label>
          <select id="ocrLang">
            <option value="eng" selected>English</option>
            <option value="hin">Hindi (हिन्दी)</option>
            <option value="nep">Nepali (नेपाली)</option>
            <option value="spa">Spanish (Español)</option>
          </select>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
          <button type="button" class="chip" id="ocrFullBtn">Full Image</button>
        </div>
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-primary" id="ocrRunBtn" style="flex:1 1 200px;">🔍 Extract Text Locally</button>
      </div>
      <div id="ocrProgWrap" class="hidden" style="margin-top:12px;">
        <div class="stat-bar" id="ocrStatus" style="margin-bottom:6px;">Preparing OCR engine...</div>
        <div style="height:10px;border-radius:99px;background:var(--soft);overflow:hidden;">
          <div id="ocrBar" style="height:100%;width:5%;background:var(--primary);transition:width 0.15s;"></div>
        </div>
      </div>
    </div>

    <div class="panel hidden" id="ocrOut">
      <div class="step-label"><span class="step-num">3</span> Review extracted text</div>
      <div class="field" style="margin-bottom:12px;">
        <label for="ocrText">Extracted Text (editable)</label>
        <textarea id="ocrText" rows="8" style="font-family:ui-monospace,monospace;font-size:14px;"></textarea>
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-primary" id="ocrCopyBtn">📋 Copy Text</button>
        <button type="button" class="btn btn-save" id="ocrSaveBtn">↓ Save .txt</button>
      </div>
    </div>
  `;

  const work = root.querySelector("#ocrWork");
  const canvas = root.querySelector("#ocrCanvas");
  const ctx = canvas.getContext("2d");
  const runBtn = root.querySelector("#ocrRunBtn");
  const progWrap = root.querySelector("#ocrProgWrap");
  const statusEl = root.querySelector("#ocrStatus");
  const barEl = root.querySelector("#ocrBar");
  const outPanel = root.querySelector("#ocrOut");
  const textEl = root.querySelector("#ocrText");

  function drawPreview() {
    if (!srcImg) return;
    canvas.width = srcImg.naturalWidth;
    canvas.height = srcImg.naturalHeight;
    ctx.drawImage(srcImg, 0, 0);
    if (cropBox && Math.abs(cropBox.w) > 12 && Math.abs(cropBox.h) > 12) {
      const rx = Math.min(cropBox.x, cropBox.x + cropBox.w);
      const ry = Math.min(cropBox.y, cropBox.y + cropBox.h);
      const rw = Math.abs(cropBox.w);
      const rh = Math.abs(cropBox.h);
      ctx.fillStyle = "rgba(15,23,42,0.45)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(srcImg, rx, ry, rw, rh, rx, ry, rw, rh);
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = Math.max(3, Math.round(canvas.width / 220));
      ctx.strokeRect(rx, ry, rw, rh);
    }
  }

  let dragging = false, sx = 0, sy = 0;
  const toPt = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * canvas.width) / r.width, y: ((e.clientY - r.top) * canvas.height) / r.height };
  };
  canvas.addEventListener("pointerdown", (e) => {
    if (!srcImg) return;
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    dragging = true;
    const p = toPt(e);
    sx = p.x; sy = p.y;
    cropBox = { x: sx, y: sy, w: 0, h: 0 };
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const p = toPt(e);
    cropBox = { x: sx, y: sy, w: p.x - sx, h: p.y - sy };
    drawPreview();
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    if (cropBox && (Math.abs(cropBox.w) < 16 || Math.abs(cropBox.h) < 16)) cropBox = null;
    drawPreview();
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  root.querySelector("#ocrFullBtn").addEventListener("click", () => {
    cropBox = null;
    drawPreview();
  });

  wireDropzone(root.querySelector("#ocrDrop"), async (fs) => {
    srcImg = await loadImageFile(fs[0]);
    cropBox = null;
    work.classList.remove("hidden");
    outPanel.classList.add("hidden");
    drawPreview();
    showToast("Image ready! Tap Extract Text or drag a crop box.");
  });

  runBtn.addEventListener("click", async () => {
    if (!srcImg) return;
    runBtn.disabled = true;
    progWrap.classList.remove("hidden");
    statusEl.textContent = "Loading local OCR engine (cached after first run)...";
    barEl.style.width = "10%";
    try {
      const Tesseract = await loadTesseract();
      // Prepare clean cropped canvas for best OCR accuracy
      const c = document.createElement("canvas");
      if (cropBox && Math.abs(cropBox.w) > 12 && Math.abs(cropBox.h) > 12) {
        const rx = Math.round(Math.min(cropBox.x, cropBox.x + cropBox.w));
        const ry = Math.round(Math.min(cropBox.y, cropBox.y + cropBox.h));
        const rw = Math.round(Math.abs(cropBox.w));
        const rh = Math.round(Math.abs(cropBox.h));
        c.width = rw; c.height = rh;
        c.getContext("2d").drawImage(srcImg, rx, ry, rw, rh, 0, 0, rw, rh);
      } else {
        c.width = srcImg.naturalWidth; c.height = srcImg.naturalHeight;
        c.getContext("2d").drawImage(srcImg, 0, 0);
      }
      const lang = root.querySelector("#ocrLang").value;
      const res = await Tesseract.recognize(c, lang, {
        logger: (m) => {
          if (m.status) {
            const pct = Math.round((m.progress || 0) * 100);
            statusEl.textContent = `${m.status} (${pct}%)`;
            barEl.style.width = `${Math.max(12, pct)}%`;
          }
        },
      });
      const txt = (res?.data?.text || "").trim();
      textEl.value = txt || "(No readable text detected — try cropping closer to the text)";
      outPanel.classList.remove("hidden");
      statusEl.innerHTML = `<span class="badge ok">✓ Done (${Math.round(res?.data?.confidence || 0)}% confidence)</span><span>${txt.split(/\s+/).filter(Boolean).length} words extracted</span>`;
      barEl.style.width = "100%";
      showToast("Text extracted locally!");
    } catch (err) {
      statusEl.innerHTML = `<span class="badge bad">⚠ ${err.message || "OCR failed"}</span>`;
    } finally {
      runBtn.disabled = false;
    }
  });

  root.querySelector("#ocrCopyBtn").addEventListener("click", () => {
    navigator.clipboard.writeText(textEl.value);
    showToast("Copied extracted text!");
  });
  root.querySelector("#ocrSaveBtn").addEventListener("click", () => {
    downloadBlob(new Blob([textEl.value], { type: "text/plain;charset=utf-8" }), "extracted-text.txt");
    showToast("Saved .txt!");
  });
}
