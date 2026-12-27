import { downloadBlob, loadImageFile, showToast, wireDropzone } from "./app.js";

const SAFE_ZONES = {
  reels: { label: "Reels", top: 0.14, bottom: 0.25, right: 0.18, left: 0.04 },
  shorts: { label: "Shorts", top: 0.13, bottom: 0.22, right: 0.19, left: 0.04 },
  tiktok: { label: "TikTok", top: 0.13, bottom: 0.27, right: 0.19, left: 0.04 },
};

export function renderCarouselTool(root) {
  let tab = "split"; // 'split' | 'safe'
  let safeUrl = null;

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>📐 Reels Safe-Zone &amp; Carousel Splitter</h1>
        <p class="tool-sub">Pixel-exact Instagram slides &amp; UI safe-zone checker — offline</p>
      </div>
    </div>

    <div class="tab-row" role="tablist" aria-label="Carousel and Safe Zone tools" style="margin-bottom:14px;">
      <button type="button" role="tab" aria-selected="true" class="tab-btn active" data-tab="split">✂️ Split Carousel</button>
      <button type="button" role="tab" aria-selected="false" class="tab-btn" data-tab="safe">📱 Safe Zone</button>
    </div>

    <div id="crBody"></div>
  `;

  const body = root.querySelector("#crBody");

  function renderSplit() {
    let img = null;
    let file = null;
    let slides = []; // [{ blob, url, name }]

    body.innerHTML = `
      <div class="panel">
        <div class="step-label"><span class="step-num">1</span> Pick a wide photo or panorama</div>
        <div class="dropzone" id="spDrop">
          <input type="file" accept="image/*" aria-label="Choose wide photo to split into carousel slides" />
          <div class="drop-ico" aria-hidden="true">🖼️</div>
          <div class="drop-title">Tap to pick wide photo</div>
          <div class="drop-sub">Splits into pixel-exact 1080×1350 slides with zero seam gap</div>
        </div>
      </div>

      <div class="panel hidden" id="spWork">
        <div class="step-label"><span class="step-num">2</span> Choose slides, drag to frame seams &amp; save</div>
        <div class="chip-row" id="spCounts" style="margin-bottom:10px;">
          <button type="button" class="chip" data-n="2">2 Slides</button>
          <button type="button" class="chip active" data-n="3">3 Slides</button>
          <button type="button" class="chip" data-n="4">4 Slides</button>
          <button type="button" class="chip" data-n="5">5 Slides</button>
        </div>
        <div class="chip-row" id="spRatio" style="margin-bottom:12px;">
          <button type="button" class="chip active" data-r="4x5">4:5 Portrait</button>
          <button type="button" class="chip" data-r="1x1">1:1 Square</button>
        </div>

        <div class="canvas-stage" style="margin-bottom:10px;background:#0F172A;padding:10px;user-select:none;">
          <canvas id="spGuideCanvas" style="cursor:grab;touch-action:none;max-height:260px;border-radius:8px;"></canvas>
        </div>
        <div class="field-grid" style="margin-bottom:14px;align-items:end;">
          <div class="field">
            <label for="spZoom">Zoom (<span id="spZoomLbl">1.0×</span>) · Drag above to move seams</label>
            <input id="spZoom" type="range" min="1" max="3" step="0.05" value="1" />
          </div>
          <div class="field">
            <label for="spFit">Fit Mode</label>
            <select id="spFit">
              <option value="cover">Fill frame (no borders)</option>
              <option value="contain">Fit whole image (dark bg)</option>
            </select>
          </div>
          <div style="display:flex;justify-content:flex-end;">
            <button type="button" class="chip" id="spResetCrop">Center Reset</button>
          </div>
        </div>

        <div class="slide-strip" id="spPreview"></div>

        <div class="btn-row" style="margin-top:14px;">
          <button type="button" class="btn btn-save" id="spZipBtn">↓ Download All Slides (.zip)</button>
        </div>
      </div>
    `;

    let count = 3;
    let ratio = "4x5";
    let zoom = 1.0;
    let panX = 0;
    let panY = 0;
    let fitMode = "cover";
    const guideCanvas = body.querySelector("#spGuideCanvas");
    const zoomEl = body.querySelector("#spZoom");
    const zoomLbl = body.querySelector("#spZoomLbl");
    const fitEl = body.querySelector("#spFit");

    function drawMaster(targetCanvas, w, h, withGuides) {
      targetCanvas.width = w;
      targetCanvas.height = h;
      const ctx = targetCanvas.getContext("2d");
      ctx.fillStyle = "#0F172A";
      ctx.fillRect(0, 0, w, h);

      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const baseScale = fitMode === "cover" ? Math.max(w / iw, h / ih) : Math.min(w / iw, h / ih);
      const scale = baseScale * zoom;
      const dw = iw * scale;
      const dh = ih * scale;
      const maxShiftX = Math.max(0, (dw - w) / 2);
      const maxShiftY = Math.max(0, (dh - h) / 2);
      const ox = (w - dw) / 2 + panX * maxShiftX;
      const oy = (h - dh) / 2 + panY * maxShiftY;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, ox, oy, dw, dh);

      if (withGuides) {
        const sw = w / count;
        ctx.save();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.95)";
        ctx.lineWidth = Math.max(2, Math.round(w / 420));
        ctx.setLineDash([8, 6]);
        for (let i = 1; i < count; i++) {
          const x = Math.round(i * sw);
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.font = `800 ${Math.max(14, Math.round(h * 0.08))}px system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        for (let i = 0; i < count; i++) {
          const cx = i * sw + sw / 2;
          ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
          ctx.fillRect(cx - 20, 8, 40, 26);
          ctx.fillStyle = "#FFFFFF";
          ctx.fillText(String(i + 1), cx, 11);
        }
        ctx.restore();
      }
    }

    function drawGuideFast() {
      if (!img) return;
      const slideAspect = ratio === "4x5" ? 1080 / 1350 : 1;
      const previewH = 260;
      const previewW = Math.round(previewH * slideAspect * count);
      drawMaster(guideCanvas, previewW, previewH, true);
    }

    async function rebuild() {
      if (!img) return;
      drawGuideFast();
      slides.forEach((s) => URL.revokeObjectURL(s.url));
      slides = [];

      const slideW = 1080;
      const slideH = ratio === "4x5" ? 1350 : 1080;
      const totalW = slideW * count;

      // Render cover-fitted panorama once onto a master canvas so seams align to 0px error
      const master = document.createElement("canvas");
      drawMaster(master, totalW, slideH, false);

      const base = (file?.name || "carousel").replace(/\.[^.]+$/, "");
      for (let i = 0; i < count; i++) {
        const sc = document.createElement("canvas");
        sc.width = slideW;
        sc.height = slideH;
        sc.getContext("2d").drawImage(master, i * slideW, 0, slideW, slideH, 0, 0, slideW, slideH);
        const blob = await new Promise((r) => sc.toBlob(r, "image/png"));
        slides.push({ blob, url: URL.createObjectURL(blob), name: `${base}-slide-${i + 1}.png` });
      }

      const strip = body.querySelector("#spPreview");
      strip.innerHTML = slides
        .map(
          (s, i) => `
          <div class="slide-thumb">
            <img src="${s.url}" alt="Slide ${i + 1} of ${count}" />
            <button type="button" data-dl="${i}">↓ Slide ${i + 1}</button>
          </div>`
        )
        .join("");
      strip.querySelectorAll("[data-dl]").forEach((b) =>
        b.addEventListener("click", () => {
          const s = slides[Number(b.dataset.dl)];
          downloadBlob(s.blob, s.name);
        })
      );
    }

    let dragging = false, lastX = 0, lastY = 0, rebuildTimer = null;
    guideCanvas.addEventListener("pointerdown", (e) => {
      if (!img) return;
      try { guideCanvas.setPointerCapture(e.pointerId); } catch {}
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      guideCanvas.style.cursor = "grabbing";
    });
    guideCanvas.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      const rect = guideCanvas.getBoundingClientRect();
      panX = Math.max(-1, Math.min(1, panX + (dx / Math.max(80, rect.width)) * 2.2));
      panY = Math.max(-1, Math.min(1, panY + (dy / Math.max(80, rect.height)) * 2.2));
      drawGuideFast();
      clearTimeout(rebuildTimer);
      rebuildTimer = setTimeout(rebuild, 220);
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      guideCanvas.style.cursor = "grab";
      clearTimeout(rebuildTimer);
      rebuild();
    };
    guideCanvas.addEventListener("pointerup", endDrag);
    guideCanvas.addEventListener("pointercancel", endDrag);

    zoomEl.addEventListener("input", () => {
      zoom = Number(zoomEl.value);
      zoomLbl.textContent = `${zoom.toFixed(2).replace(/0$/, "")}×`;
      drawGuideFast();
      clearTimeout(rebuildTimer);
      rebuildTimer = setTimeout(rebuild, 180);
    });
    fitEl.addEventListener("change", () => {
      fitMode = fitEl.value;
      rebuild();
    });
    body.querySelector("#spResetCrop").addEventListener("click", () => {
      zoom = 1.0; panX = 0; panY = 0;
      zoomEl.value = "1"; zoomLbl.textContent = "1.0×";
      rebuild();
    });

    wireDropzone(body.querySelector("#spDrop"), async (fs) => {
      file = fs[0];
      img = await loadImageFile(file);
      zoom = 1.0; panX = 0; panY = 0;
      zoomEl.value = "1"; zoomLbl.textContent = "1.0×";
      body.querySelector("#spWork").classList.remove("hidden");
      await rebuild();
      showToast(`Split into ${count} crisp slides! Drag above to adjust seams.`);
    });

    body.querySelectorAll("#spCounts .chip").forEach((b) =>
      b.addEventListener("click", () => {
        body.querySelectorAll("#spCounts .chip").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        count = Number(b.dataset.n);
        rebuild();
      })
    );
    body.querySelectorAll("#spRatio .chip").forEach((b) =>
      b.addEventListener("click", () => {
        body.querySelectorAll("#spRatio .chip").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        ratio = b.dataset.r;
        rebuild();
      })
    );
    body.querySelector("#spZipBtn").addEventListener("click", async () => {
      if (!slides.length) return;
      const zip = new window.JSZip();
      slides.forEach((s) => zip.file(s.name, s.blob));
      const zipBlob = await zip.generateAsync({ type: "blob" });
      const base = (file?.name || "carousel").replace(/\.[^.]+$/, "");
      downloadBlob(zipBlob, `${base}-${count}-slides.zip`);
      showToast(`Saved ${count} slides ZIP!`);
    });
  }

  function renderSafe() {
    let platform = "reels";

    body.innerHTML = `
      <div class="panel">
        <div class="step-label"><span class="step-num">1</span> Pick your 9:16 Reel / Short image or video</div>
        <div class="dropzone" id="sfDrop">
          <input type="file" accept="image/*,video/*" aria-label="Choose vertical image or video to check safe zones" />
          <div class="drop-ico" aria-hidden="true">📱</div>
          <div class="drop-title">Tap to preview safe zones</div>
          <div class="drop-sub">See red danger zones where buttons &amp; captions cover your text</div>
        </div>
      </div>

      <div class="panel hidden" id="sfWork">
        <div class="chip-row" id="sfPlats" style="margin-bottom:12px;">
          ${Object.entries(SAFE_ZONES)
            .map(([k, v]) => `<button type="button" class="chip ${k === platform ? "active" : ""}" data-pl="${k}">${v.label}</button>`)
            .join("")}
        </div>
        <div style="display:flex;justify-content:center;">
          <div id="sfFrame" style="position:relative;width:min(310px,100%);aspect-ratio:9/16;border-radius:18px;overflow:hidden;background:#0F172A;border:2px solid var(--border);">
            <img id="sfImg" class="hidden" alt="Safe zone preview" style="width:100%;height:100%;object-fit:cover;display:block;" />
            <video id="sfVid" class="hidden" controls playsinline loop muted style="width:100%;height:100%;object-fit:cover;display:block;"></video>
            <div id="sfOverlay" style="position:absolute;inset:0;pointer-events:none;"></div>
          </div>
        </div>
        <div class="stat-bar" style="margin-top:12px;justify-content:center;">
          <span class="badge bad">Red = Covered by UI buttons / caption</span>
          <span class="badge ok">Green box = Safe for text</span>
        </div>
      </div>
    `;

    const overlay = body.querySelector("#sfOverlay");
    function drawZones() {
      const z = SAFE_ZONES[platform];
      overlay.innerHTML = `
        <div style="position:absolute;top:0;left:0;right:0;height:${z.top * 100}%;background:rgba(220,38,38,0.42);"></div>
        <div style="position:absolute;bottom:0;left:0;right:0;height:${z.bottom * 100}%;background:rgba(220,38,38,0.48);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:12px;">CAPTION &amp; AUDIO BAR</div>
        <div style="position:absolute;top:${z.top * 100}%;bottom:${z.bottom * 100}%;right:0;width:${z.right * 100}%;background:rgba(220,38,38,0.42);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:11px;writing-mode:vertical-rl;">LIKE / SHARE</div>
        <div style="position:absolute;top:${z.top * 100}%;bottom:${z.bottom * 100}%;left:${z.left * 100}%;right:${z.right * 100}%;border:2px dashed #34D399;border-radius:8px;"></div>
      `;
    }
    drawZones();

    wireDropzone(body.querySelector("#sfDrop"), (fs) => {
      const f = fs[0];
      if (safeUrl) URL.revokeObjectURL(safeUrl);
      safeUrl = URL.createObjectURL(f);
      const isVid = f.type.startsWith("video/");
      const imgEl = body.querySelector("#sfImg");
      const vidEl = body.querySelector("#sfVid");
      imgEl.classList.toggle("hidden", isVid);
      vidEl.classList.toggle("hidden", !isVid);
      if (isVid) { vidEl.src = safeUrl; vidEl.play().catch(() => {}); }
      else imgEl.src = safeUrl;
      body.querySelector("#sfWork").classList.remove("hidden");
    });

    body.querySelectorAll("#sfPlats .chip").forEach((b) =>
      b.addEventListener("click", () => {
        body.querySelectorAll("#sfPlats .chip").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        platform = b.dataset.pl;
        drawZones();
      })
    );
  }

  function renderTab() {
    root.querySelectorAll(".tab-btn").forEach((b) => {
      const on = b.dataset.tab === tab;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", String(on));
    });
    if (tab === "split") renderSplit();
    else renderSafe();
  }

  root.querySelectorAll(".tab-btn").forEach((b) =>
    b.addEventListener("click", () => {
      tab = b.dataset.tab;
      renderTab();
    })
  );
  renderTab();

  return () => {
    if (safeUrl) URL.revokeObjectURL(safeUrl);
  };
}
