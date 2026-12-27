import { downloadBlob, formatBytes, showToast, wireDropzone } from "./app.js";

function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", inQ = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQ) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') inQ = false;
      else cell += ch;
    } else if (ch === '"') {
      inQ = true;
    } else if (ch === ",") {
      row.push(cell); cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      if (row.some((v) => v !== "")) rows.push(row);
      row = []; cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

export function renderDataTool(root) {
  let headers = [];
  let rows = [];
  let filtered = [];
  let srcFile = null;

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>🔎 Offline CSV &amp; JSON Explorer</h1>
        <p class="tool-sub">Filter, search &amp; clean large spreadsheets or logs right in your browser — zero uploads</p>
      </div>
    </div>

    <div class="panel">
      <div class="step-label"><span class="step-num">1</span> Pick a CSV, JSON, or log file</div>
      <div class="dropzone" id="dtDrop">
        <input type="file" accept=".csv,.json,.jsonl,.txt,.log,text/csv,application/json" aria-label="Choose CSV or JSON file" />
        <div class="drop-ico" aria-hidden="true">📑</div>
        <div class="drop-title">Tap to open CSV / JSON / Logs</div>
        <div class="drop-sub">Instant local search &amp; export · Company data stays on your device</div>
      </div>
    </div>

    <div class="panel hidden" id="dtWork">
      <div class="field-grid" style="margin-bottom:10px;">
        <div class="field">
          <label for="dtSearch">Search Rows</label>
          <input id="dtSearch" type="text" placeholder="Type keyword to filter rows..." />
        </div>
        <div class="field">
          <label for="dtCol">Column Filter</label>
          <select id="dtCol"><option value="ALL">All Columns</option></select>
        </div>
      </div>
      <div class="stat-bar" id="dtStat" style="margin-bottom:10px;"></div>
      <div style="overflow-x:auto;max-height:380px;border:1px solid var(--soft);border-radius:12px;">
        <table id="dtTable" style="width:100%;border-collapse:collapse;font-size:13px;"></table>
      </div>
      <div class="btn-row" style="margin-top:12px;">
        <button type="button" class="btn btn-save" id="dtCsvBtn">↓ Export Filtered CSV</button>
        <button type="button" class="btn" id="dtJsonBtn">↓ Export JSON</button>
      </div>
    </div>
  `;

  const work = root.querySelector("#dtWork");
  const searchEl = root.querySelector("#dtSearch");
  const colEl = root.querySelector("#dtCol");
  const statEl = root.querySelector("#dtStat");
  const tableEl = root.querySelector("#dtTable");

  function esc(s) {
    return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function renderTable() {
    const q = searchEl.value.trim().toLowerCase();
    const colIdx = colEl.value === "ALL" ? -1 : Number(colEl.value);
    filtered = !q
      ? rows
      : rows.filter((r) =>
          colIdx >= 0
            ? String(r[colIdx] ?? "").toLowerCase().includes(q)
            : r.some((v) => String(v ?? "").toLowerCase().includes(q))
        );

    statEl.innerHTML = `<span class="badge ok">${filtered.length.toLocaleString()} / ${rows.length.toLocaleString()} rows</span><span>${headers.length} columns · Showing first ${Math.min(100, filtered.length)}</span>`;

    const thead = `<thead><tr style="background:var(--bg);position:sticky;top:0;">${headers
      .map((h) => `<th style="text-align:left;padding:8px 10px;border-bottom:1px solid var(--border);white-space:nowrap;">${esc(h)}</th>`)
      .join("")}</tr></thead>`;
    const tbody = `<tbody>${filtered
      .slice(0, 100)
      .map(
        (r) =>
          `<tr>${headers
            .map((_, i) => `<td style="padding:7px 10px;border-bottom:1px solid var(--soft);max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(r[i])}</td>`)
            .join("")}</tr>`
      )
      .join("")}</tbody>`;
    tableEl.innerHTML = thead + tbody;
  }

  wireDropzone(root.querySelector("#dtDrop"), async (fs) => {
    srcFile = fs[0];
    const txt = await srcFile.text();
    try {
      if (/\.json$/i.test(srcFile.name) || txt.trim().startsWith("[") || txt.trim().startsWith("{")) {
        let parsed;
        try {
          parsed = JSON.parse(txt);
          if (!Array.isArray(parsed)) parsed = [parsed];
        } catch {
          // JSONL fallback
          parsed = txt.trim().split(/\n+/).map((l) => JSON.parse(l));
        }
        const keySet = new Set();
        parsed.slice(0, 200).forEach((o) => { if (o && typeof o === "object") Object.keys(o).forEach((k) => keySet.add(k)); });
        headers = [...keySet];
        rows = parsed.map((o) => headers.map((k) => (typeof o?.[k] === "object" ? JSON.stringify(o[k]) : o?.[k] ?? "")));
      } else {
        const parsed = parseCsv(txt);
        headers = parsed[0] || ["Value"];
        rows = parsed.slice(1);
      }
      colEl.innerHTML = `<option value="ALL">All Columns</option>` + headers.map((h, i) => `<option value="${i}">${esc(h)}</option>`).join("");
      work.classList.remove("hidden");
      renderTable();
      showToast(`Loaded ${rows.length.toLocaleString()} rows locally (${formatBytes(srcFile.size)})`);
    } catch {
      showToast("Could not parse this file as CSV or JSON");
    }
  });

  searchEl.addEventListener("input", renderTable);
  colEl.addEventListener("change", renderTable);

  root.querySelector("#dtCsvBtn").addEventListener("click", () => {
    const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const out = [headers.map(csvCell).join(","), ...filtered.map((r) => headers.map((_, i) => csvCell(r[i])).join(","))].join("\n");
    downloadBlob(new Blob([out], { type: "text/csv" }), "filtered-export.csv");
    showToast(`Exported ${filtered.length.toLocaleString()} rows to CSV!`);
  });
  root.querySelector("#dtJsonBtn").addEventListener("click", () => {
    const objs = filtered.map((r) => Object.fromEntries(headers.map((h, i) => [h, r[i] ?? ""])));
    downloadBlob(new Blob([JSON.stringify(objs, null, 2)], { type: "application/json" }), "filtered-export.json");
    showToast(`Exported ${filtered.length.toLocaleString()} rows to JSON!`);
  });
}
