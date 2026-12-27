import { audioBufferToWavBlob, downloadBlob, formatBytes, showToast, wireDropzone } from "./app.js";

export function renderAudioCleanTool(root) {
  let srcFile = null;
  let origBuffer = null;
  let origUrl = null;
  let cleanBlob = null;
  let cleanUrl = null;

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>🧹 Audio Noise Cleaner &amp; Voice Enhancer</h1>
        <p class="tool-sub">Remove AC/fan hum, hiss &amp; boost podcast/Reels voice clarity — A/B preview before saving WAV</p>
      </div>
    </div>

    <div class="panel">
      <div class="step-label"><span class="step-num">1</span> Pick a voice recording, podcast clip, or video</div>
      <div class="dropzone" id="acDrop">
        <input type="file" accept="audio/*,video/*" aria-label="Choose audio or video to clean background noise" />
        <div class="drop-ico" aria-hidden="true">🎧</div>
        <div class="drop-title">Tap to pick voice note, audio or video</div>
        <div class="drop-sub">MP3, WAV, M4A, MP4 · 100% offline Web Audio DSP · Zero cloud upload</div>
      </div>
    </div>

    <div class="panel hidden" id="acWork">
      <div class="step-label"><span class="step-num">2</span> Tune studio voice cleanup</div>
      <div class="chip-row" id="acPresets" role="group" aria-label="Voice presets" style="margin-bottom:12px;">
        <button type="button" class="chip active" aria-pressed="true" data-p="reels">🎙️ Reels / Podcast Voice</button>
        <button type="button" class="chip" aria-pressed="false" data-p="fan">💨 Heavy Fan / AC Cut</button>
        <button type="button" class="chip" aria-pressed="false" data-p="gentle">✨ Gentle Polish</button>
      </div>

      <div class="field-grid" style="margin-bottom:12px;">
        <div class="field">
          <label for="acHum">Low Rumble / Fan Cut (<span id="acHumLbl">95 Hz</span>)</label>
          <input id="acHum" type="range" min="40" max="200" step="5" value="95" />
        </div>
        <div class="field">
          <label for="acGate">Background Noise Gate (<span id="acGateLbl">-38 dB</span>)</label>
          <input id="acGate" type="range" min="-55" max="-20" step="1" value="-38" />
        </div>
        <div class="field">
          <label for="acClarity">Vocal Presence Boost (<span id="acClarityLbl">+4 dB</span>)</label>
          <input id="acClarity" type="range" min="0" max="9" step="1" value="4" />
        </div>
        <div class="field">
          <label for="acHiss">High Hiss Reduction (<span id="acHissLbl">11 kHz</span>)</label>
          <input id="acHiss" type="range" min="6000" max="16000" step="500" value="11000" />
        </div>
      </div>

      <div class="stat-bar" id="acStat" style="margin-bottom:12px;"></div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-bottom:14px;">
        <div style="padding:10px 12px;border-radius:12px;background:var(--bg);">
          <div style="font-size:12px;font-weight:800;color:var(--muted);margin-bottom:6px;">BEFORE (ORIGINAL)</div>
          <audio id="acBefore" controls style="width:100%;"></audio>
        </div>
        <div style="padding:10px 12px;border-radius:12px;background:var(--green-bg);">
          <div style="font-size:12px;font-weight:800;color:var(--green-ink);margin-bottom:6px;">AFTER (CLEANED &amp; ENHANCED)</div>
          <audio id="acAfter" controls style="width:100%;"></audio>
        </div>
      </div>

      <div class="btn-row">
        <button type="button" class="btn btn-save" id="acSaveBtn">↓ Save Cleaned Audio (WAV)</button>
      </div>
    </div>
  `;

  const work = root.querySelector("#acWork");
  const humEl = root.querySelector("#acHum");
  const gateEl = root.querySelector("#acGate");
  const clarEl = root.querySelector("#acClarity");
  const hissEl = root.querySelector("#acHiss");
  const statEl = root.querySelector("#acStat");
  const beforeEl = root.querySelector("#acBefore");
  const afterEl = root.querySelector("#acAfter");

  let timer = null;
  async function processAudio() {
    if (!origBuffer) return;
    const humHz = Number(humEl.value);
    const gateDb = Number(gateEl.value);
    const clarityDb = Number(clarEl.value);
    const hissHz = Number(hissEl.value);
    root.querySelector("#acHumLbl").textContent = `${humHz} Hz`;
    root.querySelector("#acGateLbl").textContent = `${gateDb} dB`;
    root.querySelector("#acClarityLbl").textContent = `+${clarityDb} dB`;
    root.querySelector("#acHissLbl").textContent = `${(hissHz / 1000).toFixed(1)} kHz`;

    statEl.textContent = "Processing audio locally...";
    const sr = origBuffer.sampleRate;
    const ch = origBuffer.numberOfChannels;
    const offline = new OfflineAudioContext(ch, origBuffer.length, sr);
    const src = offline.createBufferSource();
    src.buffer = origBuffer;

    // 1. High-pass filter kills fan/AC/traffic rumble
    const hp = offline.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = humHz;
    hp.Q.value = 0.85;

    // 2. Gentle low-mid mud cut (260 Hz)
    const mud = offline.createBiquadFilter();
    mud.type = "peaking";
    mud.frequency.value = 260;
    mud.Q.value = 1.2;
    mud.gain.value = -2.0;

    // 3. Vocal clarity presence boost (3.2 kHz)
    const pres = offline.createBiquadFilter();
    pres.type = "peaking";
    pres.frequency.value = 3200;
    pres.Q.value = 1.0;
    pres.gain.value = clarityDb;

    // 4. Low-pass filter trims harsh high-frequency hiss
    const lp = offline.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = hissHz;
    lp.Q.value = 0.7;

    // 5. Broadcast voice dynamics compressor
    const comp = offline.createDynamicsCompressor();
    comp.threshold.value = -20;
    comp.knee.value = 16;
    comp.ratio.value = 3.5;
    comp.attack.value = 0.005;
    comp.release.value = 0.14;

    src.connect(hp);
    hp.connect(mud);
    mud.connect(pres);
    pres.connect(lp);
    lp.connect(comp);
    comp.connect(offline.destination);
    src.start(0);

    const rendered = await offline.startRendering();

    // 6. Soft smooth noise gate + peak loudness normalization (-1 dBFS)
    const thresh = Math.pow(10, gateDb / 20);
    const win = Math.floor(sr * 0.025);
    const mono = rendered.getChannelData(0);
    const numF = Math.ceil(mono.length / win);
    const env = new Float32Array(numF);
    for (let f = 0; f < numF; f++) {
      let rms = 0;
      const s = f * win;
      const e = Math.min(mono.length, s + win);
      for (let i = s; i < e; i++) rms += mono[i] * mono[i];
      rms = Math.sqrt(rms / Math.max(1, e - s));
      env[f] = rms >= thresh ? 1.0 : Math.max(0.08, Math.pow(rms / thresh, 2));
    }
    // Smooth envelope attack/release
    for (let f = 1; f < numF; f++) env[f] = env[f] > env[f - 1] ? env[f] * 0.7 + env[f - 1] * 0.3 : env[f] * 0.35 + env[f - 1] * 0.65;

    let peak = 0;
    for (let c = 0; c < ch; c++) {
      const d = rendered.getChannelData(c);
      for (let i = 0; i < d.length; i++) {
        const g = env[Math.min(numF - 1, Math.floor(i / win))];
        d[i] *= g;
        const a = Math.abs(d[i]);
        if (a > peak) peak = a;
      }
    }
    if (peak > 0.01) {
      const normGain = 0.89 / peak;
      for (let c = 0; c < ch; c++) {
        const d = rendered.getChannelData(c);
        for (let i = 0; i < d.length; i++) d[i] = Math.max(-1, Math.min(1, d[i] * normGain));
      }
    }

    cleanBlob = audioBufferToWavBlob(rendered);
    if (cleanUrl) URL.revokeObjectURL(cleanUrl);
    cleanUrl = URL.createObjectURL(cleanBlob);
    afterEl.src = cleanUrl;
    statEl.innerHTML = `<span class="badge ok">✓ Studio cleaned (${rendered.duration.toFixed(1)}s)</span><span>Compare Before vs After below · ${formatBytes(cleanBlob.size)} WAV</span>`;
  }

  const sched = () => { clearTimeout(timer); timer = setTimeout(processAudio, 120); };
  [humEl, gateEl, clarEl, hissEl].forEach((el) => el.addEventListener("input", sched));

  const PRESETS = {
    reels: { hum: 95, gate: -38, clar: 4, hiss: 11000 },
    fan: { hum: 145, gate: -32, clar: 5, hiss: 9500 },
    gentle: { hum: 70, gate: -46, clar: 2, hiss: 14000 },
  };
  root.querySelectorAll("#acPresets .chip").forEach((b) =>
    b.addEventListener("click", () => {
      root.querySelectorAll("#acPresets .chip").forEach((x) => { x.classList.remove("active"); x.setAttribute("aria-pressed", "false"); });
      b.classList.add("active"); b.setAttribute("aria-pressed", "true");
      const p = PRESETS[b.dataset.p];
      humEl.value = p.hum; gateEl.value = p.gate; clarEl.value = p.clar; hissEl.value = p.hiss;
      processAudio();
    })
  );

  wireDropzone(root.querySelector("#acDrop"), async (fs) => {
    srcFile = fs[0];
    if (origUrl) URL.revokeObjectURL(origUrl);
    origUrl = URL.createObjectURL(srcFile);
    beforeEl.src = origUrl;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ac = new AC();
      origBuffer = await ac.decodeAudioData(await srcFile.arrayBuffer());
      ac.close();
      work.classList.remove("hidden");
      await processAudio();
      showToast("Voice cleaned! Compare Before & After players.");
    } catch {
      showToast("Could not decode audio from this file");
    }
  });

  root.querySelector("#acSaveBtn").addEventListener("click", () => {
    if (!cleanBlob) return;
    const base = (srcFile?.name || "voice").replace(/\.[^.]+$/, "");
    downloadBlob(cleanBlob, `${base}-cleaned.wav`);
    showToast("Saved cleaned WAV!");
  });

  return () => {
    if (origUrl) URL.revokeObjectURL(origUrl);
    if (cleanUrl) URL.revokeObjectURL(cleanUrl);
  };
}
