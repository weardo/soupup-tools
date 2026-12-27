export function renderSalaryTaxTool(root) {
  let country = "nepal"; // 'nepal' | 'india'

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>🧾 Salary &amp; Income Tax Calculator</h1>
        <p class="tool-sub">Instant monthly take-home &amp; slab breakdown for Nepal (FY 2082/83) and India (FY 2025–26)</p>
      </div>
    </div>

    <div class="tab-row" role="tablist" aria-label="Tax country" style="margin-bottom:14px;">
      <button type="button" role="tab" aria-selected="true" class="tab-btn active" data-ct="nepal">🇳🇵 Nepal (NPR + SSF/PF)</button>
      <button type="button" role="tab" aria-selected="false" class="tab-btn" data-ct="india">🇮🇳 India (New vs Old)</button>
    </div>

    <div id="txBody"></div>
  `;

  const body = root.querySelector("#txBody");

  function calcProgressive(taxable, slabs) {
    let rem = Math.max(0, taxable);
    let total = 0;
    const rows = [];
    for (const [cap, rate, label] of slabs) {
      if (rem <= 0) break;
      const chunk = cap === Infinity ? rem : Math.min(rem, cap);
      const tax = chunk * rate;
      total += tax;
      rows.push({ label, amount: chunk, rate: rate * 100, tax });
      rem -= chunk;
    }
    return { total, rows };
  }

  function renderNepal() {
    body.innerHTML = `
      <div class="panel">
        <div class="step-label"><span class="step-num">1</span> Nepal Salary &amp; Deductions (FY 2082/83)</div>
        <div class="field-grid">
          <div class="field"><label for="npSal">Monthly Salary (रू)</label><input id="npSal" type="number" min="0" step="5000" value="85000" /></div>
          <div class="field"><label for="npMonths">Salary Months / yr (incl. Dashain)</label><input id="npMonths" type="number" min="1" max="15" value="13" /></div>
          <div class="field">
            <label for="npStatus">Filing Status</label>
            <select id="npStatus"><option value="single">Single (Unmarried)</option><option value="couple">Married (Couple)</option></select>
          </div>
          <div class="field">
            <label for="npFund">Retirement Scheme</label>
            <select id="npFund">
              <option value="ssf" selected>SSF (11% Employee · 0% on 1st slab)</option>
              <option value="pf">PF / CIT (10% Employee)</option>
              <option value="none">None</option>
            </select>
          </div>
          <div class="field"><label for="npIns">Life + Health Insurance (रू/yr)</label><input id="npIns" type="number" min="0" max="60000" value="40000" /></div>
          <div class="field"><label for="npBonus">Extra Annual Bonus (रू)</label><input id="npBonus" type="number" min="0" value="0" /></div>
        </div>
      </div>
      <div class="panel" id="npRes"></div>
    `;

    const calc = () => {
      const mSal = Math.max(0, Number(body.querySelector("#npSal").value) || 0);
      const mos = Math.max(1, Number(body.querySelector("#npMonths").value) || 12);
      const couple = body.querySelector("#npStatus").value === "couple";
      const fund = body.querySelector("#npFund").value;
      const ins = Math.min(60000, Math.max(0, Number(body.querySelector("#npIns").value) || 0));
      const bonus = Math.max(0, Number(body.querySelector("#npBonus").value) || 0);

      const grossAnnual = mSal * mos + bonus;
      const basicAnnual = mSal * 12;
      let fundDed = 0;
      let empFundOut = 0;
      if (fund === "ssf") {
        empFundOut = basicAnnual * 0.11;
        fundDed = Math.min(500000, basicAnnual * 0.31, grossAnnual / 3);
      } else if (fund === "pf") {
        empFundOut = basicAnnual * 0.10;
        fundDed = Math.min(300000, basicAnnual * 0.20, grossAnnual / 3);
      }

      const taxable = Math.max(0, grossAnnual - fundDed - ins);
      const firstBand = couple ? 600000 : 500000;
      const firstRate = fund === "ssf" ? 0 : 0.01; // SSF contributors are exempt from 1% SST!
      const slabs = [
        [firstBand, firstRate, `Up to रू ${(firstBand / 100000).toFixed(0)}L`],
        [200000, 0.10, "Next रू 2L (10%)"],
        [300000, 0.20, "Next रू 3L (20%)"],
        [1000000, 0.30, "Next रू 10L (30%)"],
        [3000000, 0.36, "Up to रू 50L (36%)"],
        [Infinity, 0.39, "Above रू 50L (39%)"],
      ];
      const { total, rows } = calcProgressive(taxable, slabs);
      const netAnnual = grossAnnual - empFundOut - total;
      const netMonthly = netAnnual / 12;
      const fmt = (n) => `रू ${Math.round(n).toLocaleString("en-IN")}`;

      body.querySelector("#npRes").innerHTML = `
        <div class="step-label"><span class="step-num">2</span> Your Take-Home &amp; Slab Breakdown</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin-bottom:12px;">
          <div style="padding:14px;border-radius:14px;background:var(--green-bg);">
            <div style="font-size:12px;font-weight:800;color:var(--muted);">MONTHLY IN-HAND</div>
            <div style="font-size:23px;font-weight:900;color:var(--green-ink);">${fmt(netMonthly)}</div>
            <div style="font-size:12px;color:var(--muted);">Annual ${fmt(netAnnual)}</div>
          </div>
          <div style="padding:14px;border-radius:14px;background:var(--red-bg);">
            <div style="font-size:12px;font-weight:800;color:var(--muted);">ANNUAL TAX</div>
            <div style="font-size:22px;font-weight:900;color:var(--red-ink);">${fmt(total)}</div>
            <div style="font-size:12px;color:var(--muted);">${fmt(total / 12)}/mo · ${(grossAnnual ? (total / grossAnnual) * 100 : 0).toFixed(1)}% eff.</div>
          </div>
          <div style="padding:14px;border-radius:14px;background:var(--bg);">
            <div style="font-size:12px;font-weight:800;color:var(--muted);">TAXABLE INCOME</div>
            <div style="font-size:21px;font-weight:900;">${fmt(taxable)}</div>
            <div style="font-size:12px;color:var(--muted);">Deductions ${fmt(fundDed + ins)}</div>
          </div>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <thead><tr style="background:var(--bg);text-align:right;"><th style="padding:7px 8px;text-align:left;">Slab</th><th style="padding:7px 8px;">Taxed Amt</th><th style="padding:7px 8px;">Rate</th><th style="padding:7px 8px;">Tax</th></tr></thead>
          <tbody>
            ${rows.map((r) => `<tr><td style="padding:7px 8px;border-top:1px solid var(--soft);font-weight:700;">${r.label}</td><td style="padding:7px 8px;border-top:1px solid var(--soft);text-align:right;">${fmt(r.amount)}</td><td style="padding:7px 8px;border-top:1px solid var(--soft);text-align:right;">${r.rate}%</td><td style="padding:7px 8px;border-top:1px solid var(--soft);text-align:right;font-weight:700;">${fmt(r.tax)}</td></tr>`).join("")}
          </tbody>
        </table>
      `;
    };
    body.querySelectorAll("input,select").forEach((el) => el.addEventListener("input", calc));
    calc();
  }

  function renderIndia() {
    body.innerHTML = `
      <div class="panel">
        <div class="step-label"><span class="step-num">1</span> India Annual Salary (FY 2025–26 · Budget 2025 Slabs)</div>
        <div class="field-grid">
          <div class="field"><label for="inCtc">Annual Gross Salary (₹)</label><input id="inCtc" type="number" min="0" step="50000" value="1500000" /></div>
          <div class="field"><label for="inDed">Old Regime Deductions (80C/80D/HRA ₹)</label><input id="inDed" type="number" min="0" step="10000" value="250000" /></div>
        </div>
      </div>
      <div class="panel" id="inRes"></div>
    `;

    const calc = () => {
      const gross = Math.max(0, Number(body.querySelector("#inCtc").value) || 0);
      const oldDed = Math.max(0, Number(body.querySelector("#inDed").value) || 0);

      // New Regime FY 25-26: ₹75,000 Std Deduction + 87A rebate up to ₹12L taxable (₹12.75L gross)
      const newTaxable = Math.max(0, gross - 75000);
      let newBase = calcProgressive(newTaxable, [
        [400000, 0, "0–4L"], [400000, 0.05, "4–8L"], [400000, 0.10, "8–12L"],
        [400000, 0.15, "12–16L"], [400000, 0.20, "16–20L"], [400000, 0.25, "20–24L"], [Infinity, 0.30, "24L+"],
      ]).total;
      if (newTaxable <= 1200000) newBase = 0;
      else if (newTaxable < 1275000) newBase = Math.min(newBase, newTaxable - 1200000); // marginal relief
      const newTotal = newBase * 1.04; // 4% cess

      // Old Regime: ₹50,000 Std Deduction + custom deductions + 87A rebate <= ₹5L
      const oldTaxable = Math.max(0, gross - 50000 - oldDed);
      let oldBase = calcProgressive(oldTaxable, [
        [250000, 0, "0–2.5L"], [250000, 0.05, "2.5–5L"], [500000, 0.20, "5–10L"], [Infinity, 0.30, "10L+"],
      ]).total;
      if (oldTaxable <= 500000) oldBase = 0;
      const oldTotal = oldBase * 1.04;

      const winner = newTotal <= oldTotal ? "New Regime" : "Old Regime";
      const diff = Math.abs(oldTotal - newTotal);
      const fmt = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;

      body.querySelector("#inRes").innerHTML = `
        <div class="stat-bar" style="margin-bottom:12px;">
          <span class="badge ok">✓ ${winner} saves ${fmt(diff)}/yr</span>
          <span>Includes 4% Health &amp; Education Cess</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;">
          <div style="padding:14px;border-radius:14px;background:${newTotal <= oldTotal ? "var(--green-bg)" : "var(--bg)"};">
            <div style="font-size:12px;font-weight:800;color:var(--muted);">NEW REGIME (FY 25–26)</div>
            <div style="font-size:22px;font-weight:900;">Tax: ${fmt(newTotal)}</div>
            <div style="font-size:13px;font-weight:700;color:var(--green-ink);margin-top:4px;">In-hand: ${fmt((gross - newTotal) / 12)}/mo</div>
          </div>
          <div style="padding:14px;border-radius:14px;background:${oldTotal < newTotal ? "var(--green-bg)" : "var(--bg)"};">
            <div style="font-size:12px;font-weight:800;color:var(--muted);">OLD REGIME</div>
            <div style="font-size:22px;font-weight:900;">Tax: ${fmt(oldTotal)}</div>
            <div style="font-size:13px;font-weight:700;color:var(--green-ink);margin-top:4px;">In-hand: ${fmt((gross - oldTotal) / 12)}/mo</div>
          </div>
        </div>
      `;
    };
    body.querySelectorAll("input").forEach((el) => el.addEventListener("input", calc));
    calc();
  }

  function renderTab() {
    root.querySelectorAll(".tab-btn").forEach((b) => {
      const on = b.dataset.ct === country;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", String(on));
    });
    if (country === "nepal") renderNepal();
    else renderIndia();
  }

  root.querySelectorAll(".tab-btn").forEach((b) =>
    b.addEventListener("click", () => { country = b.dataset.ct; renderTab(); })
  );
  renderTab();
}
