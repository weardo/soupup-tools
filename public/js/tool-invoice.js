import { downloadBlob, showToast } from "./app.js";

const STORE_KEY = "soupup_invoice_profile_v1";

export function renderInvoiceTool(root) {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORE_KEY) || "{}"); } catch {}

  let items = [{ desc: "Product / Service", qty: 1, rate: 500 }];
  const invNo = `INV-${Date.now().toString().slice(-6)}`;

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>🧾 Instant Bill &amp; GST Invoice</h1>
        <p class="tool-sub">Live bill preview with scannable UPI QR &amp; WhatsApp summary — zero login</p>
      </div>
    </div>

    <div class="tool-split">
      <div class="tool-col">
        <div class="panel">
          <div class="step-label"><span class="step-num">1</span> Your Shop / Freelance Info (saved on phone)</div>
          <div class="field-grid">
            <div class="field"><label for="invBiz">Business / Your Name</label><input id="invBiz" type="text" placeholder="e.g. Sharma Bakers" value="${(saved.biz || "").replace(/"/g, "&quot;")}" /></div>
            <div class="field"><label for="invUpi">UPI ID (adds QR on bill)</label><input id="invUpi" type="text" placeholder="shop@oksbi (optional)" value="${(saved.upi || "").replace(/"/g, "&quot;")}" /></div>
            <div class="field"><label for="invGstin">GSTIN (optional)</label><input id="invGstin" type="text" placeholder="27AAA..." value="${(saved.gstin || "").replace(/"/g, "&quot;")}" /></div>
            <div class="field"><label for="invCust">Customer Name</label><input id="invCust" type="text" placeholder="Customer name" /></div>
          </div>
        </div>

        <div class="panel">
          <div class="step-label"><span class="step-num">2</span> Items &amp; Tax</div>
          <div id="invItems" style="display:flex;flex-direction:column;gap:8px;margin-bottom:10px;"></div>
          <div class="btn-row">
            <button type="button" class="chip" id="invAddBtn">+ Add Item</button>
            <div class="field" style="min-width:140px;flex:0 0 auto;">
              <select id="invGst" aria-label="GST rate">
                <option value="0">No GST (0%)</option>
                <option value="5">GST 5%</option>
                <option value="12">GST 12%</option>
                <option value="18" selected>GST 18%</option>
                <option value="28">GST 28%</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div class="tool-col tool-sticky">
        <div class="panel">
          <div class="step-label"><span class="step-num">3</span> Live Invoice Preview</div>
          <div id="invPaper" style="background:#fff;border:1.5px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;"></div>
          <div class="btn-row">
            <button type="button" class="btn btn-save" id="invPdfBtn">↓ Download PDF Invoice</button>
            <button type="button" class="btn btn-primary" id="invWaBtn">📋 Copy WhatsApp Bill</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const bizEl = root.querySelector("#invBiz");
  const upiEl = root.querySelector("#invUpi");
  const gstinEl = root.querySelector("#invGstin");
  const custEl = root.querySelector("#invCust");
  const gstEl = root.querySelector("#invGst");
  const itemsWrap = root.querySelector("#invItems");
  const paperEl = root.querySelector("#invPaper");

  function esc(s) {
    return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function persistProfile() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        biz: bizEl.value.trim(),
        upi: upiEl.value.trim(),
        gstin: gstinEl.value.trim(),
      }));
    } catch {}
  }

  function calc() {
    const sub = items.reduce((s, it) => s + (Number(it.qty) || 0) * (Number(it.rate) || 0), 0);
    const gstPct = Number(gstEl.value) || 0;
    const tax = (sub * gstPct) / 100;
    const total = sub + tax;
    return { sub, gstPct, tax, total };
  }

  function renderPreview() {
    const { sub, gstPct, tax, total } = calc();
    const biz = bizEl.value.trim() || "My Business";
    const cust = custEl.value.trim() || "Walk-in Customer";
    const gstin = gstinEl.value.trim();
    const upi = upiEl.value.trim();
    const dateStr = new Date().toLocaleDateString("en-IN");

    let qrHtml = "";
    if (upi && window.qrcode) {
      const upiUri = `upi://pay?pa=${encodeURIComponent(upi)}&pn=${encodeURIComponent(biz)}&am=${total.toFixed(2)}&cu=INR`;
      const qr = window.qrcode(0, "M");
      qr.addData(upiUri);
      qr.make();
      const n = qr.getModuleCount();
      let rects = "";
      for (let r = 0; r < n; r++)
        for (let c = 0; c < n; c++)
          if (qr.isDark(r, c)) rects += `<rect x="${c + 2}" y="${r + 2}" width="1" height="1"/>`;
      qrHtml = `<div style="display:flex;align-items:center;gap:10px;margin-top:10px;padding-top:10px;border-top:1px dashed var(--border);">
        <svg viewBox="0 0 ${n + 4} ${n + 4}" width="64" height="64" style="border:1px solid var(--soft);border-radius:6px;flex-shrink:0;"><rect width="${n + 4}" height="${n + 4}" fill="#fff"/><g fill="#0F172A">${rects}</g></svg>
        <div style="font-size:12px;"><strong>Scan to pay ₹${total.toFixed(2)}</strong><div style="color:var(--muted);">UPI: ${esc(upi)}</div></div>
      </div>`;
    }

    paperEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:10px;">
        <div>
          <div style="font-size:17px;font-weight:800;">${esc(biz)}</div>
          ${gstin ? `<div style="font-size:11.5px;color:var(--muted);">GSTIN: ${esc(gstin)}</div>` : ""}
          <div style="font-size:12.5px;margin-top:4px;">Bill To: <strong>${esc(cust)}</strong></div>
        </div>
        <div style="text-align:right;font-size:12px;">
          <div style="font-weight:800;color:var(--primary);">${invNo}</div>
          <div style="color:var(--muted);">${dateStr}</div>
        </div>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:10px;">
        <thead><tr style="background:var(--bg);text-align:left;"><th style="padding:6px 8px;">Item</th><th style="padding:6px 8px;">Qty</th><th style="padding:6px 8px;text-align:right;">Amount</th></tr></thead>
        <tbody>
          ${items.map((it) => `<tr><td style="padding:6px 8px;border-bottom:1px solid var(--soft);">${esc(it.desc || "Item")}</td><td style="padding:6px 8px;border-bottom:1px solid var(--soft);">${it.qty || 0}</td><td style="padding:6px 8px;border-bottom:1px solid var(--soft);text-align:right;">₹${((it.qty || 0) * (it.rate || 0)).toFixed(2)}</td></tr>`).join("")}
        </tbody>
      </table>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:3px;font-size:13px;">
        <div>Subtotal: ₹${sub.toFixed(2)}</div>
        ${gstPct > 0 ? `<div style="color:var(--muted);">CGST (${gstPct / 2}%) + SGST (${gstPct / 2}%): ₹${tax.toFixed(2)}</div>` : ""}
        <div style="font-size:16px;font-weight:900;color:var(--green);">Total: ₹${total.toFixed(2)}</div>
      </div>
      ${qrHtml}
    `;
  }

  [bizEl, upiEl, gstinEl, custEl, gstEl].forEach((el) =>
    el.addEventListener("input", () => {
      persistProfile();
      renderPreview();
    })
  );

  function renderItems() {
    itemsWrap.innerHTML = items
      .map(
        (it, i) => `
        <div class="inv-item-row">
          <input class="inv-desc" id="invDesc_${i}" name="invDesc_${i}" type="text" value="${it.desc.replace(/"/g, "&quot;")}" placeholder="Item name" aria-label="Item ${i + 1} name" data-f="desc" data-i="${i}" />
          <input id="invQty_${i}" name="invQty_${i}" type="number" min="1" value="${it.qty}" placeholder="Qty" aria-label="Item ${i + 1} quantity" data-f="qty" data-i="${i}" />
          <input id="invRate_${i}" name="invRate_${i}" type="number" min="0" value="${it.rate}" placeholder="Price ₹" aria-label="Item ${i + 1} price" data-f="rate" data-i="${i}" />
          <button type="button" class="chip" style="min-height:44px;width:44px;padding:0;justify-content:center;" data-rm="${i}" aria-label="Remove item ${i + 1}">✕</button>
        </div>`
      )
      .join("");
    itemsWrap.querySelectorAll("input").forEach((inp) =>
      inp.addEventListener("input", () => {
        const i = Number(inp.dataset.i);
        items[i][inp.dataset.f] = inp.dataset.f === "desc" ? inp.value : Number(inp.value);
        renderPreview();
      })
    );
    itemsWrap.querySelectorAll("[data-rm]").forEach((btn) =>
      btn.addEventListener("click", () => {
        if (items.length > 1) {
          items.splice(Number(btn.dataset.rm), 1);
          renderItems();
        }
      })
    );
    renderPreview();
  }

  root.querySelector("#invAddBtn").addEventListener("click", () => {
    items.push({ desc: "", qty: 1, rate: 0 });
    renderItems();
  });

  root.querySelector("#invWaBtn").addEventListener("click", () => {
    const { sub, gstPct, tax, total } = calc();
    const biz = bizEl.value.trim() || "Invoice";
    const cust = custEl.value.trim();
    const upi = upiEl.value.trim();
    const lines = [
      `*${biz}* — Bill (${invNo})`,
      cust ? `Customer: ${cust}` : "",
      `Date: ${new Date().toLocaleDateString("en-IN")}`,
      "---",
      ...items.map((it) => `• ${it.desc || "Item"} × ${it.qty} = ₹${((it.qty || 0) * (it.rate || 0)).toFixed(2)}`),
      "---",
      gstPct ? `Subtotal: ₹${sub.toFixed(2)}\nGST (${gstPct}%): ₹${tax.toFixed(2)}` : "",
      `*Total Payable: ₹${total.toFixed(2)}*`,
      upi ? `Pay via UPI: ${upi}` : "",
    ].filter(Boolean);
    navigator.clipboard.writeText(lines.join("\n"));
    showToast("Copied WhatsApp bill text!");
  });

  root.querySelector("#invPdfBtn").addEventListener("click", async () => {
    persistProfile();
    const { sub, gstPct, tax, total } = calc();
    const { PDFDocument, StandardFonts, rgb } = window.PDFLib;
    const pdf = await PDFDocument.create();
    const page = pdf.addPage([595, 842]);
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

    const biz = bizEl.value.trim() || "My Business";
    const cust = custEl.value.trim() || "Walk-in Customer";
    const gstin = gstinEl.value.trim();
    const upi = upiEl.value.trim();
    const dateStr = new Date().toLocaleDateString("en-IN");

    let y = 785;
    page.drawText(biz, { x: 48, y, size: 22, font: bold, color: rgb(0.06, 0.09, 0.16) });
    page.drawText(`INVOICE ${invNo}`, { x: 400, y, size: 14, font: bold, color: rgb(0.15, 0.39, 0.92) });
    y -= 20;
    if (gstin) page.drawText(`GSTIN: ${gstin}`, { x: 48, y, size: 10, font, color: rgb(0.3, 0.35, 0.42) });
    page.drawText(`Date: ${dateStr}`, { x: 400, y, size: 10, font, color: rgb(0.3, 0.35, 0.42) });
    y -= 28;
    page.drawText(`Bill To: ${cust}`, { x: 48, y, size: 12, font: bold });
    y -= 26;

    page.drawRectangle({ x: 48, y: y - 6, width: 499, height: 24, color: rgb(0.94, 0.96, 0.98) });
    page.drawText("Item", { x: 56, y: y + 2, size: 11, font: bold });
    page.drawText("Qty", { x: 340, y: y + 2, size: 11, font: bold });
    page.drawText("Rate", { x: 400, y: y + 2, size: 11, font: bold });
    page.drawText("Amount", { x: 475, y: y + 2, size: 11, font: bold });
    y -= 26;

    for (const it of items) {
      const amt = (Number(it.qty) || 0) * (Number(it.rate) || 0);
      page.drawText(String(it.desc || "Item").slice(0, 44), { x: 56, y, size: 11, font });
      page.drawText(String(it.qty || 0), { x: 342, y, size: 11, font });
      page.drawText(`Rs.${(Number(it.rate) || 0).toFixed(2)}`, { x: 396, y, size: 11, font });
      page.drawText(`Rs.${amt.toFixed(2)}`, { x: 470, y, size: 11, font });
      y -= 22;
    }

    y -= 14;
    page.drawLine({ start: { x: 340, y: y + 10 }, end: { x: 547, y: y + 10 }, thickness: 1, color: rgb(0.8, 0.84, 0.88) });
    page.drawText(`Subtotal: Rs.${sub.toFixed(2)}`, { x: 380, y: y - 8, size: 11, font });
    if (gstPct > 0) {
      y -= 18;
      page.drawText(`CGST (${gstPct / 2}%) + SGST (${gstPct / 2}%): Rs.${tax.toFixed(2)}`, { x: 340, y: y - 8, size: 10, font });
    }
    y -= 26;
    page.drawText(`TOTAL: Rs.${total.toFixed(2)}`, { x: 380, y: y - 8, size: 15, font: bold, color: rgb(0.02, 0.59, 0.41) });

    if (upi && window.qrcode) {
      const upiUri = `upi://pay?pa=${encodeURIComponent(upi)}&pn=${encodeURIComponent(biz)}&am=${total.toFixed(2)}&cu=INR`;
      const qr = window.qrcode(0, "M");
      qr.addData(upiUri);
      qr.make();
      const n = qr.getModuleCount();
      const qCanvas = document.createElement("canvas");
      qCanvas.width = 200;
      qCanvas.height = 200;
      const qctx = qCanvas.getContext("2d");
      qctx.fillStyle = "#fff";
      qctx.fillRect(0, 0, 200, 200);
      qctx.fillStyle = "#000";
      const cell = 180 / n;
      for (let r = 0; r < n; r++)
        for (let c = 0; c < n; c++)
          if (qr.isDark(r, c)) qctx.fillRect(10 + c * cell, 10 + r * cell, Math.ceil(cell), Math.ceil(cell));
      const pngBlob = await new Promise((r) => qCanvas.toBlob(r, "image/png"));
      const qrImg = await pdf.embedPng(await pngBlob.arrayBuffer());
      page.drawImage(qrImg, { x: 48, y: Math.max(80, y - 120), width: 110, height: 110 });
      page.drawText(`Scan to pay Rs.${total.toFixed(2)}`, { x: 48, y: Math.max(66, y - 134), size: 9.5, font: bold });
      page.drawText(`UPI: ${upi}`, { x: 48, y: Math.max(54, y - 146), size: 9, font });
    }

    const bytes = await pdf.save();
    downloadBlob(new Blob([bytes], { type: "application/pdf" }), `${invNo}.pdf`);
    showToast(`Saved ${invNo}.pdf!`);
  });

  renderItems();
}
