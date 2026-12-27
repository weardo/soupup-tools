import { showToast } from "./app.js";

const WORDS = [
  "apple","river","tiger","mango","cloud","stone","flame","ocean","cedar","spark","frost","piano",
  "orbit","lotus","amber","eagle","maple","prism","solar","delta","crown","ridge","pearl","coral",
  "swift","breeze","harbor","quartz","summit","beacon","velvet","canyon","forest","silver","rocket",
  "anchor","meadow","nebula","cactus","falcon","copper","ginger","timber","voyage","zenith","marble",
  "indigo","banyan","monsoon","lantern","compass","granite","horizon","glacier","mustard","saffron",
  "jasmine","pebble","citrus","thunder","eclipse","phoenix","emerald","blossom","willow","cobalt",
];

function randInt(max) {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return arr[0] % max;
}

export function renderPasswordTool(root) {
  let mode = "random"; // 'random' | 'passphrase'

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>🔑 Password &amp; Passphrase Generator</h1>
        <p class="tool-sub">Cryptographically secure (Web Crypto CSPRNG) — generated locally, never sent anywhere</p>
      </div>
    </div>

    <div class="panel">
      <div class="tab-row" role="tablist" aria-label="Password mode" style="margin-bottom:14px;">
        <button type="button" role="tab" aria-selected="true" class="tab-btn active" data-m="random">🔐 Random Password</button>
        <button type="button" role="tab" aria-selected="false" class="tab-btn" data-m="passphrase">💬 Memorable Passphrase</button>
      </div>

      <div style="padding:16px;border-radius:14px;background:#0F172A;color:#F8FAFC;font-family:ui-monospace,monospace;font-size:clamp(16px,4.5vw,22px);font-weight:700;word-break:break-all;text-align:center;margin-bottom:10px;" id="pwOut"></div>
      <div class="stat-bar" id="pwStrength" style="margin-bottom:14px;"></div>

      <div class="btn-row" style="margin-bottom:16px;">
        <button type="button" class="btn btn-save" id="pwCopy">📋 Copy Password</button>
        <button type="button" class="btn btn-primary" id="pwGen">↻ Generate New</button>
      </div>

      <div id="pwRandomOpts">
        <div class="field" style="margin-bottom:10px;">
          <label for="pwLen">Length (<span id="pwLenLbl">18</span> characters)</label>
          <input id="pwLen" type="range" min="8" max="48" value="18" />
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:12px;">
          <label style="display:inline-flex;align-items:center;gap:6px;font-weight:700;min-height:40px;"><input id="pwUp" type="checkbox" checked style="width:18px;height:18px;" /> A–Z</label>
          <label style="display:inline-flex;align-items:center;gap:6px;font-weight:700;min-height:40px;"><input id="pwLo" type="checkbox" checked style="width:18px;height:18px;" /> a–z</label>
          <label style="display:inline-flex;align-items:center;gap:6px;font-weight:700;min-height:40px;"><input id="pwNum" type="checkbox" checked style="width:18px;height:18px;" /> 0–9</label>
          <label style="display:inline-flex;align-items:center;gap:6px;font-weight:700;min-height:40px;"><input id="pwSym" type="checkbox" checked style="width:18px;height:18px;" /> !@#$</label>
          <label style="display:inline-flex;align-items:center;gap:6px;font-weight:700;min-height:40px;"><input id="pwAmb" type="checkbox" checked style="width:18px;height:18px;" /> Avoid O/0/l/1</label>
        </div>
      </div>

      <div id="pwPhraseOpts" class="hidden">
        <div class="field-grid">
          <div class="field"><label for="pwWords">Words (<span id="pwWordsLbl">5</span>)</label><input id="pwWords" type="range" min="3" max="8" value="5" /></div>
          <div class="field"><label for="pwSep">Separator</label><select id="pwSep"><option value="-" selected>Hyphen (-)</option><option value=".">Dot (.)</option><option value="_">Underscore (_)</option><option value=" ">Space</option></select></div>
        </div>
      </div>
    </div>
  `;

  const outEl = root.querySelector("#pwOut");
  const strEl = root.querySelector("#pwStrength");
  const lenEl = root.querySelector("#pwLen");
  const wordsEl = root.querySelector("#pwWords");

  function generate() {
    let pw = "";
    let bits = 0;
    if (mode === "random") {
      const len = Number(lenEl.value) || 18;
      root.querySelector("#pwLenLbl").textContent = len;
      const noAmb = root.querySelector("#pwAmb").checked;
      let pool = "";
      if (root.querySelector("#pwUp").checked) pool += noAmb ? "ABCDEFGHJKLMNPQRSTUVWXYZ" : "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      if (root.querySelector("#pwLo").checked) pool += noAmb ? "abcdefghijkmnopqrstuvwxyz" : "abcdefghijklmnopqrstuvwxyz";
      if (root.querySelector("#pwNum").checked) pool += noAmb ? "23456789" : "0123456789";
      if (root.querySelector("#pwSym").checked) pool += "!@#$%^&*-_=+?";
      if (!pool) pool = "abcdefghijkmnopqrstuvwxyz23456789";
      for (let i = 0; i < len; i++) pw += pool[randInt(pool.length)];
      bits = Math.round(len * Math.log2(pool.length));
    } else {
      const cnt = Number(wordsEl.value) || 5;
      root.querySelector("#pwWordsLbl").textContent = cnt;
      const sep = root.querySelector("#pwSep").value;
      const chosen = Array.from({ length: cnt }, () => {
        const w = WORDS[randInt(WORDS.length)];
        return w[0].toUpperCase() + w.slice(1);
      });
      pw = chosen.join(sep) + sep + String(10 + randInt(90));
      bits = Math.round(cnt * Math.log2(WORDS.length) + 6.5);
    }
    outEl.textContent = pw;
    const cls = bits >= 80 ? "ok" : bits >= 55 ? "warn" : "bad";
    const lbl = bits >= 90 ? "Very Strong" : bits >= 70 ? "Strong" : bits >= 50 ? "Fair" : "Weak";
    strEl.innerHTML = `<span class="badge ${cls}">✓ ${lbl}</span><span>${bits} bits of entropy · Local Web Crypto</span>`;
  }

  root.querySelectorAll(".tab-btn").forEach((b) =>
    b.addEventListener("click", () => {
      mode = b.dataset.m;
      root.querySelectorAll(".tab-btn").forEach((x) => {
        const on = x.dataset.m === mode;
        x.classList.toggle("active", on);
        x.setAttribute("aria-selected", String(on));
      });
      root.querySelector("#pwRandomOpts").classList.toggle("hidden", mode !== "random");
      root.querySelector("#pwPhraseOpts").classList.toggle("hidden", mode !== "passphrase");
      generate();
    })
  );

  root.querySelectorAll("input,select").forEach((el) => el.addEventListener("input", generate));
  root.querySelector("#pwGen").addEventListener("click", generate);
  root.querySelector("#pwCopy").addEventListener("click", () => {
    navigator.clipboard.writeText(outEl.textContent);
    showToast("Copied password!");
  });

  generate();
}
