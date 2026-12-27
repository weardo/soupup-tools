export function renderSellerTool(root) {
  const PRESETS = {
    amazon: { label: "Amazon IN", ref: 11, closing: 25, ship: 65, gst: 18, ret: 12 },
    flipkart: { label: "Flipkart", ref: 12, closing: 20, ship: 68, gst: 18, ret: 15 },
    meesho: { label: "Meesho (0% Comm)", ref: 0, closing: 0, ship: 72, gst: 12, ret: 18 },
    etsy: { label: "Etsy Global", ref: 9.5, closing: 20, ship: 150, gst: 0, ret: 4 },
  };
  let plat = "amazon";

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>📊 Seller Profit Calculator</h1>
        <p class="tool-sub">Exact net profit after Amazon, Flipkart, Meesho or Etsy fees, GST &amp; returns</p>
      </div>
    </div>

    <div class="tool-split">
      <div class="tool-col">
        <div class="panel">
          <div class="step-label"><span class="step-num">1</span> Pick marketplace</div>
          <div class="chip-row" id="slPlats" role="group" aria-label="Marketplace presets" style="margin-bottom:14px;">
            ${Object.entries(PRESETS)
              .map(([k, p]) => `<button type="button" class="chip ${k === plat ? "active" : ""}" aria-pressed="${k === plat}" data-p="${k}">${p.label}</button>`)
              .join("")}
          </div>

          <div class="field-grid">
            <div class="field"><label for="slSell">Selling Price (₹)</label><input id="slSell" type="number" value="599" /></div>
            <div class="field"><label for="slCost">Product + Pack Cost (₹)</label><input id="slCost" type="number" value="220" /></div>
            <div class="field"><label for="slRef">Commission (%)</label><input id="slRef" type="number" step="0.5" value="11" /></div>
            <div class="field"><label for="slClose">Fixed / Closing Fee (₹)</label><input id="slClose" type="number" value="25" /></div>
            <div class="field"><label for="slShip">Shipping Fee (₹)</label><input id="slShip" type="number" value="65" /></div>
            <div class="field"><label for="slGst">Product GST (%)</label><input id="slGst" type="number" value="18" /></div>
            <div class="field"><label for="slRet">Return / RTO Rate (%)</label><input id="slRet" type="number" value="12" /></div>
          </div>
        </div>
      </div>

      <div class="tool-col tool-sticky">
        <div class="panel" id="slResult"></div>
      </div>
    </div>
  `;

  const sellEl = root.querySelector("#slSell");
  const costEl = root.querySelector("#slCost");
  const refEl = root.querySelector("#slRef");
  const closeEl = root.querySelector("#slClose");
  const shipEl = root.querySelector("#slShip");
  const gstEl = root.querySelector("#slGst");
  const retEl = root.querySelector("#slRet");
  const resEl = root.querySelector("#slResult");

  function compute() {
    const sell = Math.max(1, Number(sellEl.value) || 0);
    const cost = Math.max(0, Number(costEl.value) || 0);
    const refPct = Math.max(0, Number(refEl.value) || 0);
    const close = Math.max(0, Number(closeEl.value) || 0);
    const ship = Math.max(0, Number(shipEl.value) || 0);
    const gstPct = Math.max(0, Number(gstEl.value) || 0);
    const retPct = Math.max(0, Math.min(80, Number(retEl.value) || 0));

    const commission = (sell * refPct) / 100;
    const mktFees = commission + close + ship;
    const feeGst = mktFees * 0.18; // 18% GST on marketplace services
    const productGst = sell - sell / (1 + gstPct / 100);
    // Reverse shipping loss amortized across delivered orders
    const rtoDrainPerOrder = (retPct / 100) * (ship * 1.4);
    const netProfit = sell - cost - mktFees - feeGst - productGst - rtoDrainPerOrder;
    const margin = (netProfit / sell) * 100;
    const cls = netProfit > 0 ? "ok" : "bad";

    resEl.innerHTML = `
      <div class="step-label"><span class="step-num">2</span> Real Profit Per Order</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin-bottom:12px;">
        <div style="padding:14px;border-radius:14px;background:${netProfit > 0 ? "var(--green-bg)" : "var(--red-bg)"};">
          <div style="font-size:12px;font-weight:800;color:var(--muted);">NET PROFIT</div>
          <div style="font-size:26px;font-weight:900;color:${netProfit > 0 ? "var(--green-ink)" : "var(--red-ink)"};">₹${netProfit.toFixed(0)}</div>
          <span class="badge ${cls}">${margin.toFixed(1)}% margin</span>
        </div>
        <div style="padding:14px;border-radius:14px;background:var(--bg);">
          <div style="font-size:12px;font-weight:800;color:var(--muted);">MARKETPLACE FEES</div>
          <div style="font-size:22px;font-weight:900;">₹${(mktFees + feeGst).toFixed(0)}</div>
          <div style="font-size:12px;color:var(--muted);">Incl. 18% fee GST</div>
        </div>
        <div style="padding:14px;border-radius:14px;background:var(--bg);">
          <div style="font-size:12px;font-weight:800;color:var(--muted);">TAX + RETURNS</div>
          <div style="font-size:22px;font-weight:900;">₹${(productGst + rtoDrainPerOrder).toFixed(0)}</div>
          <div style="font-size:12px;color:var(--muted);">GST ₹${productGst.toFixed(0)} · RTO ₹${rtoDrainPerOrder.toFixed(0)}</div>
        </div>
      </div>
    `;
  }

  root.querySelectorAll("#slPlats .chip").forEach((b) =>
    b.addEventListener("click", () => {
      root.querySelectorAll("#slPlats .chip").forEach((x) => {
        x.classList.remove("active");
        x.setAttribute("aria-pressed", "false");
      });
      b.classList.add("active");
      b.setAttribute("aria-pressed", "true");
      plat = b.dataset.p;
      const p = PRESETS[plat];
      refEl.value = p.ref;
      closeEl.value = p.closing;
      shipEl.value = p.ship;
      gstEl.value = p.gst;
      retEl.value = p.ret;
      compute();
    })
  );

  [sellEl, costEl, refEl, closeEl, shipEl, gstEl, retEl].forEach((el) => el.addEventListener("input", compute));
  compute();
}
