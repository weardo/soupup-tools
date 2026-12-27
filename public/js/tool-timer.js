import { showToast } from "./app.js";

function playChime() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    const ac = new AC();
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const t = ac.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.28, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t);
      osc.stop(t + 0.6);
    });
    setTimeout(() => ac.close().catch(() => {}), 1800);
  } catch {}
}

export function renderTimerTool(root) {
  let tab = "timer";
  let timerIv = null;
  let swIv = null;

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>⏱️ Timer &amp; Stopwatch</h1>
        <p class="tool-sub">1-tap countdown with background-safe chime + precision stopwatch with laps</p>
      </div>
    </div>

    <div class="tab-row" role="tablist" aria-label="Timer modes" style="margin-bottom:14px;">
      <button type="button" role="tab" aria-selected="true" class="tab-btn active" data-t="timer">⏱️ Countdown Timer</button>
      <button type="button" role="tab" aria-selected="false" class="tab-btn" data-t="stopwatch">🏁 Stopwatch &amp; Laps</button>
    </div>

    <div id="tmBody"></div>
  `;

  const body = root.querySelector("#tmBody");

  function clearAll() {
    clearInterval(timerIv); timerIv = null;
    clearInterval(swIv); swIv = null;
  }

  function renderTimer() {
    clearAll();
    let remMs = 5 * 60 * 1000;
    let endAt = null;

    body.innerHTML = `
      <div class="panel" style="text-align:center;">
        <div class="chip-row" style="justify-content:center;margin-bottom:14px;">
          <button type="button" class="chip" data-s="60">1 min</button>
          <button type="button" class="chip active" data-s="300">5 min</button>
          <button type="button" class="chip" data-s="600">10 min</button>
          <button type="button" class="chip" data-s="1500">25 min</button>
          <button type="button" class="chip" data-s="2700">45 min</button>
        </div>

        <div id="tmDisp" style="font-size:clamp(48px,14vw,76px);font-weight:900;font-variant-numeric:tabular-nums;letter-spacing:-0.02em;margin:10px 0;">05:00</div>

        <div class="field-grid" style="max-width:300px;margin:0 auto 16px;">
          <div class="field"><label for="tmMin">Minutes</label><input id="tmMin" type="number" min="0" max="999" value="5" /></div>
          <div class="field"><label for="tmSec">Seconds</label><input id="tmSec" type="number" min="0" max="59" value="0" /></div>
        </div>

        <div class="btn-row" style="justify-content:center;">
          <button type="button" class="btn btn-save" id="tmStart" style="max-width:220px;">▶ Start</button>
          <button type="button" class="btn" id="tmReset">↺ Reset</button>
          <button type="button" class="btn" id="tmTestSound">🔔 Test Chime</button>
        </div>
      </div>
    `;

    const disp = body.querySelector("#tmDisp");
    const minEl = body.querySelector("#tmMin");
    const secEl = body.querySelector("#tmSec");
    const startBtn = body.querySelector("#tmStart");

    const draw = (ms) => {
      const totalSec = Math.max(0, Math.ceil(ms / 1000));
      const h = Math.floor(totalSec / 3600);
      const m = Math.floor((totalSec % 3600) / 60);
      const s = totalSec % 60;
      disp.textContent = h > 0
        ? `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
        : `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    };

    const syncInputs = () => {
      if (timerIv) return;
      remMs = ((Math.max(0, Number(minEl.value) || 0) * 60) + Math.max(0, Math.min(59, Number(secEl.value) || 0))) * 1000;
      draw(remMs);
    };

    [minEl, secEl].forEach((el) => el.addEventListener("input", syncInputs));
    body.querySelectorAll("[data-s]").forEach((b) =>
      b.addEventListener("click", () => {
        clearInterval(timerIv); timerIv = null; endAt = null;
        startBtn.textContent = "▶ Start";
        body.querySelectorAll("[data-s]").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        const sec = Number(b.dataset.s);
        minEl.value = Math.floor(sec / 60);
        secEl.value = sec % 60;
        remMs = sec * 1000;
        draw(remMs);
      })
    );

    startBtn.addEventListener("click", () => {
      if (timerIv) {
        remMs = Math.max(0, endAt - Date.now());
        clearInterval(timerIv); timerIv = null;
        startBtn.textContent = "▶ Resume";
        return;
      }
      if (remMs <= 0) syncInputs();
      if (remMs <= 0) return showToast("Set at least 1 second");
      endAt = Date.now() + remMs;
      startBtn.textContent = "⏸ Pause";
      timerIv = setInterval(() => {
        const left = endAt - Date.now();
        if (left <= 0) {
          clearInterval(timerIv); timerIv = null; remMs = 0;
          draw(0);
          startBtn.textContent = "▶ Start";
          playChime();
          showToast("⏰ Time is up!");
        } else {
          draw(left);
        }
      }, 150);
    });

    body.querySelector("#tmReset").addEventListener("click", () => {
      clearInterval(timerIv); timerIv = null; endAt = null;
      startBtn.textContent = "▶ Start";
      syncInputs();
    });
    body.querySelector("#tmTestSound").addEventListener("click", playChime);
  }

  function renderStopwatch() {
    clearAll();
    let elapsed = 0;
    let startedAt = null;
    let laps = [];

    body.innerHTML = `
      <div class="panel" style="text-align:center;">
        <div id="swDisp" style="font-size:clamp(46px,13vw,72px);font-weight:900;font-variant-numeric:tabular-nums;margin:12px 0;">00:00.00</div>
        <div class="btn-row" style="justify-content:center;margin-bottom:14px;">
          <button type="button" class="btn btn-save" id="swStart" style="max-width:200px;">▶ Start</button>
          <button type="button" class="btn btn-primary" id="swLap" disabled>🏁 Lap</button>
          <button type="button" class="btn" id="swReset">↺ Reset</button>
        </div>
        <div id="swLaps" class="file-list" style="text-align:left;"></div>
      </div>
    `;

    const disp = body.querySelector("#swDisp");
    const startBtn = body.querySelector("#swStart");
    const lapBtn = body.querySelector("#swLap");
    const lapsEl = body.querySelector("#swLaps");

    const fmt = (ms) => {
      const m = Math.floor(ms / 60000);
      const s = Math.floor((ms % 60000) / 1000);
      const cs = Math.floor((ms % 1000) / 10);
      return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
    };

    startBtn.addEventListener("click", () => {
      if (swIv) {
        elapsed += Date.now() - startedAt;
        clearInterval(swIv); swIv = null;
        startBtn.textContent = "▶ Resume";
        lapBtn.disabled = true;
      } else {
        startedAt = Date.now();
        startBtn.textContent = "⏸ Pause";
        lapBtn.disabled = false;
        swIv = setInterval(() => {
          disp.textContent = fmt(elapsed + (Date.now() - startedAt));
        }, 40);
      }
    });

    lapBtn.addEventListener("click", () => {
      const cur = elapsed + (swIv ? Date.now() - startedAt : 0);
      const prev = laps.length ? laps[0].total : 0;
      laps.unshift({ n: laps.length + 1, total: cur, split: cur - prev });
      lapsEl.innerHTML = laps.map((l) => `<div class="file-row"><span>Lap ${l.n}</span><span>+${fmt(l.split)} · <strong>${fmt(l.total)}</strong></span></div>`).join("");
    });

    body.querySelector("#swReset").addEventListener("click", () => {
      clearInterval(swIv); swIv = null;
      elapsed = 0; startedAt = null; laps = [];
      disp.textContent = "00:00.00";
      startBtn.textContent = "▶ Start";
      lapBtn.disabled = true;
      lapsEl.innerHTML = "";
    });
  }

  function renderTab() {
    root.querySelectorAll(".tab-btn").forEach((b) => {
      const on = b.dataset.t === tab;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", String(on));
    });
    if (tab === "timer") renderTimer();
    else renderStopwatch();
  }

  root.querySelectorAll(".tab-btn").forEach((b) =>
    b.addEventListener("click", () => { tab = b.dataset.t; renderTab(); })
  );
  renderTab();
  return clearAll;
}
