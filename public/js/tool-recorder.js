import { downloadBlob, formatBytes, showToast } from "./app.js";

export function renderRecorderTool(root) {
  let recorder = null;
  let stream = null;
  let chunks = [];
  let recordedBlob = null;
  let previewUrl = null;
  let rafId = null;

  function stopAll() {
    cancelAnimationFrame(rafId);
    if (recorder && recorder.state !== "inactive") recorder.stop();
    if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
  }

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>🎥 Clean Screen Recorder</h1>
        <p class="tool-sub">Record screen with studio padding &amp; zero watermarks — 100% local</p>
      </div>
    </div>

    <div class="panel">
      <div class="step-label"><span class="step-num">1</span> Pick backdrop style &amp; start recording</div>
      <div class="chip-row" id="rcBgs" role="group" aria-label="Backdrop style" style="margin-bottom:12px;">
        <button type="button" class="chip active" aria-pressed="true" data-bg="none">Full Screen (Raw)</button>
        <button type="button" class="chip" aria-pressed="false" data-bg="ocean">Studio Ocean Padding</button>
        <button type="button" class="chip" aria-pressed="false" data-bg="sunset">Studio Sunset Padding</button>
      </div>
      <label style="display:inline-flex;align-items:center;gap:8px;font-size:14px;font-weight:700;cursor:pointer;min-height:44px;margin-bottom:10px;">
        <input id="rcMic" type="checkbox" style="width:20px;height:20px;" />
        Include microphone voice
      </label>
      <div class="btn-row">
        <button type="button" class="btn btn-primary" id="rcStart">🔴 Start Recording</button>
        <button type="button" class="btn btn-danger hidden" id="rcStop">■ Stop Recording</button>
      </div>
    </div>

    <div class="panel hidden" id="rcOut">
      <div class="step-label"><span class="step-num">2</span> Preview &amp; Save</div>
      <div class="canvas-stage" style="margin-bottom:12px;">
        <video id="rcPreview" controls playsinline></video>
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-save" id="rcSave">↓ Save Recording</button>
      </div>
    </div>
  `;

  let bgMode = "none";
  const startBtn = root.querySelector("#rcStart");
  const stopBtn = root.querySelector("#rcStop");
  const outPanel = root.querySelector("#rcOut");
  const prevVid = root.querySelector("#rcPreview");
  const saveBtn = root.querySelector("#rcSave");

  root.querySelectorAll("#rcBgs .chip").forEach((b) =>
    b.addEventListener("click", () => {
      root.querySelectorAll("#rcBgs .chip").forEach((x) => {
        x.classList.remove("active");
        x.setAttribute("aria-pressed", "false");
      });
      b.classList.add("active");
      b.setAttribute("aria-pressed", "true");
      bgMode = b.dataset.bg;
    })
  );

  startBtn.addEventListener("click", async () => {
    if (!navigator.mediaDevices?.getDisplayMedia) {
      return showToast("Screen recording requires a desktop browser (Chrome/Edge/Safari/Firefox)");
    }
    try {
      const disp = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: true });
      const tracks = [...disp.getAudioTracks()];
      if (root.querySelector("#rcMic").checked) {
        try {
          const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
          tracks.push(...mic.getAudioTracks());
        } catch {}
      }

      let recordStream = disp;
      if (bgMode !== "none") {
        const srcVid = document.createElement("video");
        srcVid.srcObject = disp;
        srcVid.muted = true;
        await srcVid.play();
        const c = document.createElement("canvas");
        c.width = 1920;
        c.height = 1080;
        const ctx = c.getContext("2d");
        const draw = () => {
          const g = ctx.createLinearGradient(0, 0, c.width, c.height);
          if (bgMode === "ocean") { g.addColorStop(0, "#0F172A"); g.addColorStop(1, "#1D4ED8"); }
          else { g.addColorStop(0, "#4C1D95"); g.addColorStop(1, "#EA580C"); }
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, c.width, c.height);
          const pad = 76;
          const mw = c.width - pad * 2;
          const mh = c.height - pad * 2;
          const vw = srcVid.videoWidth || 1280;
          const vh = srcVid.videoHeight || 720;
          const sc = Math.min(mw / vw, mh / vh);
          const dw = vw * sc;
          const dh = vh * sc;
          const dx = (c.width - dw) / 2;
          const dy = (c.height - dh) / 2;
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(dx, dy, dw, dh, 22);
          ctx.clip();
          ctx.drawImage(srcVid, dx, dy, dw, dh);
          ctx.restore();
          rafId = requestAnimationFrame(draw);
        };
        draw();
        const canvasStream = c.captureStream(30);
        recordStream = new MediaStream([...canvasStream.getVideoTracks(), ...tracks]);
      } else if (tracks.length) {
        recordStream = new MediaStream([...disp.getVideoTracks(), ...tracks]);
      }

      stream = disp;
      chunks = [];
      const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9") ? "video/webm;codecs=vp9" : "video/webm";
      recorder = new MediaRecorder(recordStream, { mimeType: mime, videoBitsPerSecond: 3_500_000 });
      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
      recorder.onstop = () => {
        cancelAnimationFrame(rafId);
        recordedBlob = new Blob(chunks, { type: "video/webm" });
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl = URL.createObjectURL(recordedBlob);
        prevVid.src = previewUrl;
        outPanel.classList.remove("hidden");
        saveBtn.textContent = `↓ Save Recording (${formatBytes(recordedBlob.size)})`;
        startBtn.classList.remove("hidden");
        stopBtn.classList.add("hidden");
        showToast("Recording ready to save!");
      };
      disp.getVideoTracks()[0].addEventListener("ended", stopAll);
      recorder.start(250);
      startBtn.classList.add("hidden");
      stopBtn.classList.remove("hidden");
    } catch {
      showToast("Screen recording canceled");
    }
  });

  stopBtn.addEventListener("click", stopAll);
  saveBtn.addEventListener("click", () => {
    if (!recordedBlob) return;
    downloadBlob(recordedBlob, `screen-recording-${Date.now()}.webm`);
  });

  return () => {
    stopAll();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  };
}
