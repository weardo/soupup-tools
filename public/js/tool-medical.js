import { downloadBlob, showToast } from "./app.js";

const STORE_KEY = "soupup_medical_card_v1";
const BLOOD_GROUPS = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-", "Unknown"];

export function renderMedicalCardTool(root) {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORE_KEY) || "{}"); } catch {}

  let mode = "lockscreen"; // 'lockscreen' | 'wallet'

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>🩺 Emergency Medical &amp; SOS Card</h1>
        <p class="tool-sub">Phone lock-screen wallpaper + printable wallet card with ICE QR — 100% private &amp; offline</p>
      </div>
    </div>

    <div class="tool-split">
      <div class="tool-col">
        <div class="panel">
          <div class="step-label"><span class="step-num">1</span> Enter critical emergency details (saved only on this device)</div>
          <div class="field-grid">
            <div class="field"><label for="mcName">Full Name</label><input id="mcName" type="text" placeholder="e.g. Aarav Sharma" value="${(saved.name || "").replace(/"/g, "&quot;")}" /></div>
            <div class="field">
              <label for="mcBlood">Blood Group</label>
              <select id="mcBlood">
                ${BLOOD_GROUPS.map((b) => `<option value="${b}" ${(saved.blood || "O+") === b ? "selected" : ""}>${b}</option>`).join("")}
              </select>
            </div>
            <div class="field"><label for="mcDob">Age / DOB</label><input id="mcDob" type="text" placeholder="e.g. 28 yrs (14 Aug 1998)" value="${(saved.dob || "").replace(/"/g, "&quot;")}" /></div>
            <div class="field"><label for="mcIce1">Emergency Contact 1 (ICE)</label><input id="mcIce1" type="text" placeholder="Mom · +91 98765 43210" value="${(saved.ice1 || "").replace(/"/g, "&quot;")}" /></div>
            <div class="field"><label for="mcIce2">Emergency Contact 2</label><input id="mcIce2" type="text" placeholder="Spouse · +91 98111 22233" value="${(saved.ice2 || "").replace(/"/g, "&quot;")}" /></div>
            <div class="field"><label for="mcAllergy">Allergies (Drug / Food)</label><input id="mcAllergy" type="text" placeholder="e.g. Penicillin, Peanuts (or None)" value="${(saved.allergy || "").replace(/"/g, "&quot;")}" /></div>
            <div class="field"><label for="mcCond">Medical Conditions</label><input id="mcCond" type="text" placeholder="e.g. Asthma, Type 1 Diabetes" value="${(saved.cond || "").replace(/"/g, "&quot;")}" /></div>
            <div class="field"><label for="mcMeds">Daily Medications</label><input id="mcMeds" type="text" placeholder="e.g. Salbutamol inhaler" value="${(saved.meds || "").replace(/"/g, "&quot;")}" /></div>
            <div class="field"><label for="mcExtra">Insurance / ABHA / Organ Donor</label><input id="mcExtra" type="text" placeholder="e.g. Organ Donor: Yes" value="${(saved.extra || "").replace(/"/g, "&quot;")}" /></div>
          </div>
        </div>
      </div>

      <div class="tool-col tool-sticky">
        <div class="panel">
          <div class="step-label"><span class="step-num">2</span> Live Preview &amp; Save</div>
          <div class="tab-row" role="tablist" aria-label="Emergency card format" style="margin-bottom:12px;">
            <button type="button" role="tab" aria-selected="true" class="tab-btn active" data-mode="lockscreen">📱 Lock Screen</button>
            <button type="button" role="tab" aria-selected="false" class="tab-btn" data-mode="wallet">🪪 Wallet Card</button>
          </div>
          <div class="canvas-stage" style="background:#0F172A;padding:12px;margin-bottom:12px;">
            <canvas id="mcCanvas" style="border-radius:12px;max-height:440px;"></canvas>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-save" id="mcPngBtn">↓ Save HD PNG</button>
            <button type="button" class="btn btn-primary" id="mcPdfBtn">↓ Wallet PDF</button>
            <button type="button" class="btn" id="mcClearBtn">Clear</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const fields = {
    name: root.querySelector("#mcName"),
    blood: root.querySelector("#mcBlood"),
    dob: root.querySelector("#mcDob"),
    ice1: root.querySelector("#mcIce1"),
    ice2: root.querySelector("#mcIce2"),
    allergy: root.querySelector("#mcAllergy"),
    cond: root.querySelector("#mcCond"),
    meds: root.querySelector("#mcMeds"),
    extra: root.querySelector("#mcExtra"),
  };
  const canvas = root.querySelector("#mcCanvas");

  function getData() {
    return {
      name: fields.name.value.trim() || "YOUR NAME",
      blood: fields.blood.value || "O+",
      dob: fields.dob.value.trim(),
      ice1: fields.ice1.value.trim() || "Add Emergency Contact 1",
      ice2: fields.ice2.value.trim(),
      allergy: fields.allergy.value.trim() || "None known",
      cond: fields.cond.value.trim() || "None listed",
      meds: fields.meds.value.trim() || "None",
      extra: fields.extra.value.trim(),
    };
  }

  function saveLocal() {
    const raw = {};
    for (const [k, el] of Object.entries(fields)) raw[k] = el.value;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(raw)); } catch {}
  }

  function drawQrOnCanvas(ctx, text, x, y, size) {
    if (!window.qrcode) return;
    const qr = window.qrcode(0, "M");
    qr.addData(text);
    qr.make();
    const n = qr.getModuleCount();
    const cell = size / (n + 4);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = "#0F172A";
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (qr.isDark(r, c)) {
          ctx.fillRect(x + (c + 2) * cell, y + (r + 2) * cell, Math.ceil(cell), Math.ceil(cell));
        }
      }
    }
  }

  function wrapLines(ctx, text, maxW) {
    const words = String(text || "").split(/\s+/);
    const lines = [];
    let cur = "";
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = w;
      } else cur = test;
    }
    if (cur) lines.push(cur);
    return lines.slice(0, 2);
  }

  function buildQrPayload(d) {
    return [
      "EMERGENCY MEDICAL ID",
      `Name: ${d.name}`,
      `Blood: ${d.blood}`,
      d.dob ? `DOB/Age: ${d.dob}` : "",
      `Allergies: ${d.allergy}`,
      `Conditions: ${d.cond}`,
      `Meds: ${d.meds}`,
      `ICE 1: ${d.ice1}`,
      d.ice2 ? `ICE 2: ${d.ice2}` : "",
    ].filter(Boolean).join("\n");
  }

  function renderLockscreen(target) {
    const d = getData();
    target.width = 1080;
    target.height = 2400;
    const ctx = target.getContext("2d");

    // Deep slate emergency lock-screen background (leaves top ~650px clear for OS clock!)
    const grad = ctx.createLinearGradient(0, 0, 0, 2400);
    grad.addColorStop(0, "#0B1120");
    grad.addColorStop(1, "#1E293B");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 2400);

    // Subtle hint at top for clock space
    ctx.fillStyle = "rgba(148,163,184,0.28)";
    ctx.font = "600 28px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("LOCK SCREEN CLOCK AREA", 540, 320);

    // Main Emergency Card Panel
    const px = 64, py = 700, pw = 952, ph = 1360;
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 44);
    ctx.fill();

    // Red SOS Header Banner
    ctx.fillStyle = "#DC2626";
    ctx.beginPath();
    ctx.roundRect(px, py, pw, 190, [44, 44, 0, 0]);
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "left";
    ctx.font = "900 54px system-ui, sans-serif";
    ctx.fillText("✚ IN CASE OF EMERGENCY", px + 46, py + 92);
    ctx.font = "600 30px system-ui, sans-serif";
    ctx.fillStyle = "#FEE2E2";
    ctx.fillText("MEDICAL ID · READ WITHOUT UNLOCKING", px + 48, py + 146);

    // Name + Blood Badge
    ctx.fillStyle = "#0F172A";
    ctx.font = "900 58px system-ui, sans-serif";
    ctx.fillText(d.name.slice(0, 22), px + 48, py + 295);
    if (d.dob) {
      ctx.fillStyle = "#475569";
      ctx.font = "600 32px system-ui, sans-serif";
      ctx.fillText(d.dob, px + 48, py + 345);
    }

    // Giant Red Blood Group Pill
    ctx.fillStyle = "#FEF2F2";
    ctx.strokeStyle = "#DC2626";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(px + pw - 230, py + 225, 182, 132, 26);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#991B1B";
    ctx.font = "800 24px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("BLOOD", px + pw - 139, py + 266);
    ctx.fillStyle = "#DC2626";
    ctx.font = "900 62px system-ui, sans-serif";
    ctx.fillText(d.blood, px + pw - 139, py + 332);

    // Critical Fields
    ctx.textAlign = "left";
    let cy = py + 430;
    const rows = [
      ["ALLERGIES", d.allergy, "#DC2626"],
      ["CONDITIONS", d.cond, "#0F172A"],
      ["MEDICATIONS", d.meds, "#0F172A"],
      ["EMERGENCY CONTACT 1", d.ice1, "#1D4ED8"],
      d.ice2 ? ["EMERGENCY CONTACT 2", d.ice2, "#1D4ED8"] : null,
      d.extra ? ["NOTES / DONOR / ID", d.extra, "#475569"] : null,
    ].filter(Boolean);

    for (const [label, val, col] of rows) {
      ctx.fillStyle = "#64748B";
      ctx.font = "800 26px system-ui, sans-serif";
      ctx.fillText(label, px + 48, cy);
      cy += 44;
      ctx.fillStyle = col;
      ctx.font = "800 38px system-ui, sans-serif";
      for (const ln of wrapLines(ctx, val, pw - 96)) {
        ctx.fillText(ln, px + 48, cy);
        cy += 48;
      }
      cy += 22;
    }

    // Embedded ICE QR bottom-right
    drawQrOnCanvas(ctx, buildQrPayload(d), px + pw - 240, py + ph - 240, 200);
    ctx.fillStyle = "#64748B";
    ctx.font = "700 24px system-ui, sans-serif";
    ctx.fillText("Scan QR for full offline Medical ID", px + 48, py + ph - 52);
  }

  function renderWalletCard(target) {
    const d = getData();
    // Standard CR80 wallet card @ 300 DPI (1012 × 638 px)
    target.width = 1012;
    target.height = 638;
    const ctx = target.getContext("2d");

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, 1012, 638);
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 1008, 634);

    // Top Red Header
    ctx.fillStyle = "#DC2626";
    ctx.fillRect(0, 0, 1012, 114);
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "left";
    ctx.font = "900 40px system-ui, sans-serif";
    ctx.fillText("✚ EMERGENCY MEDICAL CARD", 36, 68);
    ctx.font = "700 22px system-ui, sans-serif";
    ctx.fillStyle = "#FEE2E2";
    ctx.fillText("KEEP IN WALLET · PARAMEDIC QUICK READ", 38, 98);

    // Blood Pill top right
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(820, 18, 160, 78, 18);
    ctx.fill();
    ctx.fillStyle = "#DC2626";
    ctx.textAlign = "center";
    ctx.font = "900 46px system-ui, sans-serif";
    ctx.fillText(d.blood, 900, 73);

    // Left Details Column
    ctx.textAlign = "left";
    ctx.fillStyle = "#0F172A";
    ctx.font = "900 40px system-ui, sans-serif";
    ctx.fillText(d.name.slice(0, 24), 36, 174);
    if (d.dob) {
      ctx.fillStyle = "#475569";
      ctx.font = "600 24px system-ui, sans-serif";
      ctx.fillText(d.dob, 36, 208);
    }

    let y = 258;
    const rows = [
      ["ALLERGIES:", d.allergy, "#DC2626"],
      ["CONDITIONS:", d.cond, "#0F172A"],
      ["MEDS:", d.meds, "#0F172A"],
      ["ICE 1:", d.ice1, "#1D4ED8"],
      d.ice2 ? ["ICE 2:", d.ice2, "#1D4ED8"] : null,
      d.extra ? ["NOTE:", d.extra, "#475569"] : null,
    ].filter(Boolean);

    for (const [lbl, val, col] of rows) {
      ctx.fillStyle = "#64748B";
      ctx.font = "800 22px system-ui, sans-serif";
      ctx.fillText(lbl, 36, y);
      ctx.fillStyle = col;
      ctx.font = "800 26px system-ui, sans-serif";
      ctx.fillText(val.slice(0, 38), 198, y);
      y += 56;
    }

    // Right QR block
    drawQrOnCanvas(ctx, buildQrPayload(d), 776, 396, 204);
    ctx.fillStyle = "#64748B";
    ctx.font = "700 18px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SCAN FOR ICE INFO", 878, 622);
  }

  function redraw() {
    if (mode === "lockscreen") renderLockscreen(canvas);
    else renderWalletCard(canvas);
  }

  Object.values(fields).forEach((el) =>
    el.addEventListener("input", () => {
      saveLocal();
      redraw();
    })
  );

  root.querySelectorAll(".tab-btn").forEach((b) =>
    b.addEventListener("click", () => {
      mode = b.dataset.mode;
      root.querySelectorAll(".tab-btn").forEach((x) => {
        const on = x.dataset.mode === mode;
        x.classList.toggle("active", on);
        x.setAttribute("aria-selected", String(on));
      });
      redraw();
    })
  );

  root.querySelector("#mcPngBtn").addEventListener("click", async () => {
    const blob = await new Promise((r) => canvas.toBlob(r, "image/png"));
    downloadBlob(blob, mode === "lockscreen" ? "emergency-lockscreen-sos.png" : "emergency-wallet-card.png");
    showToast(mode === "lockscreen" ? "Saved Lock-Screen SOS PNG!" : "Saved Wallet Card PNG!");
  });

  root.querySelector("#mcPdfBtn").addEventListener("click", async () => {
    const tmp = document.createElement("canvas");
    renderWalletCard(tmp);
    const pngBlob = await new Promise((r) => tmp.toBlob(r, "image/png"));
    const { PDFDocument, StandardFonts, rgb } = window.PDFLib;
    const pdf = await PDFDocument.create();
    const pg = pdf.addPage([595, 842]); // A4 printable sheet with cut marks
    const img = await pdf.embedPng(await pngBlob.arrayBuffer());
    const font = await pdf.embedFont(StandardFonts.HelveticaBold);
    pg.drawText("PRINT AT 100% SCALE & CUT ALONG BORDER (STANDARD WALLET SIZE)", { x: 52, y: 790, size: 11, font, color: rgb(0.3, 0.35, 0.45) });
    // CR80 = 243 × 153 pt — place 2 copies on A4 (wallet + bag/car)
    pg.drawImage(img, { x: 52, y: 610, width: 243, height: 153 });
    pg.drawImage(img, { x: 310, y: 610, width: 243, height: 153 });
    const bytes = await pdf.save();
    downloadBlob(new Blob([bytes], { type: "application/pdf" }), "emergency-medical-wallet-card.pdf");
    showToast("Saved printable A4 PDF (2 wallet cards)!");
  });

  root.querySelector("#mcClearBtn").addEventListener("click", () => {
    Object.values(fields).forEach((el) => { if (el.tagName === "INPUT") el.value = ""; });
    fields.blood.value = "O+";
    localStorage.removeItem(STORE_KEY);
    redraw();
    showToast("Cleared saved medical details");
  });

  redraw();
}
