import { downloadBlob, showToast } from "./app.js";

const STORE_KEY = "soupup_offline_notes_v1";

export function renderNotepadTool(root) {
  let notes = [];
  try { notes = JSON.parse(localStorage.getItem(STORE_KEY) || "[]"); } catch {}
  if (!Array.isArray(notes) || !notes.length) {
    notes = [{ id: "n1", title: "Quick Note", text: "", updated: Date.now() }];
  }
  let activeId = notes[0].id;

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>📝 Private Offline Notepad</h1>
        <p class="tool-sub">Auto-saves every keystroke in your browser — zero account, works in Airplane Mode</p>
      </div>
    </div>

    <div class="panel">
      <div class="chip-row" id="npTabs" style="margin-bottom:12px;"></div>
      <div class="field" style="margin-bottom:10px;">
        <label for="npTitle">Note Title</label>
        <input id="npTitle" type="text" placeholder="Note title" />
      </div>
      <div class="field" style="margin-bottom:10px;">
        <label for="npArea">Write anything — auto-saved locally</label>
        <textarea id="npArea" rows="11" placeholder="Start typing notes, checklist, emergency info, or draft..." style="font-size:15px;line-height:1.55;"></textarea>
      </div>
      <div class="stat-bar" id="npStat" style="margin-bottom:12px;"></div>
      <div class="btn-row">
        <button type="button" class="btn btn-primary" id="npCopy">📋 Copy</button>
        <button type="button" class="btn btn-save" id="npSaveTxt">↓ Download .txt</button>
        <button type="button" class="btn" id="npNew">+ New Note</button>
        <button type="button" class="btn btn-danger" id="npDel">Delete</button>
      </div>
    </div>
  `;

  const tabsEl = root.querySelector("#npTabs");
  const titleEl = root.querySelector("#npTitle");
  const areaEl = root.querySelector("#npArea");
  const statEl = root.querySelector("#npStat");

  const persist = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(notes)); } catch {} };
  const current = () => notes.find((n) => n.id === activeId) || notes[0];

  function updateStat() {
    const txt = areaEl.value;
    const words = txt.trim() ? txt.trim().split(/\s+/).length : 0;
    const mins = Math.max(1, Math.ceil(words / 200));
    statEl.innerHTML = `<span class="badge ok">✓ Saved locally</span><span>${words} words · ${txt.length} chars · ~${mins} min read</span>`;
  }

  function renderTabs() {
    tabsEl.innerHTML = notes.map((n) =>
      `<button type="button" class="chip ${n.id === activeId ? "active" : ""}" aria-pressed="${n.id === activeId}" data-id="${n.id}">${(n.title || "Untitled").slice(0, 18)}</button>`
    ).join("");
    tabsEl.querySelectorAll("[data-id]").forEach((b) =>
      b.addEventListener("click", () => { activeId = b.dataset.id; loadCurrent(); })
    );
  }

  function loadCurrent() {
    const n = current();
    activeId = n.id;
    titleEl.value = n.title;
    areaEl.value = n.text;
    renderTabs();
    updateStat();
  }

  titleEl.addEventListener("input", () => {
    current().title = titleEl.value;
    current().updated = Date.now();
    persist();
    renderTabs();
  });
  areaEl.addEventListener("input", () => {
    current().text = areaEl.value;
    current().updated = Date.now();
    persist();
    updateStat();
  });

  root.querySelector("#npCopy").addEventListener("click", () => {
    navigator.clipboard.writeText(areaEl.value);
    showToast("Copied note!");
  });
  root.querySelector("#npSaveTxt").addEventListener("click", () => {
    const n = current();
    const safe = (n.title || "note").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    downloadBlob(new Blob([n.text], { type: "text/plain;charset=utf-8" }), `${safe}.txt`);
    showToast("Saved .txt!");
  });
  root.querySelector("#npNew").addEventListener("click", () => {
    const id = "n" + Date.now();
    notes.push({ id, title: `Note ${notes.length + 1}`, text: "", updated: Date.now() });
    activeId = id;
    persist();
    loadCurrent();
    areaEl.focus();
  });
  root.querySelector("#npDel").addEventListener("click", () => {
    if (notes.length <= 1) {
      notes[0].text = "";
      notes[0].title = "Quick Note";
    } else {
      notes = notes.filter((n) => n.id !== activeId);
      activeId = notes[0].id;
    }
    persist();
    loadCurrent();
    showToast("Deleted note");
  });

  loadCurrent();
}
