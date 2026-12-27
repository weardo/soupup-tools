import { downloadBlob, formatBytes, showToast, wireDropzone } from "./app.js";

let whisperCache = {};

const CAPTION_STYLES = [
  { id: "hormozi", name: "Hormozi Bold", swatch: "color:#FACC15;font-weight:900;text-shadow:0 2px 0 #000;", font: "900 54px Impact, 'Arial Black', sans-serif", upper: true, color: "#FFFFFF", hi: "#FACC15", stroke: "#000000", strokeW: 11, bg: null, shadow: true, assColor: "&H00FFFFFF", assHi: "&H0015CCFA", assOut: "&H00000000" },
  { id: "mrbeast", name: "MrBeast Pop", swatch: "color:#38BDF8;font-weight:900;text-shadow:0 3px 0 #0F172A;", font: "900 56px 'Arial Black', system-ui, sans-serif", upper: true, color: "#FFFFFF", hi: "#38BDF8", stroke: "#0F172A", strokeW: 12, bg: null, shadow: true, assColor: "&H00FFFFFF", assHi: "&H00F8BD38", assOut: "&H002A170F" },
  { id: "highlight", name: "Yellow Box", swatch: "background:#FACC15;color:#0F172A;font-weight:900;", font: "900 46px system-ui, sans-serif", upper: true, color: "#0F172A", hi: "#DC2626", stroke: null, strokeW: 0, bg: "#FACC15", shadow: false, assColor: "&H002A170F", assHi: "&H002626DC", assOut: "&H0015CCFA" },
  { id: "karaoke", name: "Karaoke Green", swatch: "color:#22C55E;font-weight:900;text-shadow:0 2px 0 #000;", font: "900 50px system-ui, sans-serif", upper: true, color: "#E2E8F0", hi: "#22C55E", stroke: "#000000", strokeW: 9, bg: null, shadow: true, assColor: "&H00F0E8E2", assHi: "&H005EC522", assOut: "&H00000000" },
  { id: "glass", name: "Dark Glass", swatch: "background:rgba(255,255,255,0.16);color:#fff;font-weight:700;", font: "700 42px system-ui, sans-serif", upper: false, color: "#FFFFFF", hi: "#38BDF8", stroke: null, strokeW: 0, bg: "rgba(15,23,42,0.84)", shadow: false, assColor: "&H00FFFFFF", assHi: "&H00F8BD38", assOut: "&H802A170F" },
  { id: "neon", name: "Neon Cyber", swatch: "color:#00F0FF;font-weight:900;text-shadow:0 0 10px #00F0FF;", font: "900 48px system-ui, sans-serif", upper: true, color: "#F0ABFC", hi: "#00F0FF", stroke: "#3B0764", strokeW: 7, bg: "rgba(9,9,24,0.74)", shadow: true, assColor: "&H00FCABF0", assHi: "&H00FFF000", assOut: "&H0064073B" },
  { id: "netflix", name: "Netflix Clean", swatch: "color:#F8FAFC;font-weight:600;text-shadow:0 2px 6px #000;", font: "600 40px 'Helvetica Neue', Arial, sans-serif", upper: false, color: "#F8FAFC", hi: "#FFFFFF", stroke: "#000000", strokeW: 5, bg: null, shadow: true, assColor: "&H00FCFAF8", assHi: "&H00FFFFFF", assOut: "&H00000000" },
  { id: "docu", name: "Editorial Serif", swatch: "color:#FDE68A;font-family:Georgia,serif;font-weight:700;", font: "700 44px Georgia, 'Times New Roman', serif", upper: false, color: "#FEF3C7", hi: "#FBBF24", stroke: "#1C1917", strokeW: 5, bg: null, shadow: true, assColor: "&H00C7F3FE", assHi: "&H0024BFFB", assOut: "&H0017191C" },
  { id: "breaking", name: "Red Viral Hook", swatch: "background:#DC2626;color:#fff;font-weight:900;", font: "900 46px 'Arial Black', sans-serif", upper: true, color: "#FFFFFF", hi: "#FEF08A", stroke: null, strokeW: 0, bg: "#DC2626", shadow: true, assColor: "&H00FFFFFF", assHi: "&H008AF0FE", assOut: "&H002626DC" },
  { id: "aesthetic", name: "Soft Aesthetic", swatch: "background:rgba(190,24,93,0.45);color:#FBCFE8;font-weight:600;", font: "600 42px 'Trebuchet MS', system-ui, sans-serif", upper: false, color: "#FFF1F2", hi: "#FBCFE8", stroke: "#831843", strokeW: 4, bg: "rgba(131,24,67,0.48)", shadow: true, assColor: "&H00F2F1FF", assHi: "&H00E8CFFB", assOut: "&H00431883" },
  { id: "vhs", name: "Retro VHS", swatch: "color:#FDE047;font-family:monospace;font-weight:700;", font: "700 40px ui-monospace, 'Courier New', monospace", upper: true, color: "#FDE047", hi: "#4ADE80", stroke: "#000000", strokeW: 6, bg: "rgba(0,0,0,0.68)", shadow: true, assColor: "&H0047E0FD", assHi: "&H0080DE4A", assOut: "&H00000000" },
  { id: "hinglish", name: "Desi Fire", swatch: "color:#FB923C;font-weight:900;text-shadow:0 2px 0 #7C2D12;", font: "900 54px 'Arial Black', sans-serif", upper: true, color: "#FFFFFF", hi: "#FB923C", stroke: "#7C2D12", strokeW: 11, bg: null, shadow: true, assColor: "&H00FFFFFF", assHi: "&H003C92FB", assOut: "&H00122D7C" },
];

async function decodeTo16kMono(arrayBuffer) {
  const AC = window.AudioContext || window.webkitAudioContext;
  const ac = new AC();
  const decoded = await ac.decodeAudioData(arrayBuffer.slice(0));
  ac.close();
  const targetRate = 16000;
  const len = Math.ceil(decoded.duration * targetRate);
  const offline = new OfflineAudioContext(1, len, targetRate);
  const src = offline.createBufferSource();
  src.buffer = decoded;
  src.connect(offline.destination);
  src.start();
  const rendered = await offline.startRendering();
  return rendered.getChannelData(0);
}

function fmtSrtTime(sec) {
  const s = Math.max(0, Number(sec) || 0);
  const hh = String(Math.floor(s / 3600)).padStart(2, "0");
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(Math.floor(s % 60)).padStart(2, "0");
  const ms = String(Math.round((s % 1) * 1000)).padStart(3, "0");
  return `${hh}:${mm}:${ss},${ms}`;
}

function fmtAssTime(sec) {
  const s = Math.max(0, Number(sec) || 0);
  const h = Math.floor(s / 3600);
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(Math.floor(s % 60)).padStart(2, "0");
  const cs = String(Math.min(99, Math.round((s % 1) * 100))).padStart(2, "0");
  return `${h}:${m}:${ss}.${cs}`;
}

export function renderTranscribeTool(root) {
  let mediaBlob = null;
  let mediaUrl = null;
  let isVideo = false;
  let mediaRec = null;
  let micStream = null;
  let recChunks = [];
  let rawChunks = [
    { timestamp: [0, 2.2], text: "Welcome to free offline captions" },
    { timestamp: [2.2, 4.5], text: "Pick any viral style you love" },
  ];
  let activeStyleId = "hormozi";
  let previewRaf = null;
  let burnedBlob = null;
  let burnedUrl = null;
  let isBurning = false;

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>🎙️ Auto-Caption Studio (Offline Whisper AI)</h1>
        <p class="tool-sub">12 viral caption styles · Live video preview · Burn captions directly into video or export .SRT/.ASS</p>
      </div>
    </div>

    <div class="tool-split">
      <div class="tool-col">
        <div class="panel">
          <div class="step-label"><span class="step-num">1</span> Pick a Reel, Short, video or voice note</div>
          <div class="dropzone" id="trDrop">
            <input type="file" accept="video/*,audio/*" aria-label="Choose video or audio to auto-caption offline" />
            <div class="drop-ico" aria-hidden="true">🎬</div>
            <div class="drop-title">Tap to pick MP4, MOV, WebM, MP3 or WAV</div>
            <div class="drop-sub">Zero upload · Whisper AI (~40 MB) downloads once on click &amp; caches offline</div>
          </div>
          <div class="btn-row" style="margin-top:10px;">
            <button type="button" class="btn" id="trRecBtn">🎤 Record Voice</button>
            <button type="button" class="btn btn-danger hidden" id="trStopBtn">■ Stop Recording</button>
          </div>
        </div>

        <div class="panel hidden" id="trWork">
          <div class="step-label"><span class="step-num">2</span> Generate Timed Captions Offline</div>
          <div class="field-grid" style="margin-bottom:12px;">
            <div class="field">
              <label for="trModel">Whisper AI Model (cached locally)</label>
              <select id="trModel">
                <option value="Xenova/whisper-tiny.en" selected>Fast English (~40 MB · best for phones)</option>
                <option value="Xenova/whisper-tiny">Multilingual (~45 MB · Hindi/Nepali/99 langs)</option>
              </select>
            </div>
            <div class="field">
              <label for="trWordsPer">Caption Pace</label>
              <select id="trWordsPer">
                <option value="3" selected>3 words / line (Viral Reels)</option>
                <option value="2">2 words / line (Fast Hormozi)</option>
                <option value="5">5 words / line (YouTube)</option>
                <option value="8">8 words / line (Cinema)</option>
              </select>
            </div>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-primary" id="trRunBtn" style="flex:1 1 200px;">✨ Auto-Transcribe With Offline AI</button>
          </div>
          <div id="trProgWrap" class="hidden" style="margin-top:10px;">
            <div class="stat-bar" id="trStatus" style="margin-bottom:6px;">Initializing Whisper AI...</div>
            <div style="height:8px;border-radius:99px;background:var(--soft);overflow:hidden;">
              <div id="trBar" style="height:100%;width:5%;background:var(--primary);transition:width 0.15s;"></div>
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="step-label"><span class="step-num">3</span> Pick Style &amp; Edit Transcript</div>
          <div class="style-swatch-grid" id="trStyles" role="group" aria-label="12 trending caption styles" style="margin-bottom:14px;">
            ${CAPTION_STYLES.map((s) => `
              <button type="button" class="style-swatch ${s.id === activeStyleId ? "active" : ""}" aria-pressed="${s.id === activeStyleId}" data-st="${s.id}">
                <span class="style-swatch-sample" style="${s.swatch}">${s.upper ? "VIRAL" : "Viral"}</span>
                <span class="style-swatch-lbl">${s.name}</span>
              </button>`).join("")}
          </div>

          <div class="field-grid" style="margin-bottom:12px;">
            <div class="field">
              <label for="trPos">Vertical Position (<span id="trPosLbl">75%</span>)</label>
              <input id="trPos" type="range" min="18" max="88" value="75" />
            </div>
            <div class="field">
              <label for="trSize">Font Scale (<span id="trSizeLbl">100%</span>)</label>
              <input id="trSize" type="range" min="65" max="145" value="100" />
            </div>
          </div>

          <div class="field">
            <label for="trText">Editable Caption Transcript</label>
            <textarea id="trText" rows="4" style="font-size:14px;">Welcome to free offline captions. Pick any viral style you love.</textarea>
          </div>
        </div>
      </div>

      <div class="tool-col tool-sticky">
        <div class="panel">
          <div class="step-label"><span class="step-num">👁</span> Live Preview &amp; Export</div>
          <div style="display:flex;flex-direction:column;align-items:center;gap:10px;margin-bottom:14px;">
            <video id="trVid" playsinline class="hidden" style="display:none;"></video>
            <audio id="trAud" controls class="hidden" style="width:100%;"></audio>
            <canvas id="trPreview" width="540" height="540" style="width:min(380px,100%);border-radius:16px;border:1px solid var(--soft);background:#0F172A;cursor:pointer;"></canvas>
            <div class="btn-row hidden" id="trVidControls" style="justify-content:center;">
              <button type="button" class="chip" id="trPlayBtn">▶ Play Live Captioned Preview</button>
              <button type="button" class="chip" id="trRestartBtn">⏮ 0:00</button>
            </div>
          </div>

          <div class="btn-row" style="margin-bottom:10px;">
            <button type="button" class="btn btn-save hidden" id="trBurnBtn">🎬 Render &amp; Download Burned-In Video</button>
            <button type="button" class="btn btn-primary" id="trSrtBtn">↓ .SRT</button>
            <button type="button" class="btn" id="trAssBtn">↓ .ASS</button>
            <button type="button" class="btn" id="trTxtBtn">↓ .TXT</button>
            <button type="button" class="btn" id="trCopyBtn">📋 Copy</button>
          </div>

          <div id="trBurnProgWrap" class="hidden" style="margin-top:10px;">
            <div class="stat-bar" id="trBurnStat" style="margin-bottom:6px;">Burning captions onto video frames...</div>
            <div style="height:8px;border-radius:99px;background:var(--soft);overflow:hidden;">
              <div id="trBurnBar" style="height:100%;width:0%;background:var(--green);transition:width 0.12s;"></div>
            </div>
          </div>

          <div id="trBurnOut" class="hidden" style="margin-top:14px;padding:12px;border-radius:14px;background:var(--bg);">
            <div class="stat-bar" id="trBurnInfo" style="margin-bottom:8px;background:#fff;"></div>
            <video id="trBurnedVid" controls playsinline style="width:100%;max-height:360px;border-radius:12px;background:#0F172A;display:block;margin-bottom:10px;"></video>
            <button type="button" class="btn btn-save" id="trBurnSaveBtn" style="width:100%;">↓ Save Captioned Video</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const work = root.querySelector("#trWork");
  const vidEl = root.querySelector("#trVid");
  const audEl = root.querySelector("#trAud");
  const vidCtrls = root.querySelector("#trVidControls");
  const playBtn = root.querySelector("#trPlayBtn");
  const burnBtn = root.querySelector("#trBurnBtn");
  const burnProgWrap = root.querySelector("#trBurnProgWrap");
  const burnStat = root.querySelector("#trBurnStat");
  const burnBar = root.querySelector("#trBurnBar");
  const burnOut = root.querySelector("#trBurnOut");
  const burnedVid = root.querySelector("#trBurnedVid");
  const runBtn = root.querySelector("#trRunBtn");
  const progWrap = root.querySelector("#trProgWrap");
  const statusEl = root.querySelector("#trStatus");
  const barEl = root.querySelector("#trBar");
  const textEl = root.querySelector("#trText");
  const prevCanvas = root.querySelector("#trPreview");
  const pctx = prevCanvas.getContext("2d");
  const posEl = root.querySelector("#trPos");
  const sizeEl = root.querySelector("#trSize");
  const wordsPerEl = root.querySelector("#trWordsPer");
  const recBtn = root.querySelector("#trRecBtn");
  const stopBtn = root.querySelector("#trStopBtn");

  function getStyle() {
    return CAPTION_STYLES.find((s) => s.id === activeStyleId) || CAPTION_STYLES[0];
  }

  function buildTimedCues() {
    const wpl = Number(wordsPerEl.value) || 3;
    const cues = [];
    const sourceText = textEl.value.trim();
    const rawJoined = rawChunks.map((c) => (c.text || "").trim()).join(" ").trim();
    if (rawChunks.length && sourceText === rawJoined) {
      for (const ch of rawChunks) {
        const words = (ch.text || "").trim().split(/\s+/).filter(Boolean);
        const t0 = ch.timestamp?.[0] || 0;
        const t1 = ch.timestamp?.[1] || t0 + Math.max(1.2, words.length * 0.42);
        const groups = Math.max(1, Math.ceil(words.length / wpl));
        const step = (t1 - t0) / groups;
        for (let g = 0; g < groups; g++) {
          const slice = words.slice(g * wpl, (g + 1) * wpl).join(" ");
          if (slice) cues.push({ start: t0 + g * step, end: t0 + (g + 1) * step, text: slice });
        }
      }
      if (cues.length) return cues;
    }
    const words = sourceText.split(/\s+/).filter(Boolean);
    const totalDur = isVideo && vidEl.duration && Number.isFinite(vidEl.duration) ? vidEl.duration : Math.max(3, words.length * 0.42);
    const groups = Math.max(1, Math.ceil(words.length / wpl));
    const step = totalDur / groups;
    for (let g = 0; g < groups; g++) {
      const slice = words.slice(g * wpl, (g + 1) * wpl).join(" ");
      if (slice) cues.push({ start: g * step, end: (g + 1) * step, text: slice });
    }
    return cues.length ? cues : [{ start: 0, end: 3, text: "YOUR VIRAL CAPTION" }];
  }

  function drawCaptionOnContext(ctx, w, h, curTime, cues) {
    const st = getStyle();
    const scale = (Number(sizeEl.value) / 100) * (w / 720);
    const yPct = Number(posEl.value) / 100;

    let cue = cues.find((c) => curTime >= c.start && curTime <= c.end);
    if (!cue && curTime === 0) cue = cues[0];
    if (!cue) return;

    const line = st.upper ? cue.text.toUpperCase() : cue.text;
    const words = line.split(/\s+/).filter(Boolean);
    if (!words.length) return;
    const progress = Math.max(0, Math.min(0.999, (curTime - cue.start) / Math.max(0.05, cue.end - cue.start)));
    const hiIdx = Math.min(words.length - 1, Math.floor(progress * words.length));

    ctx.save();
    const pxFont = Math.max(18, Math.round(Number((st.font.match(/(\d+)px/) || [0, 48])[1]) * scale));
    ctx.font = st.font.replace(/\d+px/, `${pxFont}px`);
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";

    // Wrap into max 2 lines if wider than 88% of canvas
    const maxW = w * 0.88;
    const spaceW = ctx.measureText(" ").width;
    const lines = [];
    let curLine = [];
    let curW = 0;
    words.forEach((wd, idx) => {
      const ww = ctx.measureText(wd).width;
      if (curLine.length && curW + spaceW + ww > maxW) {
        lines.push({ items: curLine, width: curW });
        curLine = [{ wd, idx, ww }];
        curW = ww;
      } else {
        if (curLine.length) curW += spaceW;
        curLine.push({ wd, idx, ww });
        curW += ww;
      }
    });
    if (curLine.length) lines.push({ items: curLine, width: curW });

    const lineGap = pxFont * 1.24;
    const blockH = lines.length * lineGap;
    const startY = h * yPct - blockH / 2 + lineGap / 2;

    if (st.bg) {
      const widest = Math.max(...lines.map((l) => l.width));
      const padX = pxFont * 0.48;
      const padY = pxFont * 0.28;
      ctx.fillStyle = st.bg;
      ctx.beginPath();
      ctx.roundRect(w / 2 - widest / 2 - padX, startY - lineGap / 2 - padY / 2, widest + padX * 2, blockH + padY, Math.max(10, pxFont * 0.3));
      ctx.fill();
    }

    lines.forEach((ln, li) => {
      let x = w / 2 - ln.width / 2;
      const cy = startY + li * lineGap;
      ln.items.forEach(({ wd, idx, ww }) => {
        const isHi = idx === hiIdx;
        ctx.save();
        if (st.shadow) {
          ctx.shadowColor = st.id === "neon" ? "#00F0FF" : "rgba(0,0,0,0.85)";
          ctx.shadowBlur = st.id === "neon" ? Math.round(20 * scale) : Math.round(9 * scale);
          ctx.shadowOffsetY = st.id === "mrbeast" ? Math.round(6 * scale) : Math.round(2 * scale);
        }
        if (st.stroke && st.strokeW) {
          ctx.lineJoin = "round";
          ctx.lineWidth = Math.max(2, st.strokeW * scale * 0.85);
          ctx.strokeStyle = st.stroke;
          ctx.strokeText(wd, x, cy);
        }
        ctx.fillStyle = isHi ? st.hi : st.color;
        ctx.fillText(wd, x, cy);
        ctx.restore();
        x += ww + spaceW;
      });
    });
    ctx.restore();
  }

  function drawStyledPreview() {
    root.querySelector("#trPosLbl").textContent = `${posEl.value}%`;
    root.querySelector("#trSizeLbl").textContent = `${sizeEl.value}%`;
    const cues = buildTimedCues();

    if (isVideo && vidEl.videoWidth > 0) {
      const targetW = Math.min(540, vidEl.videoWidth);
      const targetH = Math.round((targetW * vidEl.videoHeight) / vidEl.videoWidth);
      if (prevCanvas.width !== targetW || prevCanvas.height !== targetH) {
        prevCanvas.width = targetW;
        prevCanvas.height = targetH;
      }
      pctx.drawImage(vidEl, 0, 0, targetW, targetH);
      drawCaptionOnContext(pctx, targetW, targetH, vidEl.currentTime || 0, cues);
    } else {
      if (prevCanvas.width !== 540 || prevCanvas.height !== 380) {
        prevCanvas.width = 540; prevCanvas.height = 380;
      }
      const g = pctx.createLinearGradient(0, 0, 540, 380);
      g.addColorStop(0, "#0F172A");
      g.addColorStop(0.55, "#1E293B");
      g.addColorStop(1, "#312E81");
      pctx.fillStyle = g;
      pctx.fillRect(0, 0, 540, 380);
      drawCaptionOnContext(pctx, 540, 380, 0.7, cues);
    }
  }

  function previewLoop() {
    drawStyledPreview();
    if (isVideo && !vidEl.paused && !vidEl.ended) {
      previewRaf = requestAnimationFrame(previewLoop);
    } else {
      playBtn.textContent = "▶ Play Live Captioned Preview";
    }
  }

  function setMedia(blob) {
    mediaBlob = blob;
    if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    mediaUrl = URL.createObjectURL(blob);
    isVideo = blob.type.startsWith("video/") || /\.(mp4|mov|webm|mkv)$/i.test(blob.name || "");
    audEl.classList.toggle("hidden", isVideo);
    vidCtrls.classList.toggle("hidden", !isVideo);
    burnBtn.classList.toggle("hidden", !isVideo);
    burnOut.classList.add("hidden");
    if (isVideo) {
      vidEl.src = mediaUrl;
      vidEl.muted = false;
      vidEl.onloadeddata = () => {
        vidEl.currentTime = Math.min(0.2, (vidEl.duration || 1) * 0.1);
        drawStyledPreview();
      };
      vidEl.onseeked = drawStyledPreview;
    } else {
      audEl.src = mediaUrl;
    }
    work.classList.remove("hidden");
    drawStyledPreview();
  }

  wireDropzone(root.querySelector("#trDrop"), (fs) => {
    setMedia(fs[0]);
    showToast(isVideo ? "Video loaded! Transcribe or preview burned-in styles below." : "Audio loaded! Tap Auto-Transcribe.");
  });

  playBtn.addEventListener("click", () => {
    if (!isVideo) return;
    if (vidEl.paused) {
      if (vidEl.ended) vidEl.currentTime = 0;
      vidEl.play().catch(() => {});
      playBtn.textContent = "⏸ Pause Preview";
      previewLoop();
    } else {
      vidEl.pause();
      cancelAnimationFrame(previewRaf);
      playBtn.textContent = "▶ Play Live Captioned Preview";
    }
  });
  root.querySelector("#trRestartBtn").addEventListener("click", () => {
    if (!isVideo) return;
    vidEl.currentTime = 0;
    drawStyledPreview();
  });
  prevCanvas.addEventListener("click", () => { if (isVideo) playBtn.click(); });

  recBtn.addEventListener("click", async () => {
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recChunks = [];
      mediaRec = new MediaRecorder(micStream);
      mediaRec.ondataavailable = (e) => { if (e.data.size) recChunks.push(e.data); };
      mediaRec.onstop = () => {
        setMedia(new Blob(recChunks, { type: mediaRec.mimeType || "audio/webm" }));
        showToast("Voice recorded! Tap Auto-Transcribe Offline.");
      };
      mediaRec.start();
      recBtn.classList.add("hidden");
      stopBtn.classList.remove("hidden");
    } catch {
      showToast("Microphone permission denied or unavailable");
    }
  });
  stopBtn.addEventListener("click", () => {
    if (mediaRec && mediaRec.state !== "inactive") mediaRec.stop();
    if (micStream) { micStream.getTracks().forEach((t) => t.stop()); micStream = null; }
    stopBtn.classList.add("hidden");
    recBtn.classList.remove("hidden");
  });

  runBtn.addEventListener("click", async () => {
    if (!mediaBlob) return;
    runBtn.disabled = true;
    progWrap.classList.remove("hidden");
    statusEl.textContent = "Decoding audio to 16 kHz locally...";
    barEl.style.width = "10%";
    try {
      const pcm = await decodeTo16kMono(await mediaBlob.arrayBuffer());
      const modelId = root.querySelector("#trModel").value;
      if (!whisperCache[modelId]) {
        statusEl.textContent = "Caching Whisper AI weights locally (one-time)...";
        const { pipeline, env } = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.4.0");
        env.allowLocalModels = false;
        env.useBrowserCache = true;
        whisperCache[modelId] = await pipeline("automatic-speech-recognition", modelId, {
          dtype: "q8",
          progress_callback: (p) => {
            if (p.status === "progress" && p.progress != null) {
              const pct = Math.round(p.progress);
              statusEl.textContent = `Caching ${p.file || "Whisper"} (${pct}%) — cached offline after first load`;
              barEl.style.width = `${Math.max(12, Math.min(85, pct))}%`;
            }
          },
        });
      }
      statusEl.textContent = "Transcribing speech on your device...";
      barEl.style.width = "88%";
      const out = await whisperCache[modelId](pcm, { chunk_length_s: 30, stride_length_s: 5, return_timestamps: true });
      const text = (out?.text || "").trim();
      rawChunks = Array.isArray(out?.chunks) && out.chunks.length ? out.chunks : [{ timestamp: [0, 4], text }];
      textEl.value = text || "(No speech detected)";
      drawStyledPreview();
      statusEl.innerHTML = `<span class="badge ok">✓ Transcribed locally</span><span>${text.split(/\s+/).filter(Boolean).length} words · Ready to burn into video or save .SRT</span>`;
      barEl.style.width = "100%";
      showToast("Captions synced! Tap Play or Render Burned-In Video.");
    } catch (err) {
      statusEl.innerHTML = `<span class="badge bad">⚠ ${err.message || "Transcription failed (first run needs internet to cache model)"}</span>`;
    } finally {
      runBtn.disabled = false;
    }
  });

  // --- BURN CAPTIONS DIRECTLY INTO VIDEO (VIDEO + ORIGINAL AUDIO) ---
  burnBtn.addEventListener("click", async () => {
    if (!isVideo || !mediaUrl || isBurning) return;
    isBurning = true;
    burnBtn.disabled = true;
    burnOut.classList.add("hidden");
    burnProgWrap.classList.remove("hidden");
    burnBar.style.width = "4%";
    burnStat.textContent = "Preparing HD caption renderer...";

    const cues = buildTimedCues();
    const renderVid = document.createElement("video");
    renderVid.src = mediaUrl;
    renderVid.playsInline = true;
    renderVid.crossOrigin = "anonymous";

    try {
      await new Promise((res, rej) => { renderVid.onloadeddata = res; renderVid.onerror = rej; });
      const maxDim = 1080;
      const scale = Math.min(1, maxDim / Math.max(renderVid.videoWidth, renderVid.videoHeight));
      const rw = Math.round(renderVid.videoWidth * scale) & ~1;
      const rh = Math.round(renderVid.videoHeight * scale) & ~1;
      const rc = document.createElement("canvas");
      rc.width = rw; rc.height = rh;
      const rctx = rc.getContext("2d");

      const tracks = [...rc.captureStream(30).getVideoTracks()];
      let ac = null;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ac = new AC();
        const srcNode = ac.createMediaElementSource(renderVid);
        const dest = ac.createMediaStreamDestination();
        srcNode.connect(dest);
        // Keep silent in speakers while rendering cleanly
        tracks.push(...dest.stream.getAudioTracks());
      } catch {}

      const mime = MediaRecorder.isTypeSupported("video/mp4;codecs=avc1")
        ? "video/mp4"
        : MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
        ? "video/webm;codecs=vp9,opus"
        : "video/webm";
      const ext = mime.startsWith("video/mp4") ? "mp4" : "webm";

      const outChunks = [];
      const mr = new MediaRecorder(new MediaStream(tracks), { mimeType: mime, videoBitsPerSecond: 4500000 });
      mr.ondataavailable = (e) => { if (e.data.size) outChunks.push(e.data); };

      const donePromise = new Promise((resolve) => { mr.onstop = resolve; });
      mr.start(200);
      renderVid.currentTime = 0;
      await renderVid.play();

      let burnRaf = null;
      const tick = () => {
        rctx.drawImage(renderVid, 0, 0, rw, rh);
        drawCaptionOnContext(rctx, rw, rh, renderVid.currentTime, cues);
        const pct = renderVid.duration ? Math.min(99, Math.round((renderVid.currentTime / renderVid.duration) * 100)) : 50;
        burnBar.style.width = `${Math.max(5, pct)}%`;
        burnStat.textContent = `Burning "${getStyle().name}" captions... ${pct}% (${renderVid.currentTime.toFixed(1)}s / ${(renderVid.duration || 0).toFixed(1)}s)`;
        if (!renderVid.ended && !renderVid.paused) {
          burnRaf = requestAnimationFrame(tick);
        }
      };
      tick();

      await new Promise((resolve) => { renderVid.onended = resolve; });
      cancelAnimationFrame(burnRaf);
      mr.stop();
      await donePromise;
      if (ac) ac.close().catch(() => {});

      burnedBlob = new Blob(outChunks, { type: mime });
      if (burnedUrl) URL.revokeObjectURL(burnedUrl);
      burnedUrl = URL.createObjectURL(burnedBlob);
      burnedVid.src = burnedUrl;
      burnedVid.dataset.ext = ext;
      burnBar.style.width = "100%";
      burnStat.innerHTML = `<span class="badge ok">✓ Captioned video ready!</span><span>Preview below before saving</span>`;
      root.querySelector("#trBurnInfo").innerHTML = `<span class="badge ok">✓ ${rw}×${rh} · ${ext.toUpperCase()}</span><span>${formatBytes(burnedBlob.size)} · Style: ${getStyle().name}</span>`;
      root.querySelector("#trBurnSaveBtn").textContent = `↓ Save Captioned Video (.${ext.toUpperCase()} · ${formatBytes(burnedBlob.size)})`;
      burnOut.classList.remove("hidden");
      showToast("Burned-in video ready! Watch preview below.");
    } catch (err) {
      burnStat.innerHTML = `<span class="badge bad">⚠ ${err.message || "Could not render video in this browser"}</span>`;
    } finally {
      isBurning = false;
      burnBtn.disabled = false;
    }
  });

  root.querySelector("#trBurnSaveBtn").addEventListener("click", () => {
    if (!burnedBlob) return;
    const ext = burnedVid.dataset.ext || "webm";
    const base = (mediaBlob?.name || "captioned-video").replace(/\.[^.]+$/, "");
    downloadBlob(burnedBlob, `${base}-${activeStyleId}-captions.${ext}`);
    showToast("Saved burned-in captioned video!");
  });

  root.querySelectorAll("#trStyles .style-swatch").forEach((b) =>
    b.addEventListener("click", () => {
      root.querySelectorAll("#trStyles .style-swatch").forEach((x) => { x.classList.remove("active"); x.setAttribute("aria-pressed", "false"); });
      b.classList.add("active"); b.setAttribute("aria-pressed", "true");
      activeStyleId = b.dataset.st;
      drawStyledPreview();
    })
  );
  [posEl, sizeEl, wordsPerEl, textEl].forEach((el) => el.addEventListener("input", drawStyledPreview));

  root.querySelector("#trCopyBtn").addEventListener("click", () => {
    navigator.clipboard.writeText(textEl.value);
    showToast("Copied transcript!");
  });
  root.querySelector("#trTxtBtn").addEventListener("click", () => {
    downloadBlob(new Blob([textEl.value], { type: "text/plain;charset=utf-8" }), "captions-transcript.txt");
    showToast("Saved .txt!");
  });
  root.querySelector("#trSrtBtn").addEventListener("click", () => {
    const cues = buildTimedCues();
    const srt = cues.map((c, i) => `${i + 1}\n${fmtSrtTime(c.start)} --> ${fmtSrtTime(c.end)}\n${c.text}\n`).join("\n");
    downloadBlob(new Blob([srt], { type: "text/plain;charset=utf-8" }), `captions-${activeStyleId}.srt`);
    showToast("Saved .SRT subtitles!");
  });
  root.querySelector("#trAssBtn").addEventListener("click", () => {
    const st = getStyle();
    const cues = buildTimedCues();
    const fs = Math.round(64 * (Number(sizeEl.value) / 100));
    const marginV = Math.round((1 - Number(posEl.value) / 100) * 1920);
    const header = [
      "[Script Info]",
      "ScriptType: v4.00+",
      "PlayResX: 1080",
      "PlayResY: 1920",
      "",
      "[V4+ Styles]",
      "Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding",
      `Style: Default,Arial Black,${fs},${st.assColor},${st.assHi},${st.assOut},&H80000000,-1,0,0,0,100,100,0,0,${st.bg ? 3 : 1},${st.strokeW ? 6 : 2},3,2,60,60,${marginV},1`,
      "",
      "[Events]",
      "Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text",
    ];
    const events = cues.map((c) => {
      const txt = (st.upper ? c.text.toUpperCase() : c.text).replace(/\n/g, "\\N");
      return `Dialogue: 0,${fmtAssTime(c.start)},${fmtAssTime(c.end)},Default,,0,0,0,,${txt}`;
    });
    downloadBlob(new Blob([[...header, ...events].join("\n")], { type: "text/plain;charset=utf-8" }), `captions-${activeStyleId}.ass`);
    showToast(`Saved styled .ASS (${st.name})!`);
  });

  drawStyledPreview();
  return () => {
    cancelAnimationFrame(previewRaf);
    if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    if (burnedUrl) URL.revokeObjectURL(burnedUrl);
    if (micStream) micStream.getTracks().forEach((t) => t.stop());
  };
}
