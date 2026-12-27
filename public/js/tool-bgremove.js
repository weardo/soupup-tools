import { downloadBlob, formatBytes, loadImageFile, showToast, wireDropzone } from "./app.js";

export function renderBgRemoveTool(root) {
  let srcImg = null;
  let srcFile = null;
  let pickRgb = null; // null = auto-sample corners
  let fillBg = "transparent"; // 'transparent' | '#FFFFFF' | '#2563EB' | custom hex

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>✂️ Background Remover</h1>
        <p class="tool-sub">Instant transparent PNG cutout — tap any background color, 100% offline</p>
      </div>
    </div>

    <div class="panel">
      <div class="step-label"><span class="step-num">1</span> Pick a product shot, logo, signature, or portrait</div>
      <div class="dropzone" id="bgDrop">
        <input type="file" accept="image/*" aria-label="Choose image for background removal" />
        <div class="drop-ico" aria-hidden="true">🪄</div>
        <div class="drop-title">Tap to choose photo</div>
        <div class="drop-sub">Instant local cutout · No upload · Unlimited HD PNGs</div>
      </div>
    </div>

    <div class="panel hidden" id="bgWork">
      <div class="step-label"><span class="step-num">2</span> Tap the background on the preview (or adjust strength)</div>
      <div class="field-grid" style="margin-bottom:10px;">
        <div class="field">
          <label for="bgTol">Removal Strength (<span id="bgTolLbl">38</span>)</label>
          <input id="bgTol" type="range" min="8" max="110" value="38" />
        </div>
        <div class="field">
          <label for="bgMode">Mode</label>
          <select id="bgMode">
            <option value="flood" selected>Edge Flood-Fill (keeps inside colors safe)</option>
            <option value="global">Global Color Cutout (logos &amp; signatures)</option>
          </select>
        </div>
      </div>
      <div class="chip-row" id="bgFillRow" role="group" aria-label="Replacement background" style="margin-bottom:10px;">
        <button type="button" class="chip active" aria-pressed="true" data-fill="transparent">Transparent PNG</button>
        <button type="button" class="chip" aria-pressed="false" data-fill="#FFFFFF">Pure White</button>
        <button type="button" class="chip" aria-pressed="false" data-fill="#DBEAFE">Passport Light Blue</button>
        <label class="chip" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
          Custom
          <input id="bgCustomColor" type="color" value="#F8FAFC" style="width:24px;height:24px;border:none;padding:0;background:none;cursor:pointer;" aria-label="Custom background fill color" />
        </label>
      </div>
      <div class="canvas-stage" style="background:repeating-conic-gradient(#CBD5E1 0% 25%, #FFFFFF 0% 50%) 50% / 16px 16px;padding:8px;">
        <canvas id="bgCanvas" style="cursor:crosshair;border-radius:8px;max-height:420px;"></canvas>
      </div>
      <div class="btn-row" style="margin-top:14px;">
        <button type="button" class="btn btn-save" id="bgSaveBtn">↓ Save Transparent PNG</button>
        <button type="button" class="btn" id="bgResetBtn">Auto Corners</button>
      </div>
    </div>
  `;

  const work = root.querySelector("#bgWork");
  const canvas = root.querySelector("#bgCanvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const tolEl = root.querySelector("#bgTol");
  const tolLbl = root.querySelector("#bgTolLbl");
  const modeEl = root.querySelector("#bgMode");

  function renderCutout() {
    if (!srcImg) return;
    const w = srcImg.naturalWidth;
    const h = srcImg.naturalHeight;
    canvas.width = w;
    canvas.height = h;
    ctx.drawImage(srcImg, 0, 0, w, h);
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;

    // Sample corner median if user hasn't tapped a custom background color
    let tr, tg, tb;
    if (pickRgb) {
      [tr, tg, tb] = pickRgb;
    } else {
      const idx = 0;
      tr = d[idx]; tg = d[idx + 1]; tb = d[idx + 2];
    }

    const tol = Number(tolEl.value) * 2.1;
    tolLbl.textContent = tolEl.value;
    const feather = tol + 28;
    const distAt = (p) => Math.abs(d[p] - tr) + Math.abs(d[p + 1] - tg) + Math.abs(d[p + 2] - tb);

    if (modeEl.value === "global") {
      for (let i = 0; i < d.length; i += 4) {
        const dist = distAt(i);
        if (dist <= tol) d[i + 3] = 0;
        else if (dist < feather) d[i + 3] = Math.round(((dist - tol) / 28) * 255);
      }
    } else {
      // Fast 4-corner BFS flood-fill so matching colors inside the subject stay intact!
      const visited = new Uint8Array(w * h);
      const q = new Int32Array(w * h);
      let head = 0, tail = 0;
      const seed = (x, y) => {
        const id = y * w + x;
        if (visited[id]) return;
        const dist = distAt(id * 4);
        if (dist <= feather) {
          visited[id] = 1;
          q[tail++] = id;
        }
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
    if (fillBg !== "transparent") {
      ctx.save();
      ctx.globalCompositeOperation = "destination-over";
      ctx.fillStyle = fillBg;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }

  canvas.addEventListener("click", (e) => {
    if (!srcImg) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) * srcImg.naturalWidth) / rect.width);
    const y = Math.floor(((e.clientY - rect.top) * srcImg.naturalHeight) / rect.height);
    const tmp = document.createElement("canvas");
    tmp.width = srcImg.naturalWidth;
    tmp.height = srcImg.naturalHeight;
    const tc = tmp.getContext("2d");
    tc.drawImage(srcImg, 0, 0);
    const px = tc.getImageData(x, y, 1, 1).data;
    pickRgb = [px[0], px[1], px[2]];
    renderCutout();
    showToast("Sampled tapped background color!");
  });

  wireDropzone(root.querySelector("#bgDrop"), async (fs) => {
    srcFile = fs[0];
    srcImg = await loadImageFile(srcFile);
    pickRgb = null;
    work.classList.remove("hidden");
    renderCutout();
    showToast("Background removed! Tap any spot to fine-tune.");
  });

  tolEl.addEventListener("input", renderCutout);
  modeEl.addEventListener("change", renderCutout);
  const saveBtn = root.querySelector("#bgSaveBtn");
  const customCol = root.querySelector("#bgCustomColor");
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
      renderCutout();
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
    renderCutout();
  });
  root.querySelector("#bgResetBtn").addEventListener("click", () => { pickRgb = null; renderCutout(); });
  saveBtn.addEventListener("click", async () => {
    if (!srcImg) return;
    const blob = await new Promise((r) => canvas.toBlob(r, "image/png"));
    const base = (srcFile?.name || "cutout").replace(/\.[^.]+$/, "");
    downloadBlob(blob, `${base}-cutout.png`);
    showToast(`Saved transparent PNG (${formatBytes(blob.size)})!`);
  });
}
