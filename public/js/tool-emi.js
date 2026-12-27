import { downloadBlob, showToast } from "./app.js";

export function renderEmiTool(root) {
  let sym = "₹";
  let view = "yearly"; // 'yearly' | 'monthly'
  let lastRows = [];

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>🏦 EMI &amp; Loan Calculator</h1>
        <p class="tool-sub">Exact monthly EMI, interest breakdown, prepayment savings &amp; full amortisation schedule</p>
      </div>
    </div>

    <div class="tool-split">
      <div class="tool-col">
        <div class="panel">
          <div class="step-label"><span class="step-num">1</span> Enter loan details</div>
          <div class="chip-row" id="emiCur" role="group" aria-label="Currency" style="margin-bottom:12px;">
            <button type="button" class="chip active" aria-pressed="true" data-c="₹">₹ INR</button>
            <button type="button" class="chip" aria-pressed="false" data-c="रू ">रू NPR</button>
            <button type="button" class="chip" aria-pressed="false" data-c="$">$ USD</button>
          </div>
          <div class="field-grid">
            <div class="field"><label for="emiAmt">Loan Amount</label><input id="emiAmt" type="number" min="1000" step="10000" value="2500000" /></div>
            <div class="field"><label for="emiRate">Interest Rate (% / yr)</label><input id="emiRate" type="number" min="0.1" max="50" step="0.1" value="8.75" /></div>
            <div class="field"><label for="emiYrs">Tenure (Years)</label><input id="emiYrs" type="number" min="0.5" max="40" step="0.5" value="15" /></div>
            <div class="field"><label for="emiExtra">Extra Monthly Pay (optional)</label><input id="emiExtra" type="number" min="0" step="1000" value="0" /></div>
          </div>
        </div>
        <div class="panel" id="emiSummary"></div>
      </div>

      <div class="tool-col tool-sticky">
        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <div class="step-label" style="margin:0;"><span class="step-num">2</span> Amortisation Schedule</div>
            <div class="chip-row">
              <button type="button" class="chip active" aria-pressed="true" data-v="yearly">Yearly</button>
              <button type="button" class="chip" aria-pressed="false" data-v="monthly">Monthly</button>
              <button type="button" class="chip" id="emiCsvBtn">↓ CSV</button>
            </div>
          </div>
          <div id="emiTableWrap" style="overflow-x:auto;max-height:460px;border:1px solid var(--soft);border-radius:12px;"></div>
        </div>
      </div>
    </div>
  `;

  const amtEl = root.querySelector("#emiAmt");
  const rateEl = root.querySelector("#emiRate");
  const yrsEl = root.querySelector("#emiYrs");
  const extraEl = root.querySelector("#emiExtra");
  const sumEl = root.querySelector("#emiSummary");
  const tblWrap = root.querySelector("#emiTableWrap");

  const fmt = (n) => `${sym}${Math.round(n).toLocaleString("en-IN")}`;

  function compute() {
    const P = Math.max(0, Number(amtEl.value) || 0);
    const annual = Math.max(0.01, Number(rateEl.value) || 0);
    const months = Math.max(1, Math.round((Number(yrsEl.value) || 1) * 12));
    const extra = Math.max(0, Number(extraEl.value) || 0);
    const r = annual / 12 / 100;
    const pow = Math.pow(1 + r, months);
    const emi = P > 0 ? (P * r * pow) / (pow - 1) : 0;

    let bal = P;
    let totalInt = 0;
    const monthly = [];
    for (let m = 1; m <= months && bal > 0.5; m++) {
      const interest = bal * r;
      let principal = emi - interest + extra;
      if (principal > bal) principal = bal;
      bal = Math.max(0, bal - principal);
      totalInt += interest;
      monthly.push({ m, emi: principal + interest, principal, interest, bal });
    }

    const totalPay = P + totalInt;
    const intPct = totalPay > 0 ? (totalInt / totalPay) * 100 : 0;
    const savedMonths = months - monthly.length;

    sumEl.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin-bottom:12px;">
        <div style="padding:14px;border-radius:14px;background:#EFF6FF;">
          <div style="font-size:12px;font-weight:800;color:var(--muted);">MONTHLY EMI</div>
          <div style="font-size:24px;font-weight:900;color:var(--primary);">${fmt(emi)}</div>
          ${extra > 0 ? `<div style="font-size:12px;color:var(--green-ink);font-weight:700;">Finishes ${savedMonths} mo early!</div>` : `<div style="font-size:12px;color:var(--muted);">${monthly.length} instalments</div>`}
        </div>
        <div style="padding:14px;border-radius:14px;background:var(--bg);">
          <div style="font-size:12px;font-weight:800;color:var(--muted);">TOTAL INTEREST</div>
          <div style="font-size:21px;font-weight:900;color:var(--red);">${fmt(totalInt)}</div>
          <div style="font-size:12px;color:var(--muted);">${intPct.toFixed(1)}% of total paid</div>
        </div>
        <div style="padding:14px;border-radius:14px;background:var(--bg);">
          <div style="font-size:12px;font-weight:800;color:var(--muted);">TOTAL PAYABLE</div>
          <div style="font-size:21px;font-weight:900;">${fmt(totalPay)}</div>
          <div style="font-size:12px;color:var(--muted);">Principal ${fmt(P)}</div>
        </div>
      </div>
      <div style="height:12px;border-radius:99px;background:#FEE2E2;overflow:hidden;">
        <div style="height:100%;width:${(100 - intPct).toFixed(1)}%;background:var(--primary);"></div>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;color:var(--muted);margin-top:4px;">
        <span>■ Principal (${(100 - intPct).toFixed(1)}%)</span>
        <span style="color:var(--red);">■ Interest (${intPct.toFixed(1)}%)</span>
      </div>
    `;

    let rows = [];
    if (view === "yearly") {
      for (let y = 0; y < Math.ceil(monthly.length / 12); y++) {
        const slice = monthly.slice(y * 12, (y + 1) * 12);
        rows.push({
          label: `Year ${y + 1}`,
          principal: slice.reduce((a, b) => a + b.principal, 0),
          interest: slice.reduce((a, b) => a + b.interest, 0),
          bal: slice[slice.length - 1].bal,
        });
      }
    } else {
      rows = monthly.map((x) => ({ label: `Mo ${x.m}`, principal: x.principal, interest: x.interest, bal: x.bal }));
    }
    lastRows = rows;

    tblWrap.innerHTML = `
      <table style="width:100%;border-collapse:collapse;font-size:13px;">
        <thead>
          <tr style="background:var(--bg);position:sticky;top:0;text-align:right;">
            <th style="padding:8px 10px;text-align:left;">Period</th>
            <th style="padding:8px 10px;">Principal</th>
            <th style="padding:8px 10px;">Interest</th>
            <th style="padding:8px 10px;">Balance</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map((row) => `
            <tr>
              <td style="padding:7px 10px;border-top:1px solid var(--soft);font-weight:700;">${row.label}</td>
              <td style="padding:7px 10px;border-top:1px solid var(--soft);text-align:right;">${fmt(row.principal)}</td>
              <td style="padding:7px 10px;border-top:1px solid var(--soft);text-align:right;color:var(--red);">${fmt(row.interest)}</td>
              <td style="padding:7px 10px;border-top:1px solid var(--soft);text-align:right;font-weight:700;">${fmt(row.bal)}</td>
            </tr>`).join("")}
        </tbody>
      </table>`;
  }

  [amtEl, rateEl, yrsEl, extraEl].forEach((el) => el.addEventListener("input", compute));
  root.querySelectorAll("#emiCur .chip").forEach((b) =>
    b.addEventListener("click", () => {
      root.querySelectorAll("#emiCur .chip").forEach((x) => { x.classList.remove("active"); x.setAttribute("aria-pressed", "false"); });
      b.classList.add("active"); b.setAttribute("aria-pressed", "true");
      sym = b.dataset.c;
      compute();
    })
  );
  root.querySelectorAll("[data-v]").forEach((b) =>
    b.addEventListener("click", () => {
      root.querySelectorAll("[data-v]").forEach((x) => { x.classList.remove("active"); x.setAttribute("aria-pressed", "false"); });
      b.classList.add("active"); b.setAttribute("aria-pressed", "true");
      view = b.dataset.v;
      compute();
    })
  );
  root.querySelector("#emiCsvBtn").addEventListener("click", () => {
    const csv = ["Period,Principal,Interest,Balance", ...lastRows.map((r) => `${r.label},${Math.round(r.principal)},${Math.round(r.interest)},${Math.round(r.bal)}`)].join("\n");
    downloadBlob(new Blob([csv], { type: "text/csv" }), "emi-amortisation-schedule.csv");
    showToast("Saved amortisation CSV!");
  });

  compute();
}
