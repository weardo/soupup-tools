import { downloadBlob, formatBytes, loadImageFile, showToast, wireDropzone } from "./app.js";

export function renderConvertTool(root) {
  let files = [];
  let outputs = []; // [{ name, blob, url, origSize }]
  let outFmt = "image/jpeg";
  let outExt = "jpg";
  let quality = 0.88;

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>🔄 Batch Image Converter</h1>
        <p class="tool-sub">Convert unlimited PNG, WebP &amp; JPG photos offline — preview before saving</p>
      </div>
    </div>

    <div class="panel">
      <div class="step-label"><span class="step-num">1</span> Pick as many images as you want</div>
      <div class="dropzone" id="cvDrop">
        <input type="file" accept="image/*" multiple aria-label="Choose images to batch convert" />
        <div class="drop-ico" aria-hidden="true">🗂️</div>
        <div class="drop-title">Tap to select photos (unlimited)</div>
        <div class="drop-sub">WebP ↔ JPG ↔ PNG · Zero uploads · Works in Airplane Mode</div>
      </div>
    </div>

    <div class="panel hidden" id="cvWork">
      <div class="step-label"><span class="step-num">2</span> Pick output format</div>
      <div class="chip-row" id="cvFmts" role="group" aria-label="Output format" style="margin-bottom:12px;">
        <button type="button" class="chip active" aria-pressed="true" data-f="image/jpeg" data-ext="jpg">JPG (Smallest)</button>
        <button type="button" class="chip" aria-pressed="false" data-f="image/png" data-ext="png">PNG (Lossless)</button>
        <button type="button" class="chip" aria-pressed="false" data-f="image/webp" data-ext="webp">WebP (Web Fast)</button>
      </div>

      <div class="field-grid" style="margin-bottom:12px;">
        <div class="field" id="cvQualWrap">
          <label for="cvQual">Quality (<span id="cvQualLbl">88%</span>)</label>
          <input id="cvQual" type="range" min="40" max="100" step="2" value="88" />
        </div>
        <div class="field">
          <label for="cvMaxW">Max Width (optional resize)</label>
          <select id="cvMaxW">
            <option value="0" selected>Keep Original Size</option>
            <option value="1920">1920 px (Full HD)</option>
            <option value="1200">1200 px (Web / Blog)</option>
            <option value="800">800 px (Fast WhatsApp)</option>
          </select>
        </div>
      </div>

      <div class="stat-bar" id="cvStat" style="margin-bottom:10px;"></div>
      <div class="slide-strip" id="cvPreview" style="margin-bottom:14px;"></div>

      <div class="btn-row">
        <button type="button" class="btn btn-save" id="cvSaveBtn">↓ Save Converted</button>
        <button type="button" class="btn" id="cvClearBtn">Clear All</button>
      </div>
    </div>
  `;

  const work = root.querySelector("#cvWork");
  const stat = root.querySelector("#cvStat");
  const prev = root.querySelector("#cvPreview");
  const qualEl = root.querySelector("#cvQual");
  const qualLbl = root.querySelector("#cvQualLbl");
  const qualWrap = root.querySelector("#cvQualWrap");
  const maxWEl = root.querySelector("#cvMaxW");
  const saveBtn = root.querySelector("#cvSaveBtn");

  function clearUrls() {
    outputs.forEach((o) => URL.revokeObjectURL(o.url));
    outputs = [];
  }

  async function convertAllPreview() {
    clearUrls();
    work.classList.toggle("hidden", files.length === 0);
    if (!files.length) return;
    stat.innerHTML = `<span>Converting ${files.length} image(s)...</span>`;

    let totalIn = 0;
    let totalOut = 0;
    for (let i = 0; i < files.length; i++) {
      try {
        const img = await loadImageFile(files[i]);
        const maxW = Number(maxWEl.value) || 0;
        const scale = maxW > 0 && img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(img.naturalWidth * scale));
        c.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const ctx = c.getContext("2d");
        if (outFmt === "image/jpeg") {
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, c.width, c.height);
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, c.width, c.height);
        const blob = await new Promise((r) => c.toBlob(r, outFmt, quality));
        const base = files[i].name.replace(/\.[^.]+$/, "");
        totalIn += files[i].size;
        totalOut += blob.size;
        outputs.push({ name: `${base}.${outExt}`, blob, url: URL.createObjectURL(blob), origSize: files[i].size });
      } catch {}
    }

    stat.innerHTML = `<span class="badge ok">✓ ${outputs.length} ready</span><span>${formatBytes(totalIn)} → ${formatBytes(totalOut)}</span>`;
    prev.innerHTML = outputs
      .slice(0, 24)
      .map(
        (o, i) => `
        <div class="slide-thumb">
          <img src="${o.url}" alt="${o.name}" style="aspect-ratio:1/1;object-fit:cover;" />
          <div style="padding:4px 6px;font-size:11px;color:var(--muted);text-align:center;font-weight:700;">${formatBytes(o.origSize)} → ${formatBytes(o.blob.size)}</div>
          <button type="button" data-dl="${i}">↓ .${outExt.toUpperCase()}</button>
        </div>`
      )
      .join("");
    prev.querySelectorAll("[data-dl]").forEach((b) =>
      b.addEventListener("click", () => {
        const o = outputs[Number(b.dataset.dl)];
        downloadBlob(o.blob, o.name);
      })
    );
    saveBtn.textContent = outputs.length > 1 ? `↓ Save All ${outputs.length} (.zip)` : `↓ Save .${outExt.toUpperCase()}`;
  }

  wireDropzone(root.querySelector("#cvDrop"), (added) => {
    files.push(...added);
    convertAllPreview();
  });

  root.querySelectorAll("#cvFmts .chip").forEach((b) =>
    b.addEventListener("click", () => {
      root.querySelectorAll("#cvFmts .chip").forEach((x) => {
        x.classList.remove("active");
        x.setAttribute("aria-pressed", "false");
      });
      b.classList.add("active");
      b.setAttribute("aria-pressed", "true");
      outFmt = b.dataset.f;
      outExt = b.dataset.ext;
      qualWrap.classList.toggle("hidden", outFmt === "image/png");
      convertAllPreview();
    })
  );

  qualEl.addEventListener("change", () => {
    quality = Number(qualEl.value) / 100;
    qualLbl.textContent = `${qualEl.value}%`;
    convertAllPreview();
  });
  qualEl.addEventListener("input", () => { qualLbl.textContent = `${qualEl.value}%`; });
  maxWEl.addEventListener("change", convertAllPreview);

  root.querySelector("#cvClearBtn").addEventListener("click", () => {
    files = [];
    clearUrls();
    work.classList.add("hidden");
  });

  saveBtn.addEventListener("click", async () => {
    if (!outputs.length) return;
    if (outputs.length === 1) {
      downloadBlob(outputs[0].blob, outputs[0].name);
      showToast(`Saved ${outputs[0].name}!`);
    } else {
      const zip = new window.JSZip();
      outputs.forEach((o) => zip.file(o.name, o.blob));
      const zBlob = await zip.generateAsync({ type: "blob" });
      downloadBlob(zBlob, `converted-${outputs.length}-images.zip`);
      showToast(`Saved ${outputs.length} images ZIP!`);
    }
  });

  return clearUrls;
}
