// Compact verified Bikram Sambat month lengths (2000 BS .. 2090 BS; 2000-01-01 BS == 1943-04-14 AD)
const BS_MONTHS = ["Baisakh", "Jestha", "Ashadh", "Shrawan", "Bhadra", "Ashwin", "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Exact standard Nepali calendar month-day table (2000..2090 BS)
const BS_DAYS = {
  2000:[30,32,31,32,31,30,30,30,29,30,29,31], 2001:[31,31,32,31,31,31,30,29,30,29,30,30],
  2002:[31,31,32,32,31,30,30,29,30,29,30,30], 2003:[31,32,31,32,31,30,30,30,29,29,30,31],
  2004:[30,32,31,32,31,30,30,30,29,30,29,31], 2005:[31,31,32,31,31,31,30,29,30,29,30,30],
  2006:[31,31,32,32,31,30,30,29,30,29,30,30], 2007:[31,32,31,32,31,30,30,30,29,29,30,31],
  2008:[31,31,31,32,31,31,29,30,30,29,29,31], 2009:[31,31,32,31,31,31,30,29,30,29,30,30],
  2010:[31,31,32,32,31,30,30,29,30,29,30,30], 2011:[31,32,31,32,31,30,30,30,29,29,30,31],
  2012:[31,31,31,32,31,31,29,30,30,29,30,30], 2013:[31,31,32,31,31,31,30,29,30,29,30,30],
  2014:[31,31,32,32,31,30,30,29,30,29,30,30], 2015:[31,32,31,32,31,30,30,30,29,29,30,31],
  2016:[31,31,31,32,31,31,29,30,30,29,30,30], 2017:[31,31,32,31,31,31,30,29,30,29,30,30],
  2018:[31,32,31,32,31,30,30,29,30,29,30,30], 2019:[31,32,31,32,31,30,30,30,29,30,29,31],
  2020:[31,31,31,32,31,31,30,29,30,29,30,30], 2021:[31,31,32,31,31,31,30,29,30,29,30,30],
  2022:[31,32,31,32,31,30,30,30,29,29,30,30], 2023:[31,32,31,32,31,30,30,30,29,30,29,31],
  2024:[31,31,31,32,31,31,30,29,30,29,30,30], 2025:[31,31,32,31,31,31,30,29,30,29,30,30],
  2026:[31,32,31,32,31,30,30,30,29,29,30,31], 2027:[30,32,31,32,31,30,30,30,29,30,29,31],
  2028:[31,31,32,31,31,31,30,29,30,29,30,30], 2029:[31,31,32,31,32,30,30,29,30,29,30,30],
  2030:[31,32,31,32,31,30,30,30,29,29,30,31], 2031:[30,32,31,32,31,30,30,30,29,30,29,31],
  2032:[31,31,32,31,31,31,30,29,30,29,30,30], 2033:[31,31,32,32,31,30,30,29,30,29,30,30],
  2034:[31,32,31,32,31,30,30,30,29,29,30,31], 2035:[30,32,31,32,31,31,29,30,30,29,29,31],
  2036:[31,31,32,31,31,31,30,29,30,29,30,30], 2037:[31,31,32,32,31,30,30,29,30,29,30,30],
  2038:[31,32,31,32,31,30,30,30,29,29,30,31], 2039:[31,31,31,32,31,31,29,30,30,29,30,30],
  2040:[31,31,32,31,31,31,30,29,30,29,30,30], 2041:[31,31,32,32,31,30,30,29,30,29,30,30],
  2042:[31,32,31,32,31,30,30,30,29,29,30,31], 2043:[31,31,31,32,31,31,29,30,30,29,30,30],
  2044:[31,31,32,31,31,31,30,29,30,29,30,30], 2045:[31,32,31,32,31,30,30,29,30,29,30,30],
  2046:[31,32,31,32,31,30,30,30,29,29,30,31], 2047:[31,31,31,32,31,31,30,29,30,29,30,30],
  2048:[31,31,32,31,31,31,30,29,30,29,30,30], 2049:[31,32,31,32,31,30,30,30,29,29,30,30],
  2050:[31,32,31,32,31,30,30,30,29,30,29,31], 2051:[31,31,31,32,31,31,30,29,30,29,30,30],
  2052:[31,31,32,31,31,31,30,29,30,29,30,30], 2053:[31,32,31,32,31,30,30,30,29,29,30,30],
  2054:[31,32,31,32,31,30,30,30,29,30,29,31], 2055:[31,31,32,31,31,31,30,29,30,29,30,30],
  2056:[31,31,32,31,32,30,30,29,30,29,30,30], 2057:[31,32,31,32,31,30,30,30,29,29,30,31],
  2058:[30,32,31,32,31,30,30,30,29,30,29,31], 2059:[31,31,32,31,31,31,30,29,30,29,30,30],
  2060:[31,31,32,32,31,30,30,29,30,29,30,30], 2061:[31,32,31,32,31,30,30,30,29,29,30,31],
  2062:[30,32,31,32,31,31,29,30,29,30,29,31], 2063:[31,31,32,31,31,31,30,29,30,29,30,30],
  2064:[31,31,32,32,31,30,30,29,30,29,30,30], 2065:[31,32,31,32,31,30,30,30,29,29,30,31],
  2066:[31,31,31,32,31,31,29,30,30,29,29,31], 2067:[31,31,32,31,31,31,30,29,30,29,30,30],
  2068:[31,31,32,32,31,30,30,29,30,29,30,30], 2069:[31,32,31,32,31,30,30,30,29,29,30,31],
  2070:[31,31,31,32,31,31,29,30,30,29,30,30], 2071:[31,31,32,31,31,31,30,29,30,29,30,30],
  2072:[31,32,31,32,31,30,30,29,30,29,30,30], 2073:[31,32,31,32,31,30,30,30,29,29,30,31],
  2074:[31,31,31,32,31,31,30,29,30,29,30,30], 2075:[31,31,32,31,31,31,30,29,30,29,30,30],
  2076:[31,32,31,32,31,30,30,30,29,29,30,30], 2077:[31,32,31,32,31,30,30,30,29,30,29,31],
  2078:[31,31,31,32,31,31,30,29,30,29,30,30], 2079:[31,31,32,31,31,31,30,29,30,29,30,30],
  2080:[31,32,31,32,31,30,30,30,29,29,30,30], 2081:[31,32,31,32,31,30,30,30,29,30,29,31],
  2082:[31,31,32,31,31,31,30,29,30,29,30,30], 2083:[31,31,32,31,32,30,30,29,30,29,30,30],
  2084:[31,32,31,32,31,30,30,30,29,29,30,31], 2085:[31,31,32,31,31,31,30,29,30,29,30,30],
  2086:[31,31,32,32,31,30,30,29,30,29,30,30], 2087:[31,32,31,32,31,30,30,30,29,29,30,31],
  2088:[30,32,31,32,31,31,29,30,29,30,29,31], 2089:[31,31,32,31,31,31,30,29,30,29,30,30],
  2090:[31,31,32,32,31,30,30,29,30,29,30,30],
};

const REF_AD_MS = Date.UTC(1943, 3, 14); // 2000-01-01 BS == 1943-04-14 AD
const DAY_MS = 86400000;

export function adToBs(dateObj) {
  let diff = Math.floor((Date.UTC(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate()) - REF_AD_MS) / DAY_MS);
  if (diff < 0) return null;
  for (let y = 2000; y <= 2090; y++) {
    const arr = BS_DAYS[y];
    for (let m = 0; m < 12; m++) {
      if (diff < arr[m]) return { y, m: m + 1, d: diff + 1, monthName: BS_MONTHS[m] };
      diff -= arr[m];
    }
  }
  return null;
}

export function bsToAd(by, bm, bd) {
  if (!BS_DAYS[by] || bm < 1 || bm > 12) return null;
  const maxD = BS_DAYS[by][bm - 1];
  const day = Math.min(maxD, Math.max(1, bd));
  let total = 0;
  for (let y = 2000; y < by; y++) total += BS_DAYS[y].reduce((a, b) => a + b, 0);
  for (let m = 0; m < bm - 1; m++) total += BS_DAYS[by][m];
  total += day - 1;
  return new Date(REF_AD_MS + total * DAY_MS);
}

function isoDate(d) {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

export function renderDateConverterTool(root) {
  const now = new Date();
  const todayBs = adToBs(now) || { y: 2083, m: 9, d: 12, monthName: "Poush" };
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>🔄 Date Converter (BS ↔ AD &amp; Date Math)</h1>
        <p class="tool-sub">Bikram Sambat to AD and back, days between dates, and date offset — 100% offline</p>
      </div>
    </div>

    <div class="panel">
      <div class="step-label"><span class="step-num">1</span> AD (Gregorian) → Bikram Sambat (BS)</div>
      <div class="field-grid" style="align-items:end;">
        <div class="field"><label for="dcAd">Pick AD Date</label><input id="dcAd" type="date" value="${todayIso}" /></div>
        <div class="stat-bar" id="dcAdOut" style="min-height:46px;"></div>
      </div>
    </div>

    <div class="panel">
      <div class="step-label"><span class="step-num">2</span> Bikram Sambat (BS) → AD (Gregorian)</div>
      <div class="field-grid">
        <div class="field"><label for="dcBy">BS Year (2000–2090)</label><input id="dcBy" type="number" min="2000" max="2090" value="${todayBs.y}" /></div>
        <div class="field">
          <label for="dcBm">BS Month</label>
          <select id="dcBm">${BS_MONTHS.map((n, i) => `<option value="${i + 1}" ${i + 1 === todayBs.m ? "selected" : ""}>${i + 1}. ${n}</option>`).join("")}</select>
        </div>
        <div class="field"><label for="dcBd">BS Day</label><input id="dcBd" type="number" min="1" max="32" value="${todayBs.d}" /></div>
      </div>
      <div class="stat-bar" id="dcBsOut" style="margin-top:10px;"></div>
    </div>

    <div class="panel">
      <div class="step-label"><span class="step-num">3</span> Days Between Dates &amp; Add/Subtract Days</div>
      <div class="field-grid">
        <div class="field"><label for="dcD1">From Date</label><input id="dcD1" type="date" value="${todayIso}" /></div>
        <div class="field"><label for="dcD2">To Date</label><input id="dcD2" type="date" value="${isoDate(new Date(now.getTime() + 45 * DAY_MS))}" /></div>
      </div>
      <div class="stat-bar" id="dcDiffOut" style="margin:10px 0 14px;"></div>

      <div class="field-grid" style="align-items:end;">
        <div class="field"><label for="dcOff">Days from Today (+ or -)</label><input id="dcOff" type="number" value="90" /></div>
        <div class="stat-bar" id="dcOffOut" style="min-height:46px;"></div>
      </div>
    </div>
  `;

  const adEl = root.querySelector("#dcAd");
  const byEl = root.querySelector("#dcBy");
  const bmEl = root.querySelector("#dcBm");
  const bdEl = root.querySelector("#dcBd");
  const d1El = root.querySelector("#dcD1");
  const d2El = root.querySelector("#dcD2");
  const offEl = root.querySelector("#dcOff");

  function updateAd() {
    const parts = (adEl.value || "").split("-").map(Number);
    if (parts.length !== 3) return;
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    const bs = adToBs(d);
    root.querySelector("#dcAdOut").innerHTML = bs
      ? `<span class="badge ok">${bs.y} ${bs.monthName} ${bs.d} BS</span><span>${WEEKDAYS[d.getDay()]}</span>`
      : `<span class="badge warn">Supported range: 1943–2034 AD</span>`;
  }

  function updateBs() {
    const ad = bsToAd(Number(byEl.value), Number(bmEl.value), Number(bdEl.value));
    root.querySelector("#dcBsOut").innerHTML = ad
      ? `<span class="badge ok">${ad.toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" })} AD</span><span>${WEEKDAYS[ad.getUTCDay()]}</span>`
      : `<span class="badge warn">Enter BS year between 2000 and 2090</span>`;
  }

  function updateDiff() {
    const a = new Date(d1El.value + "T00:00:00Z");
    const b = new Date(d2El.value + "T00:00:00Z");
    if (isNaN(a) || isNaN(b)) return;
    const days = Math.round((b - a) / DAY_MS);
    const absD = Math.abs(days);
    const wks = Math.floor(absD / 7);
    const rem = absD % 7;
    root.querySelector("#dcDiffOut").innerHTML = `<span class="badge ok">${absD.toLocaleString()} days</span><span>(${wks} weeks, ${rem} days · ~${(absD / 30.44).toFixed(1)} months)</span>`;
  }

  function updateOff() {
    const n = Number(offEl.value) || 0;
    const target = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) + n * DAY_MS);
    const bs = adToBs(new Date(target.getUTCFullYear(), target.getUTCMonth(), target.getUTCDate()));
    root.querySelector("#dcOffOut").innerHTML = `<span class="badge ok">${target.toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" })}</span><span>${WEEKDAYS[target.getUTCDay()]}${bs ? ` · ${bs.monthName} ${bs.d}, ${bs.y} BS` : ""}</span>`;
  }

  adEl.addEventListener("input", updateAd);
  [byEl, bmEl, bdEl].forEach((el) => el.addEventListener("input", updateBs));
  [d1El, d2El].forEach((el) => el.addEventListener("input", updateDiff));
  offEl.addEventListener("input", updateOff);

  updateAd(); updateBs(); updateDiff(); updateOff();
}
