import { downloadBlob, formatBytes, loadImageFile, showToast, wireDropzone } from "./app.js";

export function renderBgRemoveTool(root) {
  let srcImg = null;
  let srcFile = null;
  let aiMaskCanvas = null; // Full-res grayscale alpha mask from MODNet / RMBG-1.4
  let engine = "modnet"; // 'modnet' | 'rmbg' | 'color'
  let pickRgb = null;
  let fillBg = "transparent";

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>🪄 AI Background Remover</h1>
        <p class="tool-sub">Real local neural AI (keeps faces &amp; hair crisp!) + 1-tap Passport White / Blue swap — zero uploads</p>
      </div>
    </div>

    <div class="tool-split">
      <div class="tool-col">
        <div class="panel">
          <div class="step-label"><span class="step-num">1</span> Pick a portrait, product, logo, or signature</div>
          <div class="dropzone" id="bgDrop">
            <input type="file" accept="image/*" aria-label="Choose image for AI background removal" />
            <div class="drop-ico" aria-hidden="true">🪄</div>
            <div class="drop-title">Tap to choose photo</div>
            <div class="drop-sub">Never leaves your phone · Unlimited HD PNG cutouts</div>
          </div>
        </div>

        <div class="panel hidden" id="bgControls">
          <div class="step-label"><span class="step-num">2</span> Choose Cutout Engine</div>
          <div class="tab-row" role="tablist" aria-label="Background removal engine" style="margin-bottom:12px;">
            <button type="button" role="tab" aria-selected="true" class="tab-btn active" data-eng="modnet">✨ Portrait AI (~6.5 MB)</button>
            <button type="button" role="tab" aria-selected="false" class="tab-btn" data-eng="rmbg">📦 Objects &amp; All (~44 MB)</button>
            <button type="button" role="tab" aria-selected="false" class="tab-btn" data-eng="color">⚡ Instant Solid BG</button>
          </div>

          <div id="bgAiRow">
            <div class="btn-row" style="margin-bottom:10px;">
              <button type="button" class="btn btn-primary" id="bgRunAiBtn" style="flex:1 1 200px;">✨ Run Local AI Cutout</button>
            </div>
            <div id="bgProgWrap" class="hidden" style="margin-bottom:10px;">
              <div class="stat-bar" id="bgStatus" style="margin-bottom:6px;">Loading AI model...</div>
              <div style="height:8px;border-radius:99px;background:var(--soft);overflow:hidden;">
                <div id="bgBar" style="height:100%;width:10%;background:var(--primary);transition:width 0.15s;"></div>
              </div>
            </div>
            <div class="field" id="bgEdgeWrap" style="margin-bottom:10px;">
              <label for="bgEdge">AI Edge Crispness (<span id="bgEdgeLbl">50</span>)</label>
              <input id="bgEdge" type="range" min="10" max="90" value="50" />
            </div>
          </div>

          <div id="bgColorRow" class="hidden">
            <div class="field-grid" style="margin-bottom:10px;">
              <div class="field">
                <label for="bgTol">Color Strength (<span id="bgTolLbl">36</span>)</label>
                <input id="bgTol" type="range" min="8" max="110" value="36" />
              </div>
              <div class="field">
                <label for="bgMode">Solid-BG Mode</label>
                <select id="bgMode">
                  <option value="flood" selected>Edge Flood-Fill</option>
                  <option value="global">Global Cutout (Logos/Sign)</option>
                </select>
              </div>
            </div>
            <div style="font-size:12.5px;color:var(--muted);margin-bottom:10px;">Tip: Tap any background spot on the preview to sample its exact color.</div>
          </div>

          <div class="step-label" style="margin-top:6px;"><span class="step-num">3</span> New Background (instant swap)</div>
          <div class="chip-row" id="bgFillRow" role="group" aria-label="Replacement background">
            <button type="button" class="chip active" aria-pressed="true" data-fill="transparent">Transparent PNG</button>
            <button type="button" class="chip" aria-pressed="false" data-fill="#FFFFFF">Pure White</button>
            <button type="button" class="chip" aria-pressed="false" data-fill="#DBEAFE">Passport Blue</button>
            <label class="chip" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
              Custom
              <input id="bgCustomColor" type="color" value="#F8FAFC" style="width:22px;height:22px;border:none;padding:0;background:none;cursor:pointer;" aria-label="Custom background fill color" />
            </label>
          </div>
        </div>
      </div>

      <div class="tool-col tool-sticky">
        <div class="panel hidden" id="bgPreviewPanel">
          <div class="step-label"><span class="step-num">👁</span> Live Cutout Preview</div>
          <div class="canvas-stage" style="background:repeating-conic-gradient(#CBD5E1 0% 25%, #FFFFFF 0% 50%) 50% / 16px 16px;padding:8px;margin-bottom:12px;">
            <canvas id="bgCanvas" style="cursor:crosshair;border-radius:8px;max-height:460px;"></canvas>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-save" id="bgSaveBtn">↓ Save Transparent PNG</button>
            <button type="button" class="btn" id="bgOrigBtn">Hold Original</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const ctrlPanel = root.querySelector("#bgControls");
  const prevPanel = root.querySelector("#bgPreviewPanel");
  const canvas = root.querySelector("#bgCanvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const runAiBtn = root.querySelector("#bgRunAiBtn");
  const progWrap = root.querySelector("#bgProgWrap");
  const statusEl = root.querySelector("#bgStatus");
  const barEl = root.querySelector("#bgBar");
  const edgeEl = root.querySelector("#bgEdge");
  const tolEl = root.querySelector("#bgTol");
  const modeEl = root.querySelector("#bgMode");
  const saveBtn = root.querySelector("#bgSaveBtn");
  const customCol = root.querySelector("#bgCustomColor");

  function drawOriginal() {
    if (!srcImg) return;
    canvas.width = srcImg.naturalWidth;
    canvas.height = srcImg.naturalHeight;
    ctx.drawImage(srcImg, 0, 0);
  }

  function applyFillBg(w, h) {
    if (fillBg !== "transparent") {
      ctx.save();
      ctx.globalCompositeOperation = "destination-over";
      ctx.fillStyle = fillBg;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }

  function compositeFromAiMask() {
    if (!srcImg || !aiMaskCanvas) return drawOriginal();
    const w = srcImg.naturalWidth;
    const h = srcImg.naturalHeight;
    canvas.width = w;
    canvas.height = h;
    ctx.drawImage(srcImg, 0, 0, w, h);
    const imgData = ctx.getImageData(0, 0, w, h);
    const maskData = aiMaskCanvas.getContext("2d").getImageData(0, 0, w, h).data;
    const d = imgData.data;

    // Edge crispness slider (10 = soft feathered hair, 90 = sharp hard cutoff)
    const crisp = Number(edgeEl.value) || 50;
    root.querySelector("#bgEdgeLbl").textContent = crisp;
    const low = Math.max(0, (crisp - 38) * 3.2);
    const high = Math.min(255, 255 - (crisp - 50) * 1.4);
    const span = Math.max(10, high - low);

    for (let i = 0; i < d.length; i += 4) {
      const m = maskData[i];
      if (m <= low) d[i + 3] = 0;
      else if (m >= high) d[i + 3] = 255;
      else d[i + 3] = Math.round(((m - low) / span) * 255);
    }
    ctx.putImageData(imgData, 0, 0);
    applyFillBg(w, h);
  }

  function renderColorFallback() {
    if (!srcImg) return;
    const w = srcImg.naturalWidth;
    const h = srcImg.naturalHeight;
    canvas.width = w;
    canvas.height = h;
    ctx.drawImage(srcImg, 0, 0, w, h);
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;
    const [tr, tg, tb] = pickRgb || [d[0], d[1], d[2]];
    const tol = Number(tolEl.value) * 2.1;
    root.querySelector("#bgTolLbl").textContent = tolEl.value;
    const feather = tol + 28;
    const distAt = (p) => Math.abs(d[p] - tr) + Math.abs(d[p + 1] - tg) + Math.abs(d[p + 2] - tb);

    if (modeEl.value === "global") {
      for (let i = 0; i < d.length; i += 4) {
        const dist = distAt(i);
        if (dist <= tol) d[i + 3] = 0;
        else if (dist < feather) d[i + 3] = Math.round(((dist - tol) / 28) * 255);
      }
    } else {
      const visited = new Uint8Array(w * h);
      const q = new Int32Array(w * h);
      let head = 0, tail = 0;
      const seed = (x, y) => {
        const id = y * w + x;
        if (visited[id]) return;
        if (distAt(id * 4) <= feather) { visited[id] = 1; q[tail++] = id; }
      };
      for (let x = 0; x < w; x += 2) { seed(x, 0); seed(x, h - 1); }
      for (let y = 0; y < h; y += 2) { seed(0, y); seed(w - 1, y); }
      while (head < tail) {
        const cur = q[head++];
        const p = cur * 4;
        const dist = distAt(p);
        d[p + 3] = dist <= tol ? 0 : Math.round(((dist - tol) / 28) * 255);
        const cx = cur % w;
        const cy = (cur - cx) / w;
        if (cx > 0) seed(cx - 1, cy);
        if (cx + 1 < w) seed(cx + 1, cy);
        if (cy > 0) seed(cx, cy - 1);
        if (cy + 1 < h) seed(cx, cy + 1);
      }
    }
    ctx.putImageData(imgData, 0, 0);
    applyFillBg(w, h);
  }

  function redraw() {
    if (engine === "color") renderColorFallback();
    else compositeFromAiMask();
  }

  async function executeAi() {
    if (!srcImg || engine === "color") return;
    runAiBtn.disabled = true;
    progWrap.classList.remove("hidden");
    statusEl.textContent = "Loading local neural segmentation AI...";
    barEl.style.width = "10%";
    try {
      const { runBgRemovalAI } = await import("./ai-models.js");
      aiMaskCanvas = await runBgRemovalAI(srcImg, engine, ({ text, pct }) => {
        statusEl.textContent = text;
        barEl.style.width = `${pct}%`;
      });
      statusEl.innerHTML = `<span class="badge ok">✓ Clean AI Cutout</span><span>Faces &amp; subject preserved · Swap background below</span>`;
      compositeFromAiMask();
      showToast("AI cutout ready! Swap background or save PNG.");
    } catch (err) {
      statusEl.innerHTML = `<span class="badge bad">⚠ ${err.message || "AI download failed (needs internet once to cache)"}</span>`;
    } finally {
      runAiBtn.disabled = false;
    }
  }

  root.querySelectorAll(".tab-btn").forEach((b) =>
    b.addEventListener("click", () => {
      engine = b.dataset.eng;
      root.querySelectorAll(".tab-btn").forEach((x) => {
        const on = x.dataset.eng === engine;
        x.classList.toggle("active", on);
        x.setAttribute("aria-selected", String(on));
      });
      root.querySelector("#bgAiRow").classList.toggle("hidden", engine === "color");
      root.querySelector("#bgColorRow").classList.toggle("hidden", engine !== "color");
      runAiBtn.textContent = engine === "rmbg" ? "✨ Run Universal AI (~44 MB once)" : "✨ Run Portrait AI (~6.5 MB once)";
      if (engine === "color") renderColorFallback();
      else if (aiMaskCanvas) compositeFromAiMask();
      else drawOriginal();
    })
  );

  canvas.addEventListener("click", (e) => {
    if (!srcImg || engine !== "color") return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) * srcImg.naturalWidth) / rect.width);
    const y = Math.floor(((e.clientY - rect.top) * srcImg.naturalHeight) / rect.height);
    const tmp = document.createElement("canvas");
    tmp.width = srcImg.naturalWidth; tmp.height = srcImg.naturalHeight;
    const tc = tmp.getContext("2d");
    tc.drawImage(srcImg, 0, 0);
    const px = tc.getImageData(x, y, 1, 1).data;
    pickRgb = [px[0], px[1], px[2]];
    renderColorFallback();
    showToast("Sampled background color!");
  });

  wireDropzone(root.querySelector("#bgDrop"), async (fs) => {
    srcFile = fs[0];
    srcImg = await loadImageFile(srcFile);
    aiMaskCanvas = null;
    pickRgb = null;
    ctrlPanel.classList.remove("hidden");
    prevPanel.classList.remove("hidden");
    progWrap.classList.add("hidden");
    if (engine === "color") renderColorFallback();
    else {
      drawOriginal();
      showToast("Photo loaded! Tap Run Local AI Cutout (keeps faces intact).");
    }
  });

  runAiBtn.addEventListener("click", executeAi);
  edgeEl.addEventListener("input", () => { if (aiMaskCanvas) compositeFromAiMask(); });
  tolEl.addEventListener("input", renderColorFallback);
  modeEl.addEventListener("change", renderColorFallback);

  root.querySelectorAll("#bgFillRow button[data-fill]").forEach((b) =>
    b.addEventListener("click", () => {
      root.querySelectorAll("#bgFillRow .chip").forEach((x) => {
        x.classList.remove("active");
        if (x.tagName === "BUTTON") x.setAttribute("aria-pressed", "false");
      });
      b.classList.add("active");
      b.setAttribute("aria-pressed", "true");
      fillBg = b.dataset.fill;
      saveBtn.textContent = fillBg === "transparent" ? "↓ Save Transparent PNG" : "↓ Save New-BG PNG";
      redraw();
    })
  );
  customCol.addEventListener("input", () => {
    root.querySelectorAll("#bgFillRow .chip").forEach((x) => {
      x.classList.remove("active");
      if (x.tagName === "BUTTON") x.setAttribute("aria-pressed", "false");
    });
    customCol.closest(".chip").classList.add("active");
    fillBg = customCol.value;
    saveBtn.textContent = "↓ Save New-BG PNG";
    redraw();
  });

  const origBtn = root.querySelector("#bgOrigBtn");
  origBtn.addEventListener("pointerdown", drawOriginal);
  origBtn.addEventListener("pointerup", redraw);
  origBtn.addEventListener("pointerleave", redraw);

  saveBtn.addEventListener("click", async () => {
    if (!srcImg) return;
    const blob = await new Promise((r) => canvas.toBlob(r, "image/png"));
    const base = (srcFile?.name || "cutout").replace(/\.[^.]+$/, "");
    downloadBlob(blob, `${base}-cutout.png`);
    showToast(`Saved crisp PNG (${formatBytes(blob.size)})!`);
  });
}
