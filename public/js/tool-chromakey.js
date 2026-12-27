import { downloadBlob, loadImageFile, showToast, wireDropzone } from "./app.js";

export function renderChromaKeyTool(root) {
  let fgType = null; // 'video' | 'image'
  let fgEl = null;
  let fgUrl = null;
  let bgImg = null;
  let bgSolid = "transparent";
  let keyRgb = [0, 220, 0];
  let rafId = null;
  let recording = false;
  let mediaRec = null;

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>🟩 Green Screen Compositor</h1>
        <p class="tool-sub">Remove green screen &amp; place over any background locally — made for <a href="https://greenscreen.soupup.ai/" target="_blank" rel="noopener" style="color:var(--primary);font-weight:700;">greenscreen.soupup.ai</a> clips</p>
      </div>
    </div>

    <div class="tool-split">
      <div class="tool-col">
        <div class="panel">
          <div class="step-label"><span class="step-num">1</span> Pick your green screen video or image</div>
          <div class="dropzone" id="ckFgDrop">
            <input type="file" accept="video/*,image/*" aria-label="Choose green screen video or image" />
            <div class="drop-ico" aria-hidden="true">🟩</div>
            <div class="drop-title">Tap to pick green screen MP4 or image</div>
            <div class="drop-sub">Auto-detects green key color · Spill suppression · 100% offline in browser</div>
          </div>
        </div>

        <div class="panel hidden" id="ckCtrl">
          <div class="step-label"><span class="step-num">2</span> Pick background &amp; fine-tune chroma key</div>
          <div class="chip-row" id="ckBgRow" role="group" aria-label="Background backdrop" style="margin-bottom:10px;">
            <button type="button" class="chip active" aria-pressed="true" data-bg="transparent">Transparent</button>
            <button type="button" class="chip" aria-pressed="false" data-bg="#0F172A">Studio Dark</button>
            <button type="button" class="chip" aria-pressed="false" data-bg="#FFFFFF">Pure White</button>
            <button type="button" class="chip" aria-pressed="false" data-bg="image">🖼️ Custom BG</button>
          </div>
          <input id="ckBgFile" type="file" accept="image/*" class="hidden" aria-label="Choose background image" />

          <div class="field-grid" style="margin-bottom:10px;">
            <div class="field"><label for="ckTol">Key Strength (<span id="ckTolLbl">58</span>)</label><input id="ckTol" type="range" min="15" max="135" value="58" /></div>
            <div class="field"><label for="ckSpill">Green Spill Cleanup (<span id="ckSpillLbl">75%</span>)</label><input id="ckSpill" type="range" min="0" max="100" value="75" /></div>
            <div class="field"><label for="ckScale">Overlay Scale (<span id="ckScaleLbl">100%</span>)</label><input id="ckScale" type="range" min="30" max="140" value="100" /></div>
          </div>
        </div>
      </div>

      <div class="tool-col tool-sticky">
        <div class="panel hidden" id="ckWork">
          <div class="step-label"><span class="step-num">3</span> Live Composite Preview &amp; Export</div>
          <div class="canvas-stage" style="background:repeating-conic-gradient(#CBD5E1 0% 25%, #FFFFFF 0% 50%) 50% / 16px 16px;padding:8px;margin-bottom:12px;">
            <canvas id="ckCanvas" style="border-radius:8px;max-height:420px;"></canvas>
          </div>

          <div class="btn-row">
            <button type="button" class="btn btn-primary hidden" id="ckPlayBtn">▶ Play / Pause</button>
            <button type="button" class="btn btn-save" id="ckPngBtn">↓ Save Frame (PNG)</button>
            <button type="button" class="btn btn-primary hidden" id="ckRecBtn">🔴 Record Video (WebM)</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const ctrlPanel = root.querySelector("#ckCtrl");
  const work = root.querySelector("#ckWork");
  const canvas = root.querySelector("#ckCanvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const off = document.createElement("canvas");
  const octx = off.getContext("2d", { willReadFrequently: true });
  const tolEl = root.querySelector("#ckTol");
  const spillEl = root.querySelector("#ckSpill");
  const scaleEl = root.querySelector("#ckScale");
  const playBtn = root.querySelector("#ckPlayBtn");
  const recBtn = root.querySelector("#ckRecBtn");
  const bgFileEl = root.querySelector("#ckBgFile");

  function autoDetectGreen() {
    if (!fgEl) return;
    const w = fgType === "video" ? fgEl.videoWidth : fgEl.naturalWidth;
    const h = fgType === "video" ? fgEl.videoHeight : fgEl.naturalHeight;
    if (!w || !h) return;
    off.width = Math.min(w, 640);
    off.height = Math.round((off.width * h) / w);
    octx.drawImage(fgEl, 0, 0, off.width, off.height);
    const d = octx.getImageData(0, 0, off.width, off.height).data;
    // Sample corners for strongest green chroma key pixel
    const pts = [[4, 4], [off.width - 5, 4], [4, off.height - 5], [off.width - 5, off.height - 5]];
    for (const [x, y] of pts) {
      const i = (y * off.width + x) * 4;
      if (d[i + 1] > d[i] + 25 && d[i + 1] > d[i + 2] + 25) {
        keyRgb = [d[i], d[i + 1], d[i + 2]];
        return;
      }
    }
    keyRgb = [0, 210, 0];
  }

  function renderFrame() {
    if (!fgEl) return;
    const w = fgType === "video" ? fgEl.videoWidth : fgEl.naturalWidth;
    const h = fgType === "video" ? fgEl.videoHeight : fgEl.naturalHeight;
    if (!w || !h) return;

    const cw = Math.min(w, 720);
    const ch = Math.round((cw * h) / w);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw; canvas.height = ch;
      off.width = cw; off.height = ch;
    }

    octx.drawImage(fgEl, 0, 0, cw, ch);
    const frame = octx.getImageData(0, 0, cw, ch);
    const d = frame.data;
    const tol = Number(tolEl.value) * 2.2;
    const spill = Number(spillEl.value) / 100;
    const [kr, kg, kb] = keyRgb;
    root.querySelector("#ckTolLbl").textContent = tolEl.value;
    root.querySelector("#ckSpillLbl").textContent = `${spillEl.value}%`;
    root.querySelector("#ckScaleLbl").textContent = `${scaleEl.value}%`;

    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const greenExcess = g - Math.max(r, b);
      if (greenExcess > 14 && g > 70) {
        const dist = Math.abs(r - kr) + Math.abs(g - kg) + Math.abs(b - kb);
        if (dist < tol) {
          d[i + 3] = 0;
        } else if (dist < tol + 55) {
          d[i + 3] = Math.round(((dist - tol) / 55) * 255);
          if (spill > 0) d[i + 1] = Math.round(g - greenExcess * spill);
        } else if (spill > 0) {
          d[i + 1] = Math.round(g - greenExcess * spill * 0.65);
        }
      }
    }
    octx.putImageData(frame, 0, 0);

    ctx.clearRect(0, 0, cw, ch);
    if (bgSolid === "image" && bgImg) {
      const sc = Math.max(cw / bgImg.naturalWidth, ch / bgImg.naturalHeight);
      const dw = bgImg.naturalWidth * sc, dh = bgImg.naturalHeight * sc;
      ctx.drawImage(bgImg, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    } else if (bgSolid !== "transparent" && bgSolid !== "image") {
      ctx.fillStyle = bgSolid;
      ctx.fillRect(0, 0, cw, ch);
    }

    const sc = Number(scaleEl.value) / 100;
    const fw = cw * sc, fh = ch * sc;
    ctx.drawImage(off, (cw - fw) / 2, (ch - fh) / 2, fw, fh);
  }

  function loop() {
    renderFrame();
    if (fgType === "video" && fgEl && !fgEl.paused && !fgEl.ended) {
      rafId = requestAnimationFrame(loop);
    }
  }

  wireDropzone(root.querySelector("#ckFgDrop"), async (fs) => {
    const f = fs[0];
    cancelAnimationFrame(rafId);
    if (fgUrl) URL.revokeObjectURL(fgUrl);
    if (f.type.startsWith("video/") || /\.(mp4|webm|mov)$/i.test(f.name)) {
      fgType = "video";
      fgUrl = URL.createObjectURL(f);
      const v = document.createElement("video");
      v.src = fgUrl; v.loop = true; v.muted = true; v.playsInline = true;
      await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = rej; });
      fgEl = v;
      autoDetectGreen();
      ctrlPanel.classList.remove("hidden");
      work.classList.remove("hidden");
      playBtn.classList.remove("hidden");
      recBtn.classList.remove("hidden");
      v.play().catch(() => {});
      loop();
    } else {
      fgType = "image";
      fgEl = await loadImageFile(f);
      autoDetectGreen();
      ctrlPanel.classList.remove("hidden");
      work.classList.remove("hidden");
      playBtn.classList.add("hidden");
      recBtn.classList.add("hidden");
      renderFrame();
    }
    showToast("Green screen keyed automatically!");
  });

  root.querySelectorAll("#ckBgRow .chip").forEach((b) =>
    b.addEventListener("click", () => {
      if (b.dataset.bg === "image") { bgFileEl.click(); return; }
      root.querySelectorAll("#ckBgRow .chip").forEach((x) => { x.classList.remove("active"); x.setAttribute("aria-pressed", "false"); });
      b.classList.add("active"); b.setAttribute("aria-pressed", "true");
      bgSolid = b.dataset.bg;
      renderFrame();
    })
  );
  bgFileEl.addEventListener("change", async () => {
    if (!bgFileEl.files?.length) return;
    bgImg = await loadImageFile(bgFileEl.files[0]);
    bgSolid = "image";
    root.querySelectorAll("#ckBgRow .chip").forEach((x) => {
      const on = x.dataset.bg === "image";
      x.classList.toggle("active", on);
      x.setAttribute("aria-pressed", String(on));
    });
    renderFrame();
    showToast("Background photo applied!");
  });

  [tolEl, spillEl, scaleEl].forEach((el) => el.addEventListener("input", renderFrame));
  playBtn.addEventListener("click", () => {
    if (fgType !== "video" || !fgEl) return;
    if (fgEl.paused) { fgEl.play().catch(() => {}); loop(); }
    else { fgEl.pause(); cancelAnimationFrame(rafId); }
  });

  root.querySelector("#ckPngBtn").addEventListener("click", async () => {
    renderFrame();
    const blob = await new Promise((r) => canvas.toBlob(r, "image/png"));
    downloadBlob(blob, "greenscreen-composite.png");
    showToast("Saved composited PNG!");
  });

  recBtn.addEventListener("click", () => {
    if (fgType !== "video" || !fgEl) return;
    if (recording) {
      mediaRec?.stop();
      recording = false;
      recBtn.textContent = "🔴 Record & Save Video (WebM)";
      return;
    }
    const stream = canvas.captureStream(30);
    const chunks = [];
    mediaRec = new MediaRecorder(stream, { mimeType: MediaRecorder.isTypeSupported("video/webm;codecs=vp9") ? "video/webm;codecs=vp9" : "video/webm" });
    mediaRec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    mediaRec.onstop = () => {
      const blob = new Blob(chunks, { type: "video/webm" });
      downloadBlob(blob, "greenscreen-composite.webm");
      showToast("Saved composited WebM video!");
    };
    fgEl.currentTime = 0;
    fgEl.play().catch(() => {});
    loop();
    mediaRec.start();
    recording = true;
    recBtn.textContent = "■ Stop & Download Video";
    showToast("Recording composite... tap Stop when done!");
  });

  return () => {
    cancelAnimationFrame(rafId);
    if (fgUrl) URL.revokeObjectURL(fgUrl);
  };
}
