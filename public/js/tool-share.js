export function renderShareCalcTool(root) {
  let market = "nepse"; // 'nepse' | 'nse'

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>📈 Share Calculator (NEPSE &amp; NSE/BSE)</h1>
        <p class="tool-sub">Exact broker commission, SEBON/STT fees, DP charges &amp; capital gains tax offline</p>
      </div>
    </div>

    <div class="tab-row" role="tablist" aria-label="Stock market" style="margin-bottom:14px;">
      <button type="button" role="tab" aria-selected="true" class="tab-btn active" data-m="nepse">🇳🇵 NEPSE (Nepal)</button>
      <button type="button" role="tab" aria-selected="false" class="tab-btn" data-m="nse">🇮🇳 NSE / BSE (India)</button>
    </div>

    <div class="tool-split">
      <div class="tool-col">
        <div class="panel">
          <div class="step-label"><span class="step-num">1</span> Trade details</div>
          <div class="field-grid">
            <div class="field"><label for="shQty">Quantity (Shares)</label><input id="shQty" type="number" min="1" value="100" /></div>
            <div class="field"><label for="shBuy">Buy Price</label><input id="shBuy" type="number" min="0.1" step="0.5" value="420" /></div>
            <div class="field"><label for="shSell">Sell Price</label><input id="shSell" type="number" min="0.1" step="0.5" value="510" /></div>
            <div class="field">
              <label for="shHold">Holding Period (CGT)</label>
              <select id="shHold">
                <option value="short" selected>Short Term (&lt; 1 Year)</option>
                <option value="long">Long Term (&ge; 1 Year)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div class="tool-col tool-sticky">
        <div class="panel" id="shRes"></div>
      </div>
    </div>
  `;

  const qtyEl = root.querySelector("#shQty");
  const buyEl = root.querySelector("#shBuy");
  const sellEl = root.querySelector("#shSell");
  const holdEl = root.querySelector("#shHold");
  const resEl = root.querySelector("#shRes");

  // Official NEPSE tiered equity broker commission (revised 2081/2024 slabs)
  function nepseBrokerFee(amt) {
    if (amt <= 0) return 0;
    let rate = 0.0024;
    if (amt <= 50000) rate = 0.0036;
    else if (amt <= 500000) rate = 0.0033;
    else if (amt <= 2000000) rate = 0.0031;
    else if (amt <= 10000000) rate = 0.0027;
    return Math.max(10, amt * rate);
  }

  function compute() {
    const qty = Math.max(1, Number(qtyEl.value) || 0);
    const buy = Math.max(0, Number(buyEl.value) || 0);
    const sell = Math.max(0, Number(sellEl.value) || 0);
    const longTerm = holdEl.value === "long";
    const buyVal = qty * buy;
    const sellVal = qty * sell;

    let sym, rows, totalBuyCost, netReceivable, cgt, netProfit, breakEven;

    if (market === "nepse") {
      sym = "रू ";
      const buyBroker = nepseBrokerFee(buyVal);
      const buySebon = buyVal * 0.00015;
      const buyDp = 25;
      totalBuyCost = buyVal + buyBroker + buySebon + buyDp;

      const sellBroker = nepseBrokerFee(sellVal);
      const sellSebon = sellVal * 0.00015;
      const sellDp = 25;
      const grossGain = sellVal - sellBroker - sellSebon - sellDp - totalBuyCost;
      const cgtRate = longTerm ? 0.05 : 0.075;
      cgt = grossGain > 0 ? grossGain * cgtRate : 0;
      netReceivable = sellVal - sellBroker - sellSebon - sellDp - cgt;
      netProfit = netReceivable - totalBuyCost;
      breakEven = (totalBuyCost + sellBroker + sellSebon + sellDp) / qty;
      rows = [
        ["Buy Amount", buyVal],
        ["Buy Broker + SEBON + DP (रू 25)", buyBroker + buySebon + buyDp],
        ["Total Buy Cost (WACC: " + sym + (totalBuyCost / qty).toFixed(2) + ")", totalBuyCost],
        ["Sell Amount", sellVal],
        ["Sell Broker + SEBON + DP (रू 25)", -(sellBroker + sellSebon + sellDp)],
        [`Capital Gains Tax (${(cgtRate * 100).toFixed(1)}%)`, -cgt],
      ];
    } else {
      sym = "₹";
      const stt = (buyVal + sellVal) * 0.001; // 0.1% equity delivery STT both sides
      const exch = (buyVal + sellVal) * 0.0000307;
      const sebi = (buyVal + sellVal) * 0.000001;
      const stamp = buyVal * 0.00015;
      const dp = 15.93; // CDSL DP + GST on sell
      const gst = (exch + sebi) * 0.18;
      const charges = stt + exch + sebi + stamp + dp + gst;
      totalBuyCost = buyVal + buyVal * 0.001 + stamp;
      const grossGain = sellVal - buyVal - charges;
      const cgtRate = longTerm ? 0.125 : 0.20;
      cgt = grossGain > 0 ? grossGain * cgtRate : 0;
      netReceivable = sellVal - (charges - buyVal * 0.001 - stamp) - cgt;
      netProfit = grossGain - cgt;
      breakEven = (buyVal + charges) / qty;
      rows = [
        ["Buy Value", buyVal],
        ["Sell Value", sellVal],
        ["STT + Exchange + Stamp + DP + GST (₹0 delivery brokerage)", -charges],
        [`Est. Capital Gains Tax (${(cgtRate * 100).toFixed(1)}% ${longTerm ? "LTCG" : "STCG"})`, -cgt],
      ];
    }

    const roi = totalBuyCost > 0 ? (netProfit / totalBuyCost) * 100 : 0;
    const f = (n) => `${n < 0 ? "-" : ""}${sym}${Math.abs(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    resEl.innerHTML = `
      <div class="step-label"><span class="step-num">2</span> Net Profit &amp; Charges Breakdown</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin-bottom:12px;">
        <div style="padding:14px;border-radius:14px;background:${netProfit >= 0 ? "var(--green-bg)" : "var(--red-bg)"};">
          <div style="font-size:12px;font-weight:800;color:var(--muted);">NET ${netProfit >= 0 ? "PROFIT" : "LOSS"}</div>
          <div style="font-size:23px;font-weight:900;color:${netProfit >= 0 ? "var(--green-ink)" : "var(--red-ink)"};">${f(netProfit)}</div>
          <span class="badge ${netProfit >= 0 ? "ok" : "bad"}">${roi >= 0 ? "+" : ""}${roi.toFixed(2)}% ROI</span>
        </div>
        <div style="padding:14px;border-radius:14px;background:var(--bg);">
          <div style="font-size:12px;font-weight:800;color:var(--muted);">BREAK-EVEN PRICE</div>
          <div style="font-size:22px;font-weight:900;">${sym}${breakEven.toFixed(2)}</div>
          <div style="font-size:12px;color:var(--muted);">Per share to cover fees</div>
        </div>
        <div style="padding:14px;border-radius:14px;background:var(--bg);">
          <div style="font-size:12px;font-weight:800;color:var(--muted);">NET RECEIVABLE</div>
          <div style="font-size:21px;font-weight:900;">${f(netReceivable)}</div>
          <div style="font-size:12px;color:var(--muted);">After all fees &amp; CGT</div>
        </div>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:13.5px;">
        <tbody>
          ${rows.map(([k, v]) => `<tr><td style="padding:7px 8px;border-top:1px solid var(--soft);">${k}</td><td style="padding:7px 8px;border-top:1px solid var(--soft);text-align:right;font-weight:700;">${f(v)}</td></tr>`).join("")}
        </tbody>
      </table>
    `;
  }

  [qtyEl, buyEl, sellEl, holdEl].forEach((el) => el.addEventListener("input", compute));
  root.querySelectorAll(".tab-btn").forEach((b) =>
    b.addEventListener("click", () => {
      market = b.dataset.m;
      root.querySelectorAll(".tab-btn").forEach((x) => {
        const on = x.dataset.m === market;
        x.classList.toggle("active", on);
        x.setAttribute("aria-selected", String(on));
      });
      compute();
    })
  );
  compute();
}
