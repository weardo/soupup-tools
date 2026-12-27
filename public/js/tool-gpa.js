const SCALES = {
  "4": [
    ["A (4.0)", 4.0], ["A- (3.7)", 3.7], ["B+ (3.3)", 3.3], ["B (3.0)", 3.0],
    ["B- (2.7)", 2.7], ["C+ (2.3)", 2.3], ["C (2.0)", 2.0], ["C- (1.7)", 1.7],
    ["D (1.0)", 1.0], ["F (0.0)", 0.0],
  ],
  "10": [
    ["O / A+ (10)", 10], ["A (9)", 9], ["B+ (8)", 8], ["B (7)", 7],
    ["C (6)", 6], ["P (5)", 5], ["D (4)", 4], ["F (0)", 0],
  ],
};

export function renderGpaTool(root) {
  let scale = "4";
  let courses = [
    { name: "Subject 1", credits: 3, gp: 3.7 },
    { name: "Subject 2", credits: 3, gp: 3.3 },
    { name: "Subject 3", credits: 4, gp: 4.0 },
    { name: "Subject 4", credits: 3, gp: 3.0 },
  ];

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>🎓 GPA &amp; CGPA Calculator</h1>
        <p class="tool-sub">Semester &amp; cumulative GPA on 4.0 (TU / KU / PU / US) or 10.0 (Indian Univ) scale</p>
      </div>
    </div>

    <div class="panel">
      <div class="step-label"><span class="step-num">1</span> Grading Scale &amp; Subjects</div>
      <div class="chip-row" id="gpScale" role="group" aria-label="GPA Scale" style="margin-bottom:12px;">
        <button type="button" class="chip active" aria-pressed="true" data-s="4">4.0 Scale (Nepal / US)</button>
        <button type="button" class="chip" aria-pressed="false" data-s="10">10.0 Scale (India / CBSE)</button>
      </div>
      <div id="gpList" style="display:flex;flex-direction:column;gap:8px;margin-bottom:10px;"></div>
      <button type="button" class="chip" id="gpAdd">+ Add Subject</button>

      <details class="fine-tune" style="margin-top:12px;">
        <summary>Include previous semesters for Cumulative GPA (CGPA)</summary>
        <div class="field-grid" style="margin-top:10px;">
          <div class="field"><label for="gpPrevGpa">Previous CGPA</label><input id="gpPrevGpa" type="number" min="0" max="10" step="0.01" value="0" /></div>
          <div class="field"><label for="gpPrevCr">Previous Total Credits</label><input id="gpPrevCr" type="number" min="0" step="1" value="0" /></div>
        </div>
      </details>
    </div>

    <div class="panel" id="gpOut"></div>
  `;

  const list = root.querySelector("#gpList");
  const prevGpaEl = root.querySelector("#gpPrevGpa");
  const prevCrEl = root.querySelector("#gpPrevCr");
  const outEl = root.querySelector("#gpOut");

  function compute() {
    const semCr = courses.reduce((s, c) => s + (Number(c.credits) || 0), 0);
    const semPts = courses.reduce((s, c) => s + (Number(c.credits) || 0) * (Number(c.gp) || 0), 0);
    const sgpa = semCr > 0 ? semPts / semCr : 0;

    const pCr = Math.max(0, Number(prevCrEl.value) || 0);
    const pGpa = Math.max(0, Number(prevGpaEl.value) || 0);
    const totCr = semCr + pCr;
    const cgpa = totCr > 0 ? (semPts + pGpa * pCr) / totCr : sgpa;
    const maxS = Number(scale);
    const pct = Math.min(100, (cgpa / maxS) * 100);
    const approxPct = scale === "10" ? cgpa * 9.5 : (cgpa / 4) * 100;

    outEl.innerHTML = `
      <div class="step-label"><span class="step-num">2</span> Live GPA Result</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin-bottom:10px;">
        <div style="padding:14px;border-radius:14px;background:var(--green-bg);">
          <div style="font-size:12px;font-weight:800;color:var(--muted);">SEMESTER GPA</div>
          <div style="font-size:28px;font-weight:900;color:var(--green-ink);">${sgpa.toFixed(2)} <span style="font-size:14px;color:var(--muted);">/ ${scale}.0</span></div>
          <div style="font-size:12px;color:var(--muted);">${semCr} credits</div>
        </div>
        <div style="padding:14px;border-radius:14px;background:#EFF6FF;">
          <div style="font-size:12px;font-weight:800;color:var(--muted);">CUMULATIVE CGPA</div>
          <div style="font-size:28px;font-weight:900;color:var(--primary);">${cgpa.toFixed(2)}</div>
          <div style="font-size:12px;color:var(--muted);">~${approxPct.toFixed(1)}% · ${totCr} total credits</div>
        </div>
      </div>
      <div style="height:12px;border-radius:99px;background:var(--soft);overflow:hidden;">
        <div style="height:100%;width:${pct.toFixed(1)}%;background:var(--green);"></div>
      </div>
    `;
  }

  function renderRows() {
    const opts = SCALES[scale];
    list.innerHTML = courses.map((c, i) => `
      <div class="inv-item-row">
        <input class="inv-desc" id="gpName_${i}" type="text" value="${c.name.replace(/"/g, "&quot;")}" placeholder="Subject name" aria-label="Subject ${i + 1}" data-f="name" data-i="${i}" />
        <input id="gpCr_${i}" type="number" min="0.5" max="20" step="0.5" value="${c.credits}" aria-label="Credits" data-f="credits" data-i="${i}" />
        <select id="gpGr_${i}" aria-label="Grade" data-f="gp" data-i="${i}" style="min-height:44px;padding:6px 8px;border-radius:10px;border:1.5px solid var(--border);background:#fff;font-size:14px;width:100%;">
          ${opts.map(([lbl, val]) => `<option value="${val}" ${Number(c.gp) === val ? "selected" : ""}>${lbl}</option>`).join("")}
        </select>
        <button type="button" class="chip" style="min-height:44px;width:44px;padding:0;justify-content:center;" data-rm="${i}" aria-label="Remove subject">✕</button>
      </div>`).join("");

    list.querySelectorAll("input,select").forEach((el) =>
      el.addEventListener("input", () => {
        const i = Number(el.dataset.i);
        courses[i][el.dataset.f] = el.dataset.f === "name" ? el.value : Number(el.value);
        compute();
      })
    );
    list.querySelectorAll("[data-rm]").forEach((b) =>
      b.addEventListener("click", () => {
        if (courses.length > 1) { courses.splice(Number(b.dataset.rm), 1); renderRows(); }
      })
    );
    compute();
  }

  root.querySelectorAll("#gpScale .chip").forEach((b) =>
    b.addEventListener("click", () => {
      root.querySelectorAll("#gpScale .chip").forEach((x) => { x.classList.remove("active"); x.setAttribute("aria-pressed", "false"); });
      b.classList.add("active"); b.setAttribute("aria-pressed", "true");
      scale = b.dataset.s;
      const def = scale === "10" ? 9 : 3.7;
      courses.forEach((c) => { c.gp = def; });
      renderRows();
    })
  );
  root.querySelector("#gpAdd").addEventListener("click", () => {
    courses.push({ name: `Subject ${courses.length + 1}`, credits: 3, gp: scale === "10" ? 8 : 3.3 });
    renderRows();
  });
  [prevGpaEl, prevCrEl].forEach((el) => el.addEventListener("input", compute));

  renderRows();
}
