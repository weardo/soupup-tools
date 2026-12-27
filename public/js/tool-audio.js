import { audioBufferToWavBlob, downloadBlob, formatBytes, showToast, wireDropzone } from "./app.js";

const NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

function detectPitchHz(buf, sampleRate) {
  let rms = 0;
  for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / buf.length);
  if (rms < 0.012) return null;

  const minLag = Math.floor(sampleRate / 950);
  const maxLag = Math.floor(sampleRate / 70);
  let bestLag = -1;
  let bestCorr = 0;
  for (let lag = minLag; lag <= maxLag; lag++) {
    let corr = 0;
    for (let i = 0; i < buf.length - lag; i++) corr += buf[i] * buf[i + lag];
    if (corr > bestCorr) {
      bestCorr = corr;
      bestLag = lag;
    }
  }
  return bestLag > 0 ? sampleRate / bestLag : null;
}

export function renderAudioTool(root) {
  let tab = "silence";
  let micStream = null;
  let micCtx = null;
  let micRaf = null;
  let previewUrl = null;

  function stopMic() {
    cancelAnimationFrame(micRaf);
    if (micStream) { micStream.getTracks().forEach((t) => t.stop()); micStream = null; }
    if (micCtx) { micCtx.close().catch(() => {}); micCtx = null; }
  }

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>🎙️ Voice Silence Cutter &amp; Live Mic Meter</h1>
        <p class="tool-sub">Auto-remove awkward pauses from voice notes or check live mic volume &amp; pitch</p>
      </div>
    </div>

    <div class="tab-row" role="tablist" aria-label="Voice and Mic tools" style="margin-bottom:14px;">
      <button type="button" role="tab" aria-selected="true" class="tab-btn active" data-tab="silence">✂️ Cut Silence</button>
      <button type="button" role="tab" aria-selected="false" class="tab-btn" data-tab="mic">🎚️ Live Mic</button>
    </div>

    <div id="auBody"></div>
  `;

  const body = root.querySelector("#auBody");

  function renderSilence() {
    stopMic();
    let decoded = null;
    let srcFile = null;
    let outWav = null;

    body.innerHTML = `
      <div class="panel">
        <div class="step-label"><span class="step-num">1</span> Pick a voice note, podcast, or audio clip</div>
        <div class="dropzone" id="auDrop">
          <input type="file" accept="audio/*,video/*" aria-label="Choose audio file to cut silence" />
          <div class="drop-ico" aria-hidden="true">🎤</div>
          <div class="drop-title">Tap to pick voice note or audio</div>
          <div class="drop-sub">MP3, WAV, M4A, OGG, MP4 · Cuts silent pauses automatically</div>
        </div>
      </div>

      <div class="panel hidden" id="auWork">
        <div class="step-label"><span class="step-num">2</span> Adjust silence cut &amp; preview</div>
        <div class="field" style="margin-bottom:10px;">
          <label for="auThresh">Silence Threshold (<span id="auThreshLbl">-34 dB</span>)</label>
          <input id="auThresh" type="range" min="-50" max="-18" step="1" value="-34" />
        </div>
        <div class="stat-bar" id="auStat" style="margin-bottom:10px;"></div>
        <canvas id="auWave" width="700" height="100" style="width:100%;height:92px;border-radius:12px;background:#0F172A;display:block;margin-bottom:12px;"></canvas>
        <audio id="auPlayer" controls style="width:100%;margin-bottom:12px;"></audio>
        <div class="btn-row">
          <button type="button" class="btn btn-save" id="auSaveBtn">↓ Save Clean Audio (WAV)</button>
        </div>
      </div>
    `;

    const threshEl = body.querySelector("#auThresh");
    const threshLbl = body.querySelector("#auThreshLbl");
    const statEl = body.querySelector("#auStat");
    const waveC = body.querySelector("#auWave");
    const player = body.querySelector("#auPlayer");

    function processSilence() {
      if (!decoded) return;
      const db = Number(threshEl.value);
      threshLbl.textContent = `${db} dB`;
      const ampThresh = Math.pow(10, db / 20);
      const sr = decoded.sampleRate;
      const win = Math.floor(sr * 0.04); // 40ms frames
      const mono = decoded.getChannelData(0);
      const numFrames = Math.ceil(mono.length / win);
      const keep = new Uint8Array(numFrames);

      for (let f = 0; f < numFrames; f++) {
        const s = f * win;
        const e = Math.min(mono.length, s + win);
        let peak = 0;
        for (let i = s; i < e; i++) {
          const a = Math.abs(mono[i]);
          if (a > peak) peak = a;
        }
        if (peak >= ampThresh) keep[f] = 1;
      }

      // Pad speech edges by 3 frames (~120ms) so word starts/ends stay natural
      const padded = new Uint8Array(numFrames);
      for (let f = 0; f < numFrames; f++) {
        if (keep[f]) {
          for (let k = Math.max(0, f - 3); k <= Math.min(numFrames - 1, f + 3); k++) padded[k] = 1;
        }
      }

      // Draw waveform preview (blue = kept, red = cut silence)
      const wctx = waveC.getContext("2d");
      wctx.fillStyle = "#0F172A";
      wctx.fillRect(0, 0, waveC.width, waveC.height);
      const bars = 140;
      for (let b = 0; b < bars; b++) {
        const fIdx = Math.min(numFrames - 1, Math.floor((b / bars) * numFrames));
        const s = fIdx * win;
        const e = Math.min(mono.length, s + win);
        let pk = 0;
        for (let i = s; i < e; i++) { const a = Math.abs(mono[i]); if (a > pk) pk = a; }
        const h = Math.max(4, pk * waveC.height * 0.9);
        wctx.fillStyle = padded[fIdx] ? "#38BDF8" : "#EF4444";
        wctx.fillRect(b * (waveC.width / bars), (waveC.height - h) / 2, waveC.width / bars - 1, h);
      }

      let keptSamples = 0;
      for (let f = 0; f < numFrames; f++) {
        if (padded[f]) keptSamples += Math.min(win, mono.length - f * win);
      }
      if (keptSamples < sr * 0.1) keptSamples = mono.length;

      const AC = window.AudioContext || window.webkitAudioContext;
      const ac = new AC();
      const outBuf = ac.createBuffer(decoded.numberOfChannels, keptSamples, sr);
      for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
        const src = decoded.getChannelData(ch);
        const dst = outBuf.getChannelData(ch);
        let off = 0;
        for (let f = 0; f < numFrames; f++) {
          if (!padded[f]) continue;
          const s = f * win;
          const len = Math.min(win, src.length - s, dst.length - off);
          if (len > 0) {
            dst.set(src.subarray(s, s + len), off);
            off += len;
          }
        }
      }

      outWav = audioBufferToWavBlob(outBuf);
      ac.close();
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = URL.createObjectURL(outWav);
      player.src = previewUrl;

      const savedSec = Math.max(0, decoded.duration - outBuf.duration);
      statEl.innerHTML = `
        <span class="badge ok">✓ Cut ${savedSec.toFixed(1)}s dead air</span>
        <span>${decoded.duration.toFixed(1)}s → ${outBuf.duration.toFixed(1)}s</span>
        <span style="color:var(--muted);">Blue = Kept · Red = Cut</span>
      `;
    }

    wireDropzone(body.querySelector("#auDrop"), async (fs) => {
      srcFile = fs[0];
      showToast("Analyzing voice track...");
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        const ac = new AC();
        decoded = await ac.decodeAudioData(await srcFile.arrayBuffer());
        ac.close();
        body.querySelector("#auWork").classList.remove("hidden");
        processSilence();
        showToast("Dead air cut! Tap Play to preview.");
      } catch {
        showToast("Could not read audio from this file");
      }
    });

    threshEl.addEventListener("input", processSilence);
    body.querySelector("#auSaveBtn").addEventListener("click", () => {
      if (!outWav) return;
      const base = (srcFile?.name || "voice").replace(/\.[^.]+$/, "");
      downloadBlob(outWav, `${base}-no-silence.wav`);
      showToast(`Saved clean WAV (${formatBytes(outWav.size)})!`);
    });
  }

  function renderMic() {
    body.innerHTML = `
      <div class="panel" style="text-align:center;">
        <div class="step-label" style="justify-content:center;"><span class="step-num">1</span> Real-time Loudness &amp; Musical Pitch (0ms offline)</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0;">
          <div style="padding:18px;border-radius:16px;background:var(--bg);">
            <div style="font-size:12px;font-weight:800;color:var(--muted);text-transform:uppercase;">Volume Level</div>
            <div id="mDb" style="font-size:32px;font-weight:900;font-variant-numeric:tabular-nums;">— dB</div>
            <div id="mLvlTag" class="badge ok" style="margin-top:6px;">Idle</div>
          </div>
          <div style="padding:18px;border-radius:16px;background:var(--bg);">
            <div style="font-size:12px;font-weight:800;color:var(--muted);text-transform:uppercase;">Musical Pitch</div>
            <div id="mNote" style="font-size:32px;font-weight:900;font-variant-numeric:tabular-nums;">—</div>
            <div id="mHz" style="font-size:13px;font-weight:700;color:var(--muted);margin-top:6px;">0 Hz</div>
          </div>
        </div>
        <div style="height:18px;border-radius:99px;background:var(--soft);overflow:hidden;margin-bottom:14px;">
          <div id="mBar" style="height:100%;width:0%;background:linear-gradient(90deg,#10B981,#F59E0B,#EF4444);transition:width 0.06s;"></div>
        </div>
        <div class="btn-row" style="justify-content:center;">
          <button type="button" class="btn btn-primary" id="mStartBtn">🎙️ Start Live Mic</button>
          <button type="button" class="btn hidden" id="mStopBtn">■ Stop</button>
        </div>
      </div>
    `;

    const startBtn = body.querySelector("#mStartBtn");
    const stopBtn = body.querySelector("#mStopBtn");
    const dbEl = body.querySelector("#mDb");
    const lvlEl = body.querySelector("#mLvlTag");
    const noteEl = body.querySelector("#mNote");
    const hzEl = body.querySelector("#mHz");
    const barEl = body.querySelector("#mBar");

    startBtn.addEventListener("click", async () => {
      try {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const AC = window.AudioContext || window.webkitAudioContext;
        micCtx = new AC();
        const src = micCtx.createMediaStreamSource(micStream);
        const analyser = micCtx.createAnalyser();
        analyser.fftSize = 2048;
        src.connect(analyser);
        const buf = new Float32Array(analyser.fftSize);
        startBtn.classList.add("hidden");
        stopBtn.classList.remove("hidden");

        const loop = () => {
          if (!micCtx) return;
          analyser.getFloatTimeDomainData(buf);
          let sum = 0;
          for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
          const rms = Math.sqrt(sum / buf.length);
          const db = rms > 0.0001 ? Math.max(-60, Math.round(20 * Math.log10(rms))) : -60;
          dbEl.textContent = `${db} dB`;
          const pct = Math.max(0, Math.min(100, ((db + 60) / 60) * 100));
          barEl.style.width = `${pct}%`;
          if (db > -6) { lvlEl.className = "badge bad"; lvlEl.textContent = "Too Loud (Clipping)"; }
          else if (db > -26) { lvlEl.className = "badge ok"; lvlEl.textContent = "Clear Voice Level"; }
          else { lvlEl.className = "badge warn"; lvlEl.textContent = "Quiet"; }

          const hz = detectPitchHz(buf, micCtx.sampleRate);
          if (hz) {
            const midi = Math.round(69 + 12 * Math.log2(hz / 440));
            const note = NOTES[((midi % 12) + 12) % 12];
            const oct = Math.floor(midi / 12) - 1;
            noteEl.textContent = `${note}${oct}`;
            hzEl.textContent = `${hz.toFixed(1)} Hz`;
          }
          micRaf = requestAnimationFrame(loop);
        };
        micRaf = requestAnimationFrame(loop);
      } catch {
        showToast("Mic permission denied or no microphone found");
      }
    });

    stopBtn.addEventListener("click", () => {
      stopMic();
      stopBtn.classList.add("hidden");
      startBtn.classList.remove("hidden");
      lvlEl.className = "badge ok";
      lvlEl.textContent = "Stopped";
    });
  }

  function renderTab() {
    root.querySelectorAll(".tab-btn").forEach((b) => {
      const on = b.dataset.tab === tab;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", String(on));
    });
    if (tab === "silence") renderSilence();
    else renderMic();
  }

  root.querySelectorAll(".tab-btn").forEach((b) =>
    b.addEventListener("click", () => {
      tab = b.dataset.tab;
      renderTab();
    })
  );
  renderTab();

  return () => {
    stopMic();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  };
}
