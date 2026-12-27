import { downloadBlob, getPdfJs, showToast, wireDropzone } from "./app.js";

let embedderPromise = null;
const STOP = new Set(["the","is","are","a","an","of","to","in","for","on","with","and","or","what","how","do","i","my","it","this","that","from","by","at","as","be"]);

function tokenize(s) {
  return String(s || "").toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, " ").split(" ").filter((w) => w.length >= 2 && !STOP.has(w));
}

function dot(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

function escHtml(s) {
  return String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

export function renderDocSearchTool(root) {
  let chunks = []; // [{ page, text, tokens, vec }]
  let docName = "";
  let semanticReady = false;
  let lastMatches = [];

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>📚 Offline PDF &amp; Manual Q&amp;A</h1>
        <p class="tool-sub">Drop any first-aid guide, policy, or manual — instant cited search with zero hallucination</p>
      </div>
    </div>

    <div class="panel">
      <div class="step-label"><span class="step-num">1</span> Pick a PDF manual, first-aid guide, or text file</div>
      <div class="dropzone" id="dsDrop">
        <input type="file" accept="application/pdf,.txt,.md" aria-label="Choose PDF or text manual to search offline" />
        <div class="drop-ico" aria-hidden="true">📖</div>
        <div class="drop-title">Tap to pick PDF manual or handbook</div>
        <div class="drop-sub">Indexed locally in seconds · Quotes exact pages · Never uploads sensitive files</div>
      </div>
    </div>

    <div class="panel hidden" id="dsWork">
      <div class="stat-bar" id="dsStat" style="margin-bottom:12px;"></div>
      <div class="step-label"><span class="step-num">2</span> Ask a question or search a topic</div>
      <div class="field" style="margin-bottom:10px;">
        <label for="dsQuery">Search exact concepts or emergency steps</label>
        <input id="dsQuery" type="text" placeholder="e.g. burn treatment, allergic reaction, warranty, deductible..." />
      </div>
      <div class="btn-row" style="margin-bottom:12px;">
        <button type="button" class="btn btn-primary" id="dsAiBtn">🧠 Enable Smart Semantic AI (~23 MB once)</button>
        <button type="button" class="btn" id="dsExportBtn" disabled>↓ Save Excerpts (.txt)</button>
      </div>
      <div id="dsProg" class="stat-bar hidden" style="margin-bottom:10px;"></div>
      <div id="dsResults" style="display:flex;flex-direction:column;gap:10px;"></div>
    </div>
  `;

  const work = root.querySelector("#dsWork");
  const stat = root.querySelector("#dsStat");
  const qEl = root.querySelector("#dsQuery");
  const aiBtn = root.querySelector("#dsAiBtn");
  const expBtn = root.querySelector("#dsExportBtn");
  const progEl = root.querySelector("#dsProg");
  const resEl = root.querySelector("#dsResults");

  function splitIntoChunks(text, pageNum) {
    const clean = text.replace(/\s+/g, " ").trim();
    if (!clean) return [];
    const out = [];
    const size = 420;
    for (let i = 0; i < clean.length; i += size - 60) {
      const slice = clean.slice(i, i + size).trim();
      if (slice.length > 25) out.push({ page: pageNum, text: slice, tokens: tokenize(slice), vec: null });
    }
    return out;
  }

  async function runSearch() {
    const raw = qEl.value.trim();
    if (!raw || !chunks.length) {
      resEl.innerHTML = `<div style="color:var(--muted);font-size:14px;">Type any question or keyword above to jump straight to the exact page.</div>`;
      expBtn.disabled = true;
      return;
    }
    const qToks = tokenize(raw);
    let qVec = null;
    if (semanticReady && embedderPromise) {
      try {
        const emb = await embedderPromise;
        const out = await emb(raw, { pooling: "mean", normalize: true });
        qVec = out.data;
      } catch {}
    }

    const scored = chunks.map((c) => {
      let kw = 0;
      const lower = c.text.toLowerCase();
      if (lower.includes(raw.toLowerCase())) kw += 10;
      for (const t of qToks) {
        if (c.tokens.includes(t)) kw += 3;
        else if (lower.includes(t)) kw += 1.5;
      }
      const sem = qVec && c.vec ? Math.max(0, dot(qVec, c.vec)) * 12 : 0;
      return { c, score: kw + sem };
    }).filter((x) => x.score > (qVec ? 3.2 : 0)).sort((a, b) => b.score - a.score).slice(0, 6);

    lastMatches = scored;
    expBtn.disabled = scored.length === 0;
    if (!scored.length) {
      resEl.innerHTML = `<div class="stat-bar"><span class="badge warn">No exact match found</span><span>Try shorter keywords or enable Smart Semantic AI above.</span></div>`;
      return;
    }

    const hlRegex = qToks.length ? new RegExp(`(${qToks.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi") : null;
    resEl.innerHTML = scored.map((s) => {
      let safe = escHtml(s.c.text);
      if (hlRegex) safe = safe.replace(hlRegex, "<mark style='background:#FEF08A;padding:0 2px;border-radius:4px;'>$1</mark>");
      return `
        <div style="padding:12px 14px;border-radius:14px;border:1.5px solid var(--soft);background:#fff;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span class="badge ok">Page ${s.c.page}</span>
            <span style="font-size:12px;color:var(--muted);font-weight:700;">${semanticReady ? "Semantic + Keyword" : "Instant Keyword"}</span>
          </div>
          <div style="font-size:14px;line-height:1.55;color:var(--ink);">${safe}</div>
        </div>`;
    }).join("");
  }

  wireDropzone(root.querySelector("#dsDrop"), async (fs) => {
    const f = fs[0];
    docName = f.name;
    chunks = [];
    semanticReady = false;
    aiBtn.disabled = false;
    aiBtn.textContent = "🧠 Enable Smart Semantic AI (~23 MB once)";
    work.classList.remove("hidden");
    stat.innerHTML = `<span>Reading ${escHtml(f.name)} locally...</span>`;

    try {
      if (f.type === "application/pdf" || /\.pdf$/i.test(f.name)) {
        const pdfjs = await getPdfJs();
        const doc = await pdfjs.getDocument({ data: await f.arrayBuffer() }).promise;
        const maxP = Math.min(doc.numPages, 150);
        for (let p = 1; p <= maxP; p++) {
          const pg = await doc.getPage(p);
          const tc = await pg.getTextContent();
          const txt = tc.items.map((it) => it.str).join(" ");
          chunks.push(...splitIntoChunks(txt, p));
        }
        stat.innerHTML = `<span class="badge ok">✓ Indexed ${maxP} pages</span><span>${chunks.length} searchable passages · 100% local</span>`;
      } else {
        const txt = await f.text();
        chunks = splitIntoChunks(txt, 1);
        stat.innerHTML = `<span class="badge ok">✓ Indexed text</span><span>${chunks.length} passages ready</span>`;
      }
      runSearch();
      showToast("Manual indexed! Ask any question.");
    } catch {
      stat.innerHTML = `<span class="badge bad">Could not read text (if scanned PDF, use Offline OCR tool)</span>`;
    }
  });

  aiBtn.addEventListener("click", async () => {
    if (!chunks.length) return;
    aiBtn.disabled = true;
    progEl.classList.remove("hidden");
    progEl.textContent = "Caching all-MiniLM-L6-v2 (~23 MB, one-time)...";
    try {
      if (!embedderPromise) {
        const { pipeline, env } = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.4.0");
        env.allowLocalModels = false;
        env.useBrowserCache = true;
        embedderPromise = pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", {
          dtype: "q8",
          progress_callback: (p) => {
            if (p.status === "progress" && p.progress != null) {
              progEl.textContent = `Caching MiniLM AI (${Math.round(p.progress)}%)...`;
            }
          },
        });
      }
      const emb = await embedderPromise;
      const cap = Math.min(chunks.length, 160);
      for (let i = 0; i < cap; i++) {
        const out = await emb(chunks[i].text, { pooling: "mean", normalize: true });
        chunks[i].vec = out.data;
        if (i % 15 === 0 || i === cap - 1) {
          progEl.textContent = `Understanding passages (${i + 1}/${cap})...`;
        }
      }
      semanticReady = true;
      aiBtn.textContent = "✓ Smart Semantic AI Active";
      progEl.innerHTML = `<span class="badge ok">✓ Semantic AI ready</span><span>Understands synonyms &amp; meaning offline</span>`;
      runSearch();
    } catch (err) {
      aiBtn.disabled = false;
      progEl.innerHTML = `<span class="badge bad">⚠ ${err.message || "Needs internet once to cache AI weights"}</span>`;
    }
  });

  qEl.addEventListener("input", runSearch);
  expBtn.addEventListener("click", () => {
    if (!lastMatches.length) return;
    const out = lastMatches.map((m) => `[Page ${m.c.page}]\n${m.c.text}`).join("\n\n---\n\n");
    downloadBlob(new Blob([out], { type: "text/plain;charset=utf-8" }), `${docName.replace(/\.[^.]+$/, "")}-excerpts.txt`);
    showToast("Saved matching excerpts!");
  });
}
