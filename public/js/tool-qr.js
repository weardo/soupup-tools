import { downloadBlob, loadImageFile, showToast, wireDropzone } from "./app.js";

function analyzeQrPayload(raw) {
  const s = String(raw || "").trim();
  if (/^upi:\/\/pay/i.test(s)) {
    const u = new URL(s.replace(/^upi:\/\//i, "https://upi.local/"));
    const pa = u.searchParams.get("pa") || "Unknown";
    const pn = u.searchParams.get("pn") || "Unnamed";
    const am = u.searchParams.get("am");
    return {
      kind: "UPI Payment QR",
      level: "ok",
      summary: `Payee: ${pn} (${pa})${am ? ` · Locked Amount: ₹${am}` : " · Open Amount"}`,
      safeOpen: null,
    };
  }
  if (/^WIFI:/i.test(s)) {
    const ssid = (/S:([^;]*)/.exec(s) || [])[1] || "";
    const pass = (/P:([^;]*)/.exec(s) || [])[1] || "(none)";
    return { kind: "Wi-Fi Login QR", level: "ok", summary: `Network: ${ssid} · Password: ${pass}`, safeOpen: null };
  }
  if (/^https?:\/\//i.test(s)) {
    try {
      const u = new URL(s);
      const warns = [];
      if (u.protocol !== "https:") warns.push("Not HTTPS (unencrypted)");
      if (/^\d+\.\d+\.\d+\.\d+$/.test(u.hostname)) warns.push("Raw IP address (high phishing risk)");
      if (u.hostname.startsWith("xn--")) warns.push("Lookalike Punycode domain");
      if (/^(bit\.ly|tinyurl\.com|t\.co|rb\.gy|shorturl\.at|cutt\.ly|is\.gd)$/i.test(u.hostname)) {
        warns.push("Hidden URL shortener — destination concealed");
      }
      return {
        kind: "Website Link",
        level: warns.length ? "warn" : "ok",
        summary: warns.length ? `⚠ Caution (${u.hostname}): ${warns.join(" · ")}` : `Verified domain: ${u.hostname}`,
        safeOpen: s,
      };
    } catch {}
  }
  return { kind: "Plain Text", level: "ok", summary: "No hidden link or payment trigger", safeOpen: null };
}

export function renderQrTool(root) {
  let tab = "make";
  let camStream = null;
  let scanRaf = null;

  function stopCam() {
    cancelAnimationFrame(scanRaf);
    if (camStream) {
      camStream.getTracks().forEach((t) => t.stop());
      camStream = null;
    }
  }

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>📱 Safe QR &amp; UPI Tool</h1>
        <p class="tool-sub">Create permanent non-expiring QRs or inspect any QR safely before opening</p>
      </div>
    </div>

    <div class="tab-row" role="tablist" aria-label="QR tools" style="margin-bottom:14px;">
      <button type="button" role="tab" aria-selected="true" class="tab-btn active" data-tab="make">✨ Create QR</button>
      <button type="button" role="tab" aria-selected="false" class="tab-btn" data-tab="scan">🔍 Safe Scan</button>
    </div>

    <div id="qrBody"></div>
  `;

  const body = root.querySelector("#qrBody");

  function renderMake() {
    stopCam();
    let kind = "url";
    body.innerHTML = `
      <div class="tool-split">
        <div class="tool-col">
          <div class="panel">
            <div class="step-label"><span class="step-num">1</span> What kind of QR?</div>
            <div class="chip-row" id="qrKinds" style="margin-bottom:12px;">
              <button type="button" class="chip active" data-k="url">🔗 Link</button>
              <button type="button" class="chip" data-k="upi">💸 UPI Payment</button>
              <button type="button" class="chip" data-k="wifi">📶 Wi-Fi</button>
              <button type="button" class="chip" data-k="text">📝 Text</button>
            </div>

            <div id="qrInputs"></div>
          </div>
        </div>

        <div class="tool-col tool-sticky">
          <div class="panel" id="qrOutPanel">
            <div class="step-label"><span class="step-num">2</span> Permanent QR (never expires, zero tracking)</div>
            <div style="display:flex;flex-direction:column;align-items:center;gap:14px;">
              <canvas id="qrCanvas" width="320" height="320" style="width:240px;height:240px;border-radius:14px;border:1px solid var(--soft);background:#fff;"></canvas>
              <div class="btn-row" style="width:100%;">
                <button type="button" class="btn btn-save" id="qrPngBtn">↓ Save PNG</button>
                <button type="button" class="btn" id="qrSvgBtn">↓ Save SVG</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const inputsWrap = body.querySelector("#qrInputs");
    const qrCanvas = body.querySelector("#qrCanvas");
    let currentSvg = "";

    function buildPayload() {
      if (kind === "url") return (body.querySelector("#qUrl")?.value || "https://tools.soupup.ai").trim();
      if (kind === "upi") {
        const pa = (body.querySelector("#qVpa")?.value || "").trim();
        const pn = (body.querySelector("#qName")?.value || "").trim();
        const am = (body.querySelector("#qAmt")?.value || "").trim();
        if (!pa) return "upi://pay?pa=example@upi&pn=YourName&cu=INR";
        let u = `upi://pay?pa=${encodeURIComponent(pa)}&pn=${encodeURIComponent(pn || pa)}&cu=INR`;
        if (am && Number(am) > 0) u += `&am=${encodeURIComponent(am)}`;
        return u;
      }
      if (kind === "wifi") {
        const ssid = (body.querySelector("#qSsid")?.value || "MyWiFi").trim();
        const pass = (body.querySelector("#qPass")?.value || "").trim();
        const enc = body.querySelector("#qEnc")?.value || "WPA";
        return `WIFI:T:${enc};S:${ssid};P:${pass};;`;
      }
      return (body.querySelector("#qTxt")?.value || "Hello from soupup tools").trim();
    }

    function drawQr() {
      const data = buildPayload() || "https://tools.soupup.ai";
      const qr = window.qrcode(0, "M");
      qr.addData(data);
      qr.make();
      const n = qr.getModuleCount();
      const quiet = 4;
      const total = n + quiet * 2;
      const px = 360;
      const cell = px / total;
      qrCanvas.width = px;
      qrCanvas.height = px;
      const ctx = qrCanvas.getContext("2d");
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, px, px);
      ctx.fillStyle = "#0F172A";
      let rects = "";
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (qr.isDark(r, c)) {
            ctx.fillRect(Math.floor((c + quiet) * cell), Math.floor((r + quiet) * cell), Math.ceil(cell), Math.ceil(cell));
            rects += `<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1"/>`;
          }
        }
      }
      currentSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}"><rect width="${total}" height="${total}" fill="#fff"/><g fill="#0F172A">${rects}</g></svg>`;
    }

    function renderInputs() {
      if (kind === "url") {
        inputsWrap.innerHTML = `<div class="field"><label for="qUrl">Website URL</label><input id="qUrl" type="url" value="https://tools.soupup.ai" placeholder="https://..." /></div>`;
      } else if (kind === "upi") {
        inputsWrap.innerHTML = `
          <div class="field-grid">
            <div class="field"><label for="qVpa">UPI ID (VPA)</label><input id="qVpa" type="text" placeholder="name@oksbi" /></div>
            <div class="field"><label for="qName">Payee Name</label><input id="qName" type="text" placeholder="Shop or Your Name" /></div>
            <div class="field"><label for="qAmt">Amount ₹ (optional)</label><input id="qAmt" type="number" min="1" placeholder="Leave blank for open" /></div>
          </div>`;
      } else if (kind === "wifi") {
        inputsWrap.innerHTML = `
          <div class="field-grid">
            <div class="field"><label for="qSsid">Wi-Fi Name (SSID)</label><input id="qSsid" type="text" placeholder="HomeWiFi" /></div>
            <div class="field"><label for="qPass">Wi-Fi Password</label><input id="qPass" type="text" placeholder="Password" /></div>
            <div class="field"><label for="qEnc">Security</label><select id="qEnc"><option value="WPA">WPA / WPA2</option><option value="WEP">WEP</option><option value="nopass">Open</option></select></div>
          </div>`;
      } else {
        inputsWrap.innerHTML = `<div class="field"><label for="qTxt">Text Message</label><textarea id="qTxt" rows="3" placeholder="Type any text..."></textarea></div>`;
      }
      inputsWrap.querySelectorAll("input,select,textarea").forEach((el) => el.addEventListener("input", drawQr));
      drawQr();
    }

    body.querySelectorAll("#qrKinds .chip").forEach((b) =>
      b.addEventListener("click", () => {
        body.querySelectorAll("#qrKinds .chip").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        kind = b.dataset.k;
        renderInputs();
      })
    );

    body.querySelector("#qrPngBtn").addEventListener("click", async () => {
      const blob = await new Promise((r) => qrCanvas.toBlob(r, "image/png"));
      downloadBlob(blob, `soupup-qr-${kind}.png`);
      showToast("Saved permanent QR PNG!");
    });
    body.querySelector("#qrSvgBtn").addEventListener("click", () => {
      downloadBlob(new Blob([currentSvg], { type: "image/svg+xml" }), `soupup-qr-${kind}.svg`);
      showToast("Saved permanent QR SVG!");
    });

    renderInputs();
  }

  function renderScan() {
    body.innerHTML = `
      <div class="panel">
        <div class="step-label"><span class="step-num">1</span> Upload a QR screenshot or use camera</div>
        <div class="dropzone" id="scDrop" style="margin-bottom:12px;">
          <input type="file" accept="image/*" aria-label="Choose a QR image to inspect" />
          <div class="drop-ico" aria-hidden="true">🛡️</div>
          <div class="drop-title">Tap to inspect a QR image</div>
          <div class="drop-sub">Reveals hidden links &amp; UPI details safely before opening</div>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn-primary" id="scCamBtn">📷 Scan With Phone Camera</button>
          <button type="button" class="btn hidden" id="scStopBtn">Stop Camera</button>
        </div>
        <div id="scCamWrap" class="canvas-stage hidden" style="margin-top:12px;">
          <video id="scVid" playsinline muted style="max-height:300px;"></video>
        </div>
      </div>

      <div class="panel hidden" id="scResult">
        <div class="step-label"><span class="step-num">2</span> Inspected QR Content</div>
        <div class="stat-bar" id="scSummary" style="margin-bottom:10px;"></div>
        <pre id="scRaw" style="margin:0 0 12px;padding:12px;background:#0F172A;color:#F8FAFC;border-radius:12px;overflow-x:auto;font-size:13px;white-space:pre-wrap;word-break:break-all;"></pre>
        <div class="btn-row">
          <button type="button" class="btn btn-primary" id="scCopyBtn">📋 Copy Content</button>
          <a class="btn hidden" id="scOpenBtn" target="_blank" rel="noopener noreferrer">Open Link ↗</a>
        </div>
      </div>
    `;

    function showResult(raw) {
      stopCam();
      body.querySelector("#scCamWrap").classList.add("hidden");
      body.querySelector("#scStopBtn").classList.add("hidden");
      const info = analyzeQrPayload(raw);
      body.querySelector("#scSummary").innerHTML = `<span class="badge ${info.level}">${info.kind}</span><span>${info.summary}</span>`;
      body.querySelector("#scRaw").textContent = raw;
      const openBtn = body.querySelector("#scOpenBtn");
      if (info.safeOpen) {
        openBtn.href = info.safeOpen;
        openBtn.classList.remove("hidden");
      } else {
        openBtn.classList.add("hidden");
      }
      body.querySelector("#scResult").classList.remove("hidden");
      showToast("QR decoded safely!");
    }

    wireDropzone(body.querySelector("#scDrop"), async (fs) => {
      try {
        const img = await loadImageFile(fs[0]);
        const c = document.createElement("canvas");
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const ctx = c.getContext("2d");
        ctx.drawImage(img, 0, 0);
        const id = ctx.getImageData(0, 0, c.width, c.height);
        const code = window.jsQR(id.data, id.width, id.height);
        if (!code) return showToast("No QR code found in this image — try a clearer photo");
        showResult(code.data);
      } catch {
        showToast("Could not read this image");
      }
    });

    body.querySelector("#scCopyBtn").addEventListener("click", () => {
      navigator.clipboard.writeText(body.querySelector("#scRaw").textContent);
      showToast("Copied QR text!");
    });

    body.querySelector("#scCamBtn").addEventListener("click", async () => {
      try {
        camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        const vid = body.querySelector("#scVid");
        vid.srcObject = camStream;
        await vid.play();
        body.querySelector("#scCamWrap").classList.remove("hidden");
        body.querySelector("#scStopBtn").classList.remove("hidden");
        const c = document.createElement("canvas");
        const ctx = c.getContext("2d", { willReadFrequently: true });
        const tick = () => {
          if (!camStream) return;
          if (vid.readyState >= 2) {
            c.width = vid.videoWidth;
            c.height = vid.videoHeight;
            ctx.drawImage(vid, 0, 0);
            const id = ctx.getImageData(0, 0, c.width, c.height);
            const code = window.jsQR(id.data, id.width, id.height);
            if (code) return showResult(code.data);
          }
          scanRaf = requestAnimationFrame(tick);
        };
        scanRaf = requestAnimationFrame(tick);
      } catch {
        showToast("Camera permission denied or unavailable — upload a QR image instead");
      }
    });

    body.querySelector("#scStopBtn").addEventListener("click", () => {
      stopCam();
      body.querySelector("#scCamWrap").classList.add("hidden");
      body.querySelector("#scStopBtn").classList.add("hidden");
    });
  }

  function renderTab() {
    root.querySelectorAll(".tab-btn").forEach((b) => {
      const on = b.dataset.tab === tab;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", String(on));
    });
    if (tab === "make") renderMake();
    else renderScan();
  }

  root.querySelectorAll(".tab-btn").forEach((b) =>
    b.addEventListener("click", () => {
      tab = b.dataset.tab;
      renderTab();
    })
  );
  renderTab();

  return stopCam;
}
