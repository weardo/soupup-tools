import { downloadBlob, showToast } from "./app.js";
import { adToBs, bsToAd } from "./tool-date.js";

const DAY_MS = 86400000;
const STORE_EXAM = "soupup_exam_countdown_v1";

// Major Nepali & South Asian festivals (2026–2027 AD dates)
const FESTIVALS = [
  { name: "Maghe Sankranti / Makar Sankranti", date: "2027-01-14", ico: "🪁" },
  { name: "Sonam Lhosar", date: "2027-02-07", ico: "🏔️" },
  { name: "Maha Shivaratri", date: "2027-03-06", ico: "🔱" },
  { name: "Fagu Purnima / Holi", date: "2027-03-22", ico: "🎨" },
  { name: "Nepali New Year 2084 BS", date: "2027-04-14", ico: "🎊" },
  { name: "Buddha Jayanti", date: "2027-05-20", ico: "☸️" },
  { name: "Janai Purnima / Raksha Bandhan", date: "2027-08-17", ico: "🧵" },
  { name: "Haritalika Teej", date: "2027-09-03", ico: "🌺" },
  { name: "Ghatasthapana (Dashain Begins)", date: "2027-10-01", ico: "🪔" },
  { name: "Vijaya Dashami (Dashain Tika)", date: "2027-10-10", ico: "🙏" },
  { name: "Laxmi Puja / Diwali", date: "2027-10-29", ico: "✨" },
  { name: "Bhai Tika (Tihar)", date: "2027-10-31", ico: "💛" },
  { name: "Chhath Parva", date: "2027-11-05", ico: "🌅" },
  { name: "Tamu Lhosar", date: "2026-12-30", ico: "🏔️" },
  { name: "New Year 2027", date: "2027-01-01", ico: "🎆" },
];

function daysUntil(isoStr) {
  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const parts = String(isoStr || "").split("-").map(Number);
  if (parts.length !== 3) return 0;
  const tgt = Date.UTC(parts[0], parts[1] - 1, parts[2]);
  return Math.round((tgt - todayUtc) / DAY_MS);
}

export function renderCountdownTool(root, { preset } = {}) {
  const sp = new URLSearchParams(location.search);
  const sharedTitle = sp.get("t");
  const sharedDate = sp.get("d");
  let tab = sharedDate ? "poster" : (preset === "festivals" ? "festivals" : preset === "poster" ? "poster" : "exam");

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>⏳ Exam, Festival &amp; QR Poster Countdowns</h1>
        <p class="tool-sub">Revision week planner, Nepali/Indian festival dates &amp; printable QR noticeboard posters</p>
      </div>
    </div>

    <div class="tab-row" role="tablist" aria-label="Countdown tools" style="margin-bottom:14px;">
      <button type="button" role="tab" aria-selected="${tab === "exam"}" class="tab-btn ${tab === "exam" ? "active" : ""}" data-t="exam">⏳ Exam Planner</button>
      <button type="button" role="tab" aria-selected="${tab === "festivals"}" class="tab-btn ${tab === "festivals" ? "active" : ""}" data-t="festivals">🪔 Festivals</button>
      <button type="button" role="tab" aria-selected="${tab === "poster"}" class="tab-btn ${tab === "poster" ? "active" : ""}" data-t="poster">📅 QR Poster</button>
    </div>

    <div id="cdBody"></div>
  `;

  const body = root.querySelector("#cdBody");

  function renderExam() {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(STORE_EXAM) || "{}"); } catch {}
    const defDate = saved.date || new Date(Date.now() + 42 * DAY_MS).toISOString().slice(0, 10);

    body.innerHTML = `
      <div class="panel">
        <div class="step-label"><span class="step-num">1</span> Set your exam date (AD or Bikram Sambat)</div>
        <div class="field-grid">
          <div class="field"><label for="exName">Exam Name</label><input id="exName" type="text" value="${(saved.name || "Board / Entrance Exam").replace(/"/g, "&quot;")}" /></div>
          <div class="field"><label for="exDate">Exam Date (AD)</label><input id="exDate" type="date" value="${defDate}" /></div>
        </div>
        <details class="fine-tune" style="margin-top:10px;">
          <summary>Or pick using Bikram Sambat (BS) date</summary>
          <div class="field-grid" style="margin-top:10px;align-items:end;">
            <div class="field"><label for="exBy">BS Year</label><input id="exBy" type="number" min="2080" max="2090" value="2083" /></div>
            <div class="field"><label for="exBm">BS Month (1–12)</label><input id="exBm" type="number" min="1" max="12" value="12" /></div>
            <div class="field"><label for="exBd">BS Day</label><input id="exBd" type="number" min="1" max="32" value="15" /></div>
            <button type="button" class="chip" id="exApplyBs">Use BS Date</button>
          </div>
        </details>
      </div>
      <div class="panel" id="exOut"></div>
    `;

    const nameEl = body.querySelector("#exName");
    const dateEl = body.querySelector("#exDate");
    const outEl = body.querySelector("#exOut");

    const draw = () => {
      const name = nameEl.value.trim() || "Your Exam";
      const dStr = dateEl.value;
      try { localStorage.setItem(STORE_EXAM, JSON.stringify({ name, date: dStr })); } catch {}
      const left = daysUntil(dStr);
      const weeks = Math.max(0, Math.ceil(left / 7));
      const p = dStr.split("-").map(Number);
      const bs = p.length === 3 ? adToBs(new Date(p[0], p[1] - 1, p[2])) : null;
      const phases = weeks <= 1 ? ["Final Revision & Rest"] : Array.from({ length: Math.min(weeks, 12) }, (_, i) => {
        if (i === Math.min(weeks, 12) - 1) return "Mock Tests + Weak Spots";
        if (i === Math.min(weeks, 12) - 2) return "Full Past-Paper Practice";
        return `Core Syllabus Block ${i + 1}`;
      });

      outEl.innerHTML = `
        <div style="text-align:center;padding:16px;border-radius:16px;background:${left <= 7 ? "var(--red-bg)" : "#EFF6FF"};margin-bottom:14px;">
          <div style="font-size:13px;font-weight:800;color:var(--muted);text-transform:uppercase;">${name}</div>
          <div style="font-size:48px;font-weight:900;color:${left <= 7 ? "var(--red)" : "var(--primary)"};line-height:1.1;">${left > 0 ? left : 0} <span style="font-size:18px;">days left</span></div>
          <div style="font-size:13px;font-weight:700;color:var(--muted);margin-top:4px;">${weeks} week${weeks === 1 ? "" : "s"} · ${dStr} AD${bs ? ` (${bs.monthName} ${bs.d}, ${bs.y} BS)` : ""}</div>
        </div>
        <div class="step-label"><span class="step-num">2</span> Week-by-Week Revision Shape</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;">
          ${phases.map((lbl, i) => `
            <div style="padding:10px 12px;border-radius:12px;border:1.5px solid var(--soft);background:#fff;">
              <div style="font-size:11.5px;font-weight:800;color:var(--primary);">WEEK ${i + 1}</div>
              <div style="font-size:13.5px;font-weight:700;">${lbl}</div>
            </div>`).join("")}
        </div>
      `;
    };

    body.querySelector("#exApplyBs").addEventListener("click", () => {
      const ad = bsToAd(Number(body.querySelector("#exBy").value), Number(body.querySelector("#exBm").value), Number(body.querySelector("#exBd").value));
      if (!ad) return showToast("Enter a valid BS date");
      dateEl.value = `${ad.getUTCFullYear()}-${String(ad.getUTCMonth() + 1).padStart(2, "0")}-${String(ad.getUTCDate()).padStart(2, "0")}`;
      draw();
      showToast("Converted BS date!");
    });
    nameEl.addEventListener("input", draw);
    dateEl.addEventListener("input", draw);
    draw();
  }

  function renderFestivals() {
    const sorted = FESTIVALS.map((f) => ({ ...f, left: daysUntil(f.date) }))
      .filter((f) => f.left >= 0)
      .sort((a, b) => a.left - b.left);
    body.innerHTML = `
      <div class="panel">
        <div class="step-label"><span class="step-num">🪔</span> Upcoming Festivals (Nepali &amp; South Asian Calendar)</div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${sorted.map((f) => {
            const p = f.date.split("-").map(Number);
            const bs = adToBs(new Date(p[0], p[1] - 1, p[2]));
            return `
              <div class="file-row" style="padding:12px 14px;">
                <div style="min-width:0;">
                  <div style="font-weight:800;font-size:15px;">${f.ico} ${f.name}</div>
                  <div style="font-size:12.5px;color:var(--muted);">${f.date} AD${bs ? ` · ${bs.monthName} ${bs.d}, ${bs.y} BS` : ""}</div>
                </div>
                <span class="badge ${f.left <= 14 ? "ok" : "warn"}" style="flex-shrink:0;">${f.left === 0 ? "Today!" : `${f.left} days`}</span>
              </div>`;
          }).join("")}
        </div>
      </div>
    `;
  }

  function renderPoster() {
    const defD = sharedDate || new Date(Date.now() + 30 * DAY_MS).toISOString().slice(0, 10);
    body.innerHTML = `
      <div class="panel">
        <div class="step-label"><span class="step-num">1</span> Create Noticeboard Countdown Poster (with live QR)</div>
        <div class="field-grid">
          <div class="field"><label for="psTitle">Event / Headline</label><input id="psTitle" type="text" value="${(sharedTitle || "FINAL EXAMS").replace(/"/g, "&quot;")}" /></div>
          <div class="field"><label for="psDate">Target Date</label><input id="psDate" type="date" value="${defD}" /></div>
          <div class="field"><label for="psM1">Message 1</label><input id="psM1" type="text" value="Stay focused every day." /></div>
          <div class="field"><label for="psM2">Message 2</label><input id="psM2" type="text" value="Scan QR for live days left" /></div>
          <div class="field"><label for="psM3">Message 3 (Footer)</label><input id="psM3" type="text" value="Noticeboard · tools.soupup.ai" /></div>
        </div>
      </div>
      <div class="panel">
        <div class="step-label"><span class="step-num">2</span> Live Poster Preview &amp; Save</div>
        <div class="canvas-stage" style="background:#E2E8F0;padding:12px;margin-bottom:12px;">
          <canvas id="psCanvas" style="border-radius:10px;max-height:440px;"></canvas>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn-save" id="psSaveBtn">↓ Save Printable Poster (PNG)</button>
        </div>
      </div>
    `;

    const c = body.querySelector("#psCanvas");
    const drawPoster = () => {
      const title = body.querySelector("#psTitle").value.trim() || "EVENT COUNTDOWN";
      const dStr = body.querySelector("#psDate").value;
      const m1 = body.querySelector("#psM1").value.trim();
      const m2 = body.querySelector("#psM2").value.trim();
      const m3 = body.querySelector("#psM3").value.trim();
      const left = Math.max(0, daysUntil(dStr));

      c.width = 1200;
      c.height = 1600;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, 1200, 1600);
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 24;
      ctx.strokeRect(36, 36, 1128, 1528);

      ctx.fillStyle = "#0F172A";
      ctx.fillRect(36, 36, 1128, 240);
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.font = "900 72px system-ui, sans-serif";
      ctx.fillText(title.toUpperCase().slice(0, 22), 600, 160);
      ctx.font = "700 34px system-ui, sans-serif";
      ctx.fillStyle = "#93C5FD";
      ctx.fillText(`TARGET DATE: ${dStr}`, 600, 226);

      ctx.fillStyle = "#2563EB";
      ctx.font = "900 280px system-ui, sans-serif";
      ctx.fillText(String(left), 600, 590);
      ctx.fillStyle = "#0F172A";
      ctx.font = "800 54px system-ui, sans-serif";
      ctx.fillText("DAYS REMAINING", 600, 675);

      ctx.fillStyle = "#334155";
      ctx.font = "700 42px system-ui, sans-serif";
      if (m1) ctx.fillText(m1.slice(0, 42), 600, 810);
      ctx.font = "600 36px system-ui, sans-serif";
      if (m2) ctx.fillText(m2.slice(0, 46), 600, 880);

      // Embed live countdown QR code
      const liveUrl = `https://tools.soupup.ai/countdown?t=${encodeURIComponent(title)}&d=${encodeURIComponent(dStr)}`;
      if (window.qrcode) {
        const qr = window.qrcode(0, "M");
        qr.addData(liveUrl);
        qr.make();
        const n = qr.getModuleCount();
        const qSize = 360;
        const cell = qSize / (n + 4);
        const qx = 420, qy = 970;
        ctx.fillStyle = "#F8FAFC";
        ctx.fillRect(qx - 16, qy - 16, qSize + 32, qSize + 32);
        ctx.fillStyle = "#0F172A";
        for (let r = 0; r < n; r++)
          for (let col = 0; col < n; col++)
            if (qr.isDark(r, col)) ctx.fillRect(qx + (col + 2) * cell, qy + (r + 2) * cell, Math.ceil(cell), Math.ceil(cell));
      }

      ctx.fillStyle = "#64748B";
      ctx.font = "700 30px system-ui, sans-serif";
      ctx.fillText("SCAN QR TO VIEW LIVE COUNTDOWN", 600, 1410);
      if (m3) {
        ctx.font = "600 28px system-ui, sans-serif";
        ctx.fillText(m3.slice(0, 52), 600, 1485);
      }
    };

    body.querySelectorAll("input").forEach((el) => el.addEventListener("input", drawPoster));
    body.querySelector("#psSaveBtn").addEventListener("click", async () => {
      const blob = await new Promise((r) => c.toBlob(r, "image/png"));
      downloadBlob(blob, "countdown-qr-poster.png");
      showToast("Saved printable QR poster!");
    });
    drawPoster();
  }

  function renderTab() {
    root.querySelectorAll(".tab-btn").forEach((b) => {
      const on = b.dataset.t === tab;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", String(on));
    });
    if (tab === "exam") renderExam();
    else if (tab === "festivals") renderFestivals();
    else renderPoster();
  }

  root.querySelectorAll(".tab-btn").forEach((b) =>
    b.addEventListener("click", () => { tab = b.dataset.t; renderTab(); })
  );
  renderTab();
}
