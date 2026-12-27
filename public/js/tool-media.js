import { audioBufferToWavBlob, downloadBlob, formatBytes, showToast, wireDropzone } from "./app.js";

export function renderMediaTool(root) {
  let mediaFile = null;
  let mediaUrl = null;
  let frameBlob = null;
  let frameUrl = null;
  let audioBlob = null;
  let audioUrl = null;

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>🎬 Video &amp; Audio Helper</h1>
        <p class="tool-sub">Grab crisp HD frames, extract audio, trim &amp; boost — preview before saving</p>
      </div>
    </div>

    <div class="panel">
      <div class="step-label"><span class="step-num">1</span> Pick a video or audio file</div>
      <div class="dropzone" id="mdDrop">
        <input type="file" accept="video/*,audio/*" aria-label="Choose a video or audio file" />
        <div class="drop-ico" aria-hidden="true">🎞️</div>
        <div class="drop-title">Tap to choose video or audio</div>
        <div class="drop-sub">MP4, MOV, WebM, MP3, WAV, M4A · Processed locally</div>
      </div>
    </div>

    <div class="panel hidden" id="mdWork">
      <div class="stat-bar" id="mdStat" style="margin-bottom:12px;"></div>

      <div id="mdVideoWrap" class="hidden" style="margin-bottom:14px;">
        <div class="step-label"><span class="step-num">2</span> Scrub to any moment &amp; capture HD PNG frame</div>
        <div class="canvas-stage" style="margin-bottom:10px;">
          <video id="mdVideo" controls playsinline preload="metadata"></video>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn-primary" id="mdGrabBtn">📸 Capture &amp; Preview Frame</button>
        </div>
        <div id="mdFrameOut" class="hidden" style="margin-top:12px;padding:12px;border-radius:14px;background:var(--bg);">
          <div class="stat-bar" id="mdFrameStat" style="margin-bottom:8px;background:#fff;"></div>
          <img id="mdFrameImg" alt="Captured video frame preview" style="max-width:100%;max-height:260px;border-radius:10px;display:block;margin:0 auto 10px;" />
          <button type="button" class="btn btn-save" id="mdFrameSave" style="width:100%;">↓ Save HD PNG Frame</button>
        </div>
      </div>

      <div style="border-top:1px solid var(--soft);padding-top:14px;">
        <div class="step-label"><span class="step-num">3</span> Extract, Trim &amp; Normalize Audio (WAV)</div>
        <div class="field-grid" style="margin-bottom:12px;">
          <div class="field">
            <label for="mdStart">Start (sec)</label>
            <input id="mdStart" type="number" min="0" step="0.1" value="0" />
          </div>
          <div class="field">
            <label for="mdEnd">End (sec, 0 = full)</label>
            <input id="mdEnd" type="number" min="0" step="0.1" value="0" />
          </div>
        </div>
        <label style="display:inline-flex;align-items:center;gap:8px;font-size:14px;font-weight:700;cursor:pointer;min-height:44px;margin-bottom:10px;">
          <input id="mdNorm" type="checkbox" checked style="width:20px;height:20px;" />
          Auto-normalize loud &amp; clear volume (Reels / YouTube level)
        </label>
        <div class="btn-row">
          <button type="button" class="btn btn-primary" id="mdExtractBtn">🎧 Extract &amp; Preview Audio</button>
        </div>
        <div id="mdAudioOut" class="hidden" style="margin-top:12px;padding:12px;border-radius:14px;background:var(--bg);">
          <div class="stat-bar" id="mdAudioStat" style="margin-bottom:8px;background:#fff;"></div>
          <audio id="mdAudioPlayer" controls style="width:100%;margin-bottom:10px;"></audio>
          <button type="button" class="btn btn-save" id="mdAudioSave" style="width:100%;">↓ Save Clean WAV</button>
        </div>
      </div>
    </div>
  `;

  const drop = root.querySelector("#mdDrop");
  const work = root.querySelector("#mdWork");
  const stat = root.querySelector("#mdStat");
  const vidWrap = root.querySelector("#mdVideoWrap");
  const video = root.querySelector("#mdVideo");
  const startEl = root.querySelector("#mdStart");
  const endEl = root.querySelector("#mdEnd");
  const normEl = root.querySelector("#mdNorm");

  wireDropzone(drop, (fs) => {
    mediaFile = fs[0];
    if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    mediaUrl = URL.createObjectURL(mediaFile);
    root.querySelector("#mdFrameOut").classList.add("hidden");
    root.querySelector("#mdAudioOut").classList.add("hidden");
    const isVid = mediaFile.type.startsWith("video/") || /\.(mp4|mov|webm|mkv)$/i.test(mediaFile.name);

    stat.innerHTML = `<span class="badge ok">✓ ${isVid ? "Video" : "Audio"}</span><span>${mediaFile.name} (${formatBytes(mediaFile.size)})</span>`;
    vidWrap.classList.toggle("hidden", !isVid);
    if (isVid) {
      video.src = mediaUrl;
      video.onloadedmetadata = () => {
        endEl.value = video.duration ? video.duration.toFixed(1) : "0";
      };
    } else {
      video.removeAttribute("src");
      endEl.value = "0";
    }
    startEl.value = "0";
    work.classList.remove("hidden");
  });

  root.querySelector("#mdGrabBtn").addEventListener("click", async () => {
    if (!video.videoWidth) return showToast("Play or pause video first");
    const c = document.createElement("canvas");
    c.width = video.videoWidth;
    c.height = video.videoHeight;
    c.getContext("2d").drawImage(video, 0, 0, c.width, c.height);
    frameBlob = await new Promise((r) => c.toBlob(r, "image/png"));
    if (frameUrl) URL.revokeObjectURL(frameUrl);
    frameUrl = URL.createObjectURL(frameBlob);
    root.querySelector("#mdFrameImg").src = frameUrl;
    root.querySelector("#mdFrameStat").innerHTML = `<span class="badge ok">✓ ${c.width}×${c.height} px</span><span>${formatBytes(frameBlob.size)} PNG at ${video.currentTime.toFixed(1)}s</span>`;
    root.querySelector("#mdFrameOut").classList.remove("hidden");
    showToast("Frame captured! Check preview below.");
  });

  root.querySelector("#mdFrameSave").addEventListener("click", () => {
    if (!frameBlob) return;
    const base = (mediaFile?.name || "video").replace(/\.[^.]+$/, "");
    downloadBlob(frameBlob, `${base}-frame-${video.currentTime.toFixed(1)}s.png`);
    showToast("Saved HD PNG frame!");
  });

  root.querySelector("#mdExtractBtn").addEventListener("click", async () => {
    if (!mediaFile) return;
    const btn = root.querySelector("#mdExtractBtn");
    btn.disabled = true;
    btn.textContent = "Processing audio...";
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ac = new AC();
      const decoded = await ac.decodeAudioData(await mediaFile.arrayBuffer());
      const sr = decoded.sampleRate;
      const sSec = Math.max(0, Number(startEl.value) || 0);
      const eSecRaw = Number(endEl.value) || 0;
      const eSec = eSecRaw > sSec ? Math.min(decoded.duration, eSecRaw) : decoded.duration;
      const sIdx = Math.floor(sSec * sr);
      const len = Math.max(1, Math.floor((eSec - sSec) * sr));

      const outBuf = ac.createBuffer(decoded.numberOfChannels, len, sr);
      let peak = 0;
      for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
        const src = decoded.getChannelData(ch).subarray(sIdx, sIdx + len);
        const dst = outBuf.getChannelData(ch);
        dst.set(src);
        for (let i = 0; i < dst.length; i++) {
          const a = Math.abs(dst[i]);
          if (a > peak) peak = a;
        }
      }

      if (normEl.checked && peak > 0.001) {
        const gain = 0.89 / peak;
        for (let ch = 0; ch < outBuf.numberOfChannels; ch++) {
          const d = outBuf.getChannelData(ch);
          for (let i = 0; i < d.length; i++) d[i] = Math.max(-0.98, Math.min(0.98, d[i] * gain));
        }
      }

      audioBlob = audioBufferToWavBlob(outBuf);
      ac.close();
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      audioUrl = URL.createObjectURL(audioBlob);
      root.querySelector("#mdAudioPlayer").src = audioUrl;
      root.querySelector("#mdAudioStat").innerHTML = `<span class="badge ok">✓ Ready (${outBuf.duration.toFixed(1)}s)</span><span>${formatBytes(audioBlob.size)} WAV</span>`;
      root.querySelector("#mdAudioOut").classList.remove("hidden");
      showToast("Audio ready! Listen to preview before saving.");
    } catch {
      showToast("Could not decode audio track from this file");
    } finally {
      btn.disabled = false;
      btn.textContent = "🎧 Extract & Preview Audio";
    }
  });

  root.querySelector("#mdAudioSave").addEventListener("click", () => {
    if (!audioBlob) return;
    const base = (mediaFile?.name || "audio").replace(/\.[^.]+$/, "");
    downloadBlob(audioBlob, `${base}-clean.wav`);
    showToast("Saved clean WAV!");
  });

  return () => {
    if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    if (frameUrl) URL.revokeObjectURL(frameUrl);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
  };
}
