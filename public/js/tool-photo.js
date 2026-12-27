import { downloadBlob, formatBytes, loadImageFile, showToast, wireDropzone } from "./app.js";

const PRESETS = {
  passport: { label: "Passport · 50 KB", w: 413, h: 531, kb: 50, signMode: false, stamp: false },
  upsc: { label: "UPSC / SSC · 20 KB", w: 350, h: 450, kb: 20, signMode: false, stamp: true },
  ibps: { label: "IBPS / RRB · 50 KB", w: 200, h: 230, kb: 50, signMode: false, stamp: true },
  sign: { label: "Signature · 15 KB", w: 300, h: 120, kb: 15, signMode: true, stamp: false },
  thumb: { label: "Thumb · 20 KB", w: 240, h: 240, kb: 20, signMode: true, stamp: false },
  dp: { label: "Square DP · 100 KB", w: 600, h: 600, kb: 100, signMode: false, stamp: false },
  custom: { label: "Custom", w: 800, h: 800, kb: 100, signMode: false, stamp: false },
};

function canvasToJpegBlob(canvas, quality) {
  return new Promise((res) => canvas.toBlob(res, "image/jpeg", quality));
}

export function renderPhotoTool(root, { preset } = {}) {
  let currentPreset = PRESETS[preset] ? preset : "passport";
  let sourceImg = null;
  let sourceFile = null;
  let resultBlob = null;
  let zoom = 1.0;
  let panX = 0; // normalized -1..1
  let panY = 0; // normalized -1..1
  let rotation = 0; // 0, 90, 180, 270
  const todayStr = new Date().toLocaleDateString("en-GB").replace(/\//g, "-");

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>🖼️ Exam &amp; Passport Photo Size</h1>
        <p class="tool-sub">Exact KB, pixels, signature clean-up &amp; Name/Date stamp — offline</p>
      </div>
    </div>

    <div class="tool-split">
      <div class="tool-col">
        <div class="panel">
          <div class="step-label"><span class="step-num">1</span> Pick your photo, signature, or thumb scan</div>
          <div class="dropzone" id="phDrop">
            <input type="file" accept="image/*" aria-label="Choose a photo or signature image" />
            <div class="drop-ico" aria-hidden="true">📷</div>
            <div class="drop-title">Tap to choose photo</div>
            <div class="drop-sub">JPG, PNG, WebP · Never uploaded</div>
          </div>
        </div>

        <div class="panel hidden" id="phWork">
          <div class="step-label"><span class="step-num">2</span> Tap a preset</div>
          <div class="preset-grid" id="phPresets" role="group" aria-label="Size presets">
            ${Object.entries(PRESETS)
              .map(
                ([k, p]) =>
                  `<button type="button" class="chip ${k === currentPreset ? "active" : ""}" aria-pressed="${k === currentPreset}" data-p="${k}">${p.label}</button>`
              )
              .join("")}
          </div>

          <details class="fine-tune" id="phFineTune" ${currentPreset === "custom" ? "open" : ""}>
            <summary>Fine-tune KB, pixels &amp; crop fit</summary>
            <div class="field-grid" style="margin-top:10px;">
              <div class="field">
                <label for="phKb">Max Size (KB)</label>
                <input id="phKb" type="number" min="5" max="5000" value="${PRESETS[currentPreset].kb}" />
              </div>
              <div class="field">
                <label for="phW">Width (px)</label>
                <input id="phW" type="number" min="50" max="4000" value="${PRESETS[currentPreset].w}" />
              </div>
              <div class="field">
                <label for="phH">Height (px)</label>
                <input id="phH" type="number" min="50" max="4000" value="${PRESETS[currentPreset].h}" />
              </div>
              <div class="field">
                <label for="phFit">Crop Fit</label>
                <select id="phFit">
                  <option value="cover">Fill frame (no borders)</option>
                  <option value="contain">Fit inside (white bg)</option>
                </select>
              </div>
            </div>
          </details>

          <div style="margin-top:10px;display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
            <label style="display:inline-flex;align-items:center;gap:8px;font-size:14px;font-weight:700;cursor:pointer;min-height:44px;">
              <input id="phSignClean" type="checkbox" style="width:20px;height:20px;" ${PRESETS[currentPreset].signMode ? "checked" : ""} />
              Clean white bg (signatures/thumb)
            </label>
            <label style="display:inline-flex;align-items:center;gap:8px;font-size:14px;font-weight:700;cursor:pointer;min-height:44px;">
              <input id="phStampOn" type="checkbox" style="width:20px;height:20px;" ${PRESETS[currentPreset].stamp ? "checked" : ""} />
              Add Name &amp; Date bar (SSC/UPSC)
            </label>
          </div>

          <div class="field-grid ${PRESETS[currentPreset].stamp ? "" : "hidden"}" id="phStampFields" style="margin-top:8px;">
            <div class="field">
              <label for="phStampName">Candidate Name</label>
              <input id="phStampName" type="text" placeholder="e.g. RAHUL SHARMA" />
            </div>
            <div class="field">
              <label for="phStampDate">Photo Date</label>
              <input id="phStampDate" type="text" value="${todayStr}" />
            </div>
          </div>
        </div>
      </div>

      <div class="tool-col tool-sticky">
        <div class="panel hidden" id="phResult">
          <div class="step-label"><span class="step-num">3</span> Drag photo to frame &amp; save</div>
          <div class="stat-bar" id="phStats"></div>
          <div class="canvas-stage" id="phFrameStage" style="margin:12px 0;background:#E2E8F0;padding:12px;user-select:none;">
            <img id="phPreview" alt="Resized output preview — drag to reposition crop" draggable="false" style="border-radius:8px;box-shadow:0 4px 14px rgba(0,0,0,0.12);cursor:grab;touch-action:none;" />
          </div>
          <div class="field" style="margin-bottom:10px;">
            <label for="phZoom">Zoom (<span id="phZoomLbl">1.0×</span>) · Drag image above to move face</label>
            <input id="phZoom" type="range" min="1" max="3" step="0.05" value="1" />
          </div>
          <div class="chip-row" style="margin-bottom:12px;">
            <button type="button" class="chip" id="phAutoFaceBtn">🎯 Auto-Center Face (AI)</button>
            <button type="button" class="chip" id="phRotateBtn">↻ Rotate 90°</button>
            <button type="button" class="chip" id="phResetCrop">Reset</button>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-save" id="phSaveBtn">↓ Save JPG</button>
            <button type="button" class="btn" id="phOtherBtn">Pick Another</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const drop = root.querySelector("#phDrop");
  const work = root.querySelector("#phWork");
  const resPanel = root.querySelector("#phResult");
  const kbEl = root.querySelector("#phKb");
  const wEl = root.querySelector("#phW");
  const hEl = root.querySelector("#phH");
  const fitEl = root.querySelector("#phFit");
  const signEl = root.querySelector("#phSignClean");
  const stampOnEl = root.querySelector("#phStampOn");
  const stampFields = root.querySelector("#phStampFields");
  const stampNameEl = root.querySelector("#phStampName");
  const stampDateEl = root.querySelector("#phStampDate");
  const previewImg = root.querySelector("#phPreview");
  const statsEl = root.querySelector("#phStats");
  const saveBtn = root.querySelector("#phSaveBtn");

  let previewUrl = null;

  async function processPhoto() {
    if (!sourceImg) return;
    const targetBytes = Math.max(5, Number(kbEl.value) || 50) * 1024;
    let outW = Math.max(50, Math.min(4000, Number(wEl.value) || 413));
    let outH = Math.max(50, Math.min(4000, Number(hEl.value) || 531));
    const fit = fitEl.value;
    const cleanSign = signEl.checked;
    const addStamp = stampOnEl.checked;
    const nameTxt = stampNameEl.value.trim().toUpperCase();
    const dateTxt = stampDateEl.value.trim();

    const renderToCanvas = (w, h) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, w, h);

      const stampH = addStamp && (nameTxt || dateTxt) ? Math.max(28, Math.round(h * 0.14)) : 0;
      const photoH = h - stampH;

      const swapped = rotation === 90 || rotation === 270;
      const iw = swapped ? sourceImg.naturalHeight : sourceImg.naturalWidth;
      const ih = swapped ? sourceImg.naturalWidth : sourceImg.naturalHeight;
      const baseScale = fit === "cover" ? Math.max(w / iw, photoH / ih) : Math.min(w / iw, photoH / ih);
      const scale = baseScale * zoom;
      const dw = iw * scale;
      const dh = ih * scale;
      const maxShiftX = Math.max(0, (dw - w) / 2);
      const maxShiftY = Math.max(0, (dh - photoH) / 2);
      const cx = w / 2 + panX * maxShiftX;
      const cy = photoH / 2 + panY * maxShiftY;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, photoH);
      ctx.clip();
      ctx.translate(cx, cy);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      const rawW = sourceImg.naturalWidth * scale;
      const rawH = sourceImg.naturalHeight * scale;
      ctx.drawImage(sourceImg, -rawW / 2, -rawH / 2, rawW, rawH);
      ctx.restore();

      if (cleanSign) {
        const imgData = ctx.getImageData(0, 0, w, photoH);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          if (lum > 168) {
            d[i] = d[i + 1] = d[i + 2] = 255;
          } else {
            d[i] = Math.max(0, d[i] * 0.72);
            d[i + 1] = Math.max(0, d[i + 1] * 0.72);
            d[i + 2] = Math.max(0, d[i + 2] * 0.72);
          }
        }
        ctx.putImageData(imgData, 0, 0);
      }

      if (stampH > 0) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, photoH, w, stampH);
        ctx.fillStyle = "#0F172A";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const lines = [nameTxt, dateTxt].filter(Boolean);
        const fontSize = Math.max(10, Math.round(stampH / (lines.length === 2 ? 2.4 : 1.5)));
        ctx.font = `700 ${fontSize}px Arial, sans-serif`;
        if (lines.length === 2) {
          ctx.fillText(lines[0], w / 2, photoH + stampH * 0.32, w - 12);
          ctx.fillText(lines[1], w / 2, photoH + stampH * 0.74, w - 12);
        } else {
          ctx.fillText(lines[0], w / 2, photoH + stampH * 0.52, w - 12);
        }
      }
      return c;
    };

    let canvas = renderToCanvas(outW, outH);
    let bestBlob = null;

    let lo = 0.12;
    let hi = 0.96;
    for (let step = 0; step < 9; step++) {
      const mid = (lo + hi) / 2;
      const b = await canvasToJpegBlob(canvas, mid);
      if (b.size <= targetBytes) {
        bestBlob = b;
        lo = mid;
      } else {
        hi = mid;
      }
    }

    if (!bestBlob) {
      let factor = 0.85;
      while (factor >= 0.35) {
        const sc = renderToCanvas(Math.round(outW * factor), Math.round(outH * factor));
        const b = await canvasToJpegBlob(sc, 0.45);
        if (b.size <= targetBytes) {
          bestBlob = b;
          outW = sc.width;
          outH = sc.height;
          break;
        }
        factor -= 0.12;
      }
      if (!bestBlob) bestBlob = await canvasToJpegBlob(canvas, 0.15);
    }

    resultBlob = bestBlob;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(bestBlob);
    previewImg.src = previewUrl;

    const ok = bestBlob.size <= targetBytes;
    statsEl.innerHTML = `
      <span class="badge ${ok ? "ok" : "warn"}">${ok ? "✓" : "⚠"} ${formatBytes(bestBlob.size)}</span>
      <span>${outW} × ${outH} px</span>
      <span style="color:var(--muted);">Was ${formatBytes(sourceFile.size)}</span>
    `;
    saveBtn.textContent = `↓ Save JPG (${formatBytes(bestBlob.size)})`;
    resPanel.classList.remove("hidden");
  }

  const zoomEl = root.querySelector("#phZoom");
  const zoomLbl = root.querySelector("#phZoomLbl");
  let dragging = false;
  let lastX = 0, lastY = 0;
  let dragTimer = null;

  previewImg.addEventListener("pointerdown", (e) => {
    if (!sourceImg) return;
    try { previewImg.setPointerCapture(e.pointerId); } catch {}
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    previewImg.style.cursor = "grabbing";
  });
  previewImg.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    const rect = previewImg.getBoundingClientRect();
    panX = Math.max(-1, Math.min(1, panX + (dx / Math.max(80, rect.width)) * 2.2));
    panY = Math.max(-1, Math.min(1, panY + (dy / Math.max(80, rect.height)) * 2.2));
    clearTimeout(dragTimer);
    dragTimer = setTimeout(processPhoto, 40);
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    previewImg.style.cursor = "grab";
    processPhoto();
  };
  previewImg.addEventListener("pointerup", endDrag);
  previewImg.addEventListener("pointercancel", endDrag);

  zoomEl.addEventListener("input", () => {
    zoom = Number(zoomEl.value);
    zoomLbl.textContent = `${zoom.toFixed(2).replace(/0$/, "")}×`;
    clearTimeout(dragTimer);
    dragTimer = setTimeout(processPhoto, 45);
  });
  root.querySelector("#phAutoFaceBtn").addEventListener("click", async () => {
    if (!sourceImg) return;
    const btn = root.querySelector("#phAutoFaceBtn");
    btn.disabled = true;
    btn.textContent = "Finding face...";
    try {
      const { detectFacesAI } = await import("./ai-models.js");
      const faces = await detectFacesAI(sourceImg);
      if (!faces.length) {
        showToast("No face detected — drag manually to frame");
      } else {
        // Pick largest face & frame to passport head-and-shoulders ratio
        faces.sort((a, b) => b.w * b.h - a.w * a.h);
        const f = faces[0];
        const iw = sourceImg.naturalWidth, ih = sourceImg.naturalHeight;
        const outW = Number(wEl.value) || 413;
        const outH = Number(hEl.value) || 531;
        const baseScale = Math.max(outW / iw, outH / ih);
        // Aim for face height ~ 44% of passport frame height
        const targetZoom = Math.max(1.0, Math.min(2.6, (outH * 0.44) / Math.max(20, f.h * baseScale)));
        zoom = Number(targetZoom.toFixed(2));
        zoomEl.value = String(zoom);
        zoomLbl.textContent = `${zoom}×`;
        const scale = baseScale * zoom;
        const dw = iw * scale, dh = ih * scale;
        const maxShiftX = Math.max(1, (dw - outW) / 2);
        const maxShiftY = Math.max(1, (dh - outH) / 2);
        const faceCx = f.x + f.w / 2;
        const faceCy = f.y + f.h * 0.56;
        panX = Math.max(-1, Math.min(1, ((iw / 2 - faceCx) * scale) / maxShiftX));
        panY = Math.max(-1, Math.min(1, ((ih / 2 - faceCy) * scale) / maxShiftY));
        rotation = 0;
        await processPhoto();
        showToast("Face centered automatically!");
      }
    } catch {
      showToast("Could not load Face AI — drag manually to frame");
    } finally {
      btn.disabled = false;
      btn.textContent = "🎯 Auto-Center Face (AI)";
    }
  });

  root.querySelector("#phRotateBtn").addEventListener("click", () => {
    rotation = (rotation + 90) % 360;
    panX = 0; panY = 0;
    processPhoto();
  });
  root.querySelector("#phResetCrop").addEventListener("click", () => {
    zoom = 1.0; panX = 0; panY = 0; rotation = 0;
    zoomEl.value = "1"; zoomLbl.textContent = "1.0×";
    processPhoto();
  });

  wireDropzone(drop, async (files) => {
    try {
      sourceFile = files[0];
      sourceImg = await loadImageFile(sourceFile);
      zoom = 1.0; panX = 0; panY = 0; rotation = 0;
      zoomEl.value = "1"; zoomLbl.textContent = "1.0×";
      work.classList.remove("hidden");
      await processPhoto();
      showToast("Photo ready! Drag image to adjust crop.");
    } catch (e) {
      showToast(e.message || "Could not load photo");
    }
  });

  const fineTuneEl = root.querySelector("#phFineTune");
  root.querySelectorAll("#phPresets .chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      root.querySelectorAll("#phPresets .chip").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
      currentPreset = btn.dataset.p;
      if (currentPreset === "custom") fineTuneEl.open = true;
      const p = PRESETS[currentPreset];
      kbEl.value = p.kb;
      wEl.value = p.w;
      hEl.value = p.h;
      signEl.checked = p.signMode;
      fitEl.value = p.signMode ? "contain" : "cover";
      stampOnEl.checked = p.stamp;
      stampFields.classList.toggle("hidden", !p.stamp);
      processPhoto();
    });
  });

  stampOnEl.addEventListener("change", () => {
    stampFields.classList.toggle("hidden", !stampOnEl.checked);
    processPhoto();
  });

  [kbEl, wEl, hEl, fitEl, signEl, stampNameEl, stampDateEl].forEach((el) => el.addEventListener("input", processPhoto));

  saveBtn.addEventListener("click", () => {
    if (!resultBlob) return;
    const base = (sourceFile?.name || "photo").replace(/\.[^.]+$/, "");
    downloadBlob(resultBlob, `${base}-${kbEl.value}kb.jpg`);
    showToast("Saved clean JPG!");
  });

  root.querySelector("#phOtherBtn").addEventListener("click", () => {
    drop.querySelector('input[type="file"]').click();
  });

  return () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  };
}
