import { downloadBlob, formatBytes, getPdfJs, showToast, wireDropzone } from "./app.js";

async function renderPdfPreviewStrip(pdfBytes, containerEl, maxThumbs = 6) {
  containerEl.innerHTML = `<div class="stat-bar">Rendering preview...</div>`;
  try {
    const pdfjs = await getPdfJs();
    const doc = await pdfjs.getDocument({ data: pdfBytes.slice ? pdfBytes.slice(0) : pdfBytes }).promise;
    const count = Math.min(doc.numPages, maxThumbs);
    const wrap = document.createElement("div");
    wrap.className = "slide-strip";
    for (let i = 1; i <= count; i++) {
      const pg = await doc.getPage(i);
      const vp = pg.getViewport({ scale: 0.45 });
      const c = document.createElement("canvas");
      c.width = vp.width;
      c.height = vp.height;
      await pg.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
      const card = document.createElement("div");
      card.className = "slide-thumb";
      card.innerHTML = `<img src="${c.toDataURL("image/jpeg", 0.8)}" alt="Page ${i} preview" style="aspect-ratio:auto;object-fit:contain;background:#fff;" /><div style="text-align:center;font-size:11.5px;font-weight:700;padding:5px;color:var(--muted);">Page ${i}</div>`;
      wrap.appendChild(card);
    }
    containerEl.innerHTML = `<div class="stat-bar" style="margin-bottom:8px;"><span class="badge ok">✓ Preview ready</span><span>${doc.numPages} page${doc.numPages > 1 ? "s" : ""} · ${formatBytes(pdfBytes.byteLength || pdfBytes.length)}</span></div>`;
    containerEl.appendChild(wrap);
  } catch {
    containerEl.innerHTML = `<div class="stat-bar"><span class="badge ok">✓ PDF ready (${formatBytes(pdfBytes.byteLength || pdfBytes.length)})</span></div>`;
  }
}

export function renderPdfTool(root, { preset } = {}) {
  let tab = preset === "unlock" ? "unlock" : "merge";

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>📄 Offline PDF Helper</h1>
        <p class="tool-sub">Unlock bank/Aadhaar PDFs, merge, compress or sign — preview before saving</p>
      </div>
    </div>

    <div class="tab-row cols-4" role="tablist" aria-label="PDF tools" style="margin-bottom:14px;">
      <button type="button" role="tab" aria-selected="${tab === "merge"}" class="tab-btn ${tab === "merge" ? "active" : ""}" data-tab="merge">➕ Merge</button>
      <button type="button" role="tab" aria-selected="${tab === "unlock"}" class="tab-btn ${tab === "unlock" ? "active" : ""}" data-tab="unlock">🔓 Unlock</button>
      <button type="button" role="tab" aria-selected="${tab === "compress"}" class="tab-btn ${tab === "compress" ? "active" : ""}" data-tab="compress">📦 Compress</button>
      <button type="button" role="tab" aria-selected="${tab === "sign"}" class="tab-btn ${tab === "sign" ? "active" : ""}" data-tab="sign">✍️ Sign</button>
    </div>

    <div id="pdfBody"></div>
  `;

  const body = root.querySelector("#pdfBody");

  function renderTab() {
    root.querySelectorAll(".tab-btn").forEach((b) => {
      const on = b.dataset.tab === tab;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", String(on));
    });
    if (tab === "merge") renderMerge();
    else if (tab === "unlock") renderUnlock();
    else if (tab === "compress") renderCompress();
    else renderSign();
  }

  // --- TAB 1: MERGE ---
  function renderMerge() {
    let files = [];
    let outBytes = null;
    body.innerHTML = `
      <div class="panel">
        <div class="step-label"><span class="step-num">1</span> Add 2 or more PDFs</div>
        <div class="dropzone" id="mDrop">
          <input type="file" accept="application/pdf" multiple aria-label="Choose PDF files to merge" />
          <div class="drop-ico" aria-hidden="true">📚</div>
          <div class="drop-title">Tap to add PDF files</div>
          <div class="drop-sub">Select multiple files at once or add one by one</div>
        </div>
        <div class="file-list" id="mList" style="margin-top:12px;"></div>
        <div class="btn-row" style="margin-top:14px;">
          <button type="button" class="btn btn-primary" id="mBuildBtn" disabled>👁 Merge &amp; Preview</button>
        </div>
      </div>
      <div class="panel hidden" id="mOut">
        <div class="step-label"><span class="step-num">2</span> Preview merged pages before saving</div>
        <div id="mPreview" style="margin-bottom:12px;"></div>
        <div class="btn-row">
          <button type="button" class="btn btn-save" id="mSaveBtn">↓ Save Merged PDF</button>
        </div>
      </div>
    `;
    const list = body.querySelector("#mList");
    const buildBtn = body.querySelector("#mBuildBtn");
    const outPanel = body.querySelector("#mOut");

    function redraw() {
      outBytes = null;
      outPanel.classList.add("hidden");
      list.innerHTML = files
        .map(
          (f, i) => `
          <div class="file-row">
            <span>${i + 1}. ${f.name} (${formatBytes(f.size)})</span>
            <div style="display:flex;gap:6px;flex-shrink:0;">
              <button type="button" class="chip" style="min-height:36px;padding:0 10px;" data-up="${i}" aria-label="Move up">↑</button>
              <button type="button" class="chip" style="min-height:36px;padding:0 10px;" data-rm="${i}" aria-label="Remove">✕</button>
            </div>
          </div>`
        )
        .join("");
      buildBtn.disabled = files.length < 2;
      list.querySelectorAll("[data-up]").forEach((b) =>
        b.addEventListener("click", () => {
          const i = Number(b.dataset.up);
          if (i > 0) { [files[i - 1], files[i]] = [files[i], files[i - 1]]; redraw(); }
        })
      );
      list.querySelectorAll("[data-rm]").forEach((b) =>
        b.addEventListener("click", () => {
          files.splice(Number(b.dataset.rm), 1);
          redraw();
        })
      );
    }

    wireDropzone(body.querySelector("#mDrop"), (added) => {
      files.push(...added.filter((f) => /\.pdf$/i.test(f.name) || f.type === "application/pdf"));
      redraw();
    });

    buildBtn.addEventListener("click", async () => {
      buildBtn.disabled = true;
      buildBtn.textContent = "Merging...";
      try {
        const { PDFDocument } = window.PDFLib;
        const merged = await PDFDocument.create();
        for (const f of files) {
          const src = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
          const copied = await merged.copyPages(src, src.getPageIndices());
          copied.forEach((p) => merged.addPage(p));
        }
        outBytes = await merged.save();
        outPanel.classList.remove("hidden");
        await renderPdfPreviewStrip(outBytes, body.querySelector("#mPreview"));
        showToast("Merged preview ready!");
      } catch {
        showToast("A PDF is password-locked — unlock it first in the Unlock tab");
      } finally {
        buildBtn.disabled = files.length < 2;
        buildBtn.textContent = "👁 Merge & Preview";
      }
    });

    body.querySelector("#mSaveBtn").addEventListener("click", () => {
      if (!outBytes) return;
      downloadBlob(new Blob([outBytes], { type: "application/pdf" }), `merged-${files.length}-files.pdf`);
      showToast("Saved merged PDF!");
    });
  }

  // --- TAB 2: UNLOCK PASSWORD PDF ---
  function renderUnlock() {
    let lockedFile = null;
    let outBytes = null;
    body.innerHTML = `
      <div class="panel">
        <div class="step-label"><span class="step-num">1</span> Pick your password-locked PDF</div>
        <div class="dropzone" id="uDrop">
          <input type="file" accept="application/pdf" aria-label="Choose locked PDF" />
          <div class="drop-ico" aria-hidden="true">🔓</div>
          <div class="drop-title">Tap to pick bank / Aadhaar PDF</div>
          <div class="drop-sub">Password &amp; file stay 100% on your phone</div>
        </div>
        <form id="uForm" class="hidden" style="margin-top:14px;">
          <div class="stat-bar" id="uFileStat" style="margin-bottom:10px;"></div>
          <div class="field">
            <label for="uPass">PDF Password</label>
            <input id="uPass" type="password" placeholder="Enter PDF password" autocomplete="off" />
          </div>
          <div class="btn-row" style="margin-top:12px;">
            <button type="submit" class="btn btn-primary" id="uBtn">🔓 Unlock &amp; Preview</button>
          </div>
        </form>
      </div>
      <div class="panel hidden" id="uOut">
        <div class="step-label"><span class="step-num">2</span> Unlocked preview — ready to save</div>
        <div id="uPreview" style="margin-bottom:12px;"></div>
        <div class="btn-row">
          <button type="button" class="btn btn-save" id="uSaveBtn">↓ Save Unlocked PDF Forever</button>
        </div>
      </div>
    `;

    wireDropzone(body.querySelector("#uDrop"), (fs) => {
      lockedFile = fs[0];
      outBytes = null;
      body.querySelector("#uOut").classList.add("hidden");
      body.querySelector("#uFileStat").textContent = `Selected: ${lockedFile.name} (${formatBytes(lockedFile.size)})`;
      body.querySelector("#uForm").classList.remove("hidden");
      body.querySelector("#uPass").focus();
    });

    body.querySelector("#uForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!lockedFile) return;
      const pw = body.querySelector("#uPass").value;
      const btn = body.querySelector("#uBtn");
      btn.disabled = true;
      btn.textContent = "Unlocking locally...";
      try {
        const pdfjs = await getPdfJs();
        const doc = await pdfjs.getDocument({ data: await lockedFile.arrayBuffer(), password: pw }).promise;
        const { PDFDocument } = window.PDFLib;
        const cleanPdf = await PDFDocument.create();
        for (let i = 1; i <= doc.numPages; i++) {
          const pg = await doc.getPage(i);
          const vp = pg.getViewport({ scale: 2.0 });
          const c = document.createElement("canvas");
          c.width = vp.width;
          c.height = vp.height;
          await pg.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
          const jpgBlob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.92));
          const jpg = await cleanPdf.embedJpg(await jpgBlob.arrayBuffer());
          const outPg = cleanPdf.addPage([vp.width * 0.5, vp.height * 0.5]);
          outPg.drawImage(jpg, { x: 0, y: 0, width: outPg.getWidth(), height: outPg.getHeight() });
        }
        outBytes = await cleanPdf.save();
        body.querySelector("#uOut").classList.remove("hidden");
        await renderPdfPreviewStrip(outBytes, body.querySelector("#uPreview"));
        showToast("Unlocked! Check preview and tap Save.");
      } catch {
        showToast("Wrong password or unreadable PDF — double-check password");
      } finally {
        btn.disabled = false;
        btn.textContent = "🔓 Unlock & Preview";
      }
    });

    body.querySelector("#uSaveBtn").addEventListener("click", () => {
      if (!outBytes || !lockedFile) return;
      downloadBlob(new Blob([outBytes], { type: "application/pdf" }), lockedFile.name.replace(/\.pdf$/i, "") + "-unlocked.pdf");
      showToast("Saved unlocked PDF!");
    });
  }

  // --- TAB 3: COMPRESS / SPLIT ---
  function renderCompress() {
    let srcFile = null;
    let outBytes = null;
    body.innerHTML = `
      <div class="panel">
        <div class="step-label"><span class="step-num">1</span> Pick a PDF to shrink or extract pages</div>
        <div class="dropzone" id="cDrop">
          <input type="file" accept="application/pdf" aria-label="Choose PDF to compress or split" />
          <div class="drop-ico" aria-hidden="true">📦</div>
          <div class="drop-title">Tap to choose PDF</div>
          <div class="drop-sub">Shrink under 200 KB / 1 MB or pull specific pages</div>
        </div>
        <div id="cForm" class="hidden" style="margin-top:14px;">
          <div class="stat-bar" id="cStat" style="margin-bottom:10px;"></div>
          <div class="field-grid">
            <div class="field">
              <label for="cPages">Pages (e.g. all, 1-2, 1,3)</label>
              <input id="cPages" type="text" value="all" />
            </div>
            <div class="field">
              <label for="cQuality">Compression</label>
              <select id="cQuality">
                <option value="lossless">Keep crisp text (split only)</option>
                <option value="medium" selected>Balanced shrink (smaller size)</option>
                <option value="small">Strong shrink (under ~200 KB/pg)</option>
              </select>
            </div>
          </div>
          <div class="btn-row" style="margin-top:14px;">
            <button type="button" class="btn btn-primary" id="cBtn">👁 Process &amp; Preview</button>
          </div>
        </div>
      </div>
      <div class="panel hidden" id="cOut">
        <div class="step-label"><span class="step-num">2</span> Verify result &amp; file size</div>
        <div id="cPreview" style="margin-bottom:12px;"></div>
        <div class="btn-row">
          <button type="button" class="btn btn-save" id="cSaveBtn">↓ Save Processed PDF</button>
        </div>
      </div>
    `;

    function parsePageSpec(spec, maxP) {
      const s = spec.trim().toLowerCase();
      if (!s || s === "all") return Array.from({ length: maxP }, (_, i) => i + 1);
      const out = new Set();
      for (const part of s.split(",")) {
        const m = /^(\d+)\s*-\s*(\d+)$/.exec(part.trim());
        if (m) {
          for (let i = Number(m[1]); i <= Number(m[2]); i++) if (i >= 1 && i <= maxP) out.add(i);
        } else {
          const n = Number(part.trim());
          if (n >= 1 && n <= maxP) out.add(n);
        }
      }
      return [...out].sort((a, b) => a - b);
    }

    wireDropzone(body.querySelector("#cDrop"), (fs) => {
      srcFile = fs[0];
      outBytes = null;
      body.querySelector("#cOut").classList.add("hidden");
      body.querySelector("#cStat").textContent = `${srcFile.name} · Currently ${formatBytes(srcFile.size)}`;
      body.querySelector("#cForm").classList.remove("hidden");
    });

    body.querySelector("#cBtn").addEventListener("click", async () => {
      if (!srcFile) return;
      const btn = body.querySelector("#cBtn");
      const mode = body.querySelector("#cQuality").value;
      const spec = body.querySelector("#cPages").value;
      btn.disabled = true;
      btn.textContent = "Working...";
      try {
        const { PDFDocument } = window.PDFLib;
        if (mode === "lossless") {
          const src = await PDFDocument.load(await srcFile.arrayBuffer(), { ignoreEncryption: true });
          const nums = parsePageSpec(spec, src.getPageCount());
          const out = await PDFDocument.create();
          const copied = await out.copyPages(src, nums.map((n) => n - 1));
          copied.forEach((p) => out.addPage(p));
          outBytes = await out.save({ useObjectStreams: true });
        } else {
          const pdfjs = await getPdfJs();
          const doc = await pdfjs.getDocument({ data: await srcFile.arrayBuffer() }).promise;
          const nums = parsePageSpec(spec, doc.numPages);
          const scale = mode === "small" ? 1.15 : 1.5;
          const qual = mode === "small" ? 0.55 : 0.75;
          const out = await PDFDocument.create();
          for (const n of nums) {
            const pg = await doc.getPage(n);
            const vp = pg.getViewport({ scale });
            const c = document.createElement("canvas");
            c.width = vp.width;
            c.height = vp.height;
            await pg.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
            const jpgBlob = await new Promise((r) => c.toBlob(r, "image/jpeg", qual));
            const jpg = await out.embedJpg(await jpgBlob.arrayBuffer());
            const np = out.addPage([vp.width * 0.65, vp.height * 0.65]);
            np.drawImage(jpg, { x: 0, y: 0, width: np.getWidth(), height: np.getHeight() });
          }
          outBytes = await out.save();
        }
        body.querySelector("#cOut").classList.remove("hidden");
        await renderPdfPreviewStrip(outBytes, body.querySelector("#cPreview"));
        body.querySelector("#cSaveBtn").textContent = `↓ Save PDF (${formatBytes(outBytes.length)})`;
      } catch {
        showToast("Could not process PDF — check page numbers or unlock first");
      } finally {
        btn.disabled = false;
        btn.textContent = "👁 Process & Preview";
      }
    });

    body.querySelector("#cSaveBtn").addEventListener("click", () => {
      if (!outBytes || !srcFile) return;
      downloadBlob(new Blob([outBytes], { type: "application/pdf" }), srcFile.name.replace(/\.pdf$/i, "") + "-processed.pdf");
      showToast("Saved processed PDF!");
    });
  }

  // --- TAB 4: SIGN PDF ---
  function renderSign() {
    let srcFile = null;
    let signedBytes = null;
    body.innerHTML = `
      <div class="panel">
        <div class="step-label"><span class="step-num">1</span> Pick the PDF to sign</div>
        <div class="dropzone" id="sDrop">
          <input type="file" accept="application/pdf" aria-label="Choose PDF to sign" />
          <div class="drop-ico" aria-hidden="true">✍️</div>
          <div class="drop-title">Tap to pick offer letter / rent / form PDF</div>
          <div class="drop-sub">Draw your signature with finger or mouse</div>
        </div>
      </div>
      <div class="panel hidden" id="sWork">
        <div class="step-label"><span class="step-num">2</span> Draw your signature below</div>
        <div style="border:2px solid var(--border);border-radius:14px;background:#fff;overflow:hidden;">
          <canvas id="sigPad" width="600" height="200" style="width:100%;height:170px;display:block;touch-action:none;cursor:crosshair;"></canvas>
        </div>
        <div class="field-grid" style="margin-top:12px;">
          <div class="field">
            <label for="sPage">Which Page</label>
            <select id="sPage"><option value="last">Last page</option><option value="first">First page</option></select>
          </div>
          <div class="field">
            <label for="sPos">Placement</label>
            <select id="sPos">
              <option value="br">Bottom Right</option>
              <option value="bl">Bottom Left</option>
              <option value="bc">Bottom Center</option>
            </select>
          </div>
        </div>
        <div class="btn-row" style="margin-top:14px;">
          <button type="button" class="btn" id="sClear">Clear Signature</button>
          <button type="button" class="btn btn-primary" id="sPreviewBtn">👁 Preview Signed Page</button>
        </div>
      </div>
      <div class="panel hidden" id="sOut">
        <div class="step-label"><span class="step-num">3</span> Check your signature placement</div>
        <div id="sPreview" style="margin-bottom:12px;"></div>
        <div class="btn-row">
          <button type="button" class="btn btn-save" id="sSave">↓ Save Signed PDF</button>
        </div>
      </div>
    `;

    const pad = body.querySelector("#sigPad");
    const pctx = pad.getContext("2d");
    pctx.lineWidth = 4;
    pctx.lineCap = "round";
    pctx.lineJoin = "round";
    pctx.strokeStyle = "#0F172A";
    let isDrawing = false;
    let hasInk = false;

    const pt = (e) => {
      const r = pad.getBoundingClientRect();
      return { x: ((e.clientX - r.left) * pad.width) / r.width, y: ((e.clientY - r.top) * pad.height) / r.height };
    };
    pad.addEventListener("pointerdown", (e) => {
      try { pad.setPointerCapture(e.pointerId); } catch {}
      isDrawing = true;
      hasInk = true;
      const p = pt(e);
      pctx.beginPath();
      pctx.moveTo(p.x, p.y);
    });
    pad.addEventListener("pointermove", (e) => {
      if (!isDrawing) return;
      const p = pt(e);
      pctx.lineTo(p.x, p.y);
      pctx.stroke();
    });
    pad.addEventListener("pointerup", () => { isDrawing = false; });

    body.querySelector("#sClear").addEventListener("click", () => {
      pctx.clearRect(0, 0, pad.width, pad.height);
      hasInk = false;
      signedBytes = null;
      body.querySelector("#sOut").classList.add("hidden");
    });

    wireDropzone(body.querySelector("#sDrop"), (fs) => {
      srcFile = fs[0];
      signedBytes = null;
      body.querySelector("#sOut").classList.add("hidden");
      body.querySelector("#sWork").classList.remove("hidden");
      showToast(`Loaded ${srcFile.name} — draw your signature`);
    });

    body.querySelector("#sPreviewBtn").addEventListener("click", async () => {
      if (!srcFile) return;
      if (!hasInk) return showToast("Draw your signature in the white box first!");
      const btn = body.querySelector("#sPreviewBtn");
      btn.disabled = true;
      try {
        const { PDFDocument } = window.PDFLib;
        const pdf = await PDFDocument.load(await srcFile.arrayBuffer(), { ignoreEncryption: true });
        const pngBlob = await new Promise((r) => pad.toBlob(r, "image/png"));
        const pngImg = await pdf.embedPng(await pngBlob.arrayBuffer());
        const pages = pdf.getPages();
        const pg = body.querySelector("#sPage").value === "first" ? pages[0] : pages[pages.length - 1];
        const sigW = 165;
        const sigH = 55;
        const pos = body.querySelector("#sPos").value;
        const x = pos === "bl" ? 42 : pos === "bc" ? (pg.getWidth() - sigW) / 2 : pg.getWidth() - sigW - 42;
        pg.drawImage(pngImg, { x, y: 42, width: sigW, height: sigH });
        signedBytes = await pdf.save();
        body.querySelector("#sOut").classList.remove("hidden");
        await renderPdfPreviewStrip(signedBytes, body.querySelector("#sPreview"));
        showToast("Check signature preview below, then tap Save!");
      } catch {
        showToast("Could not sign this PDF (unlock it first if password-protected)");
      } finally {
        btn.disabled = false;
      }
    });

    body.querySelector("#sSave").addEventListener("click", () => {
      if (!signedBytes || !srcFile) return;
      downloadBlob(new Blob([signedBytes], { type: "application/pdf" }), srcFile.name.replace(/\.pdf$/i, "") + "-signed.pdf");
      showToast("Signed PDF saved!");
    });
  }

  root.querySelectorAll(".tab-btn").forEach((b) =>
    b.addEventListener("click", () => {
      tab = b.dataset.tab;
      renderTab();
    })
  );
  renderTab();
}
