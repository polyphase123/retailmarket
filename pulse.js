/* ==========================================================================
   RetailMarket PH — Market pulse view (v4)
   Monthly retail market statistics (PEMC MRMS), roadmap status, and the
   latest captive rate update. Depends on RMApp (app.js), RETAIL_MARKET_INSIGHTS
   (insights_data.js) and RETAIL_MARKET_CHANGES (changes.js).
   ========================================================================== */
(function () {
  "use strict";
  const I = window.RETAIL_MARKET_INSIGHTS || {};
  const P = I.pulse || {};
  const CH = window.RETAIL_MARKET_CHANGES || null;
  let A = null;
  let prog = "crem";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => (A ? A.escapeHtml(s) : String(s ?? ""));
  const fmt = (n, dp = 0) => Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: dp, maximumFractionDigits: dp });
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function delta(now, prev, unit = "") {
    if (prev === undefined || prev === null) return "";
    const d = now - prev;
    if (!d) return `<span class="pl-d flat">no change</span>`;
    const pct = prev ? ` (${d > 0 ? "+" : ""}${((d / prev) * 100).toFixed(1)}%)` : "";
    return `<span class="pl-d ${d > 0 ? "up" : "down"}">${d > 0 ? "+" : "−"}${fmt(Math.abs(d))}${unit}${pct}</span>`;
  }

  /* ---------- small SVG charts ---------- */
  function lineChart(series, opts = {}) {
    const W = 360, H = 150, L = 34, R = 8, T = 10, B = 22;
    const all = series.flatMap((s) => s.values);
    let lo = Math.min(...all), hi = Math.max(...all);
    const pad = (hi - lo) * 0.15 || 1; lo = Math.max(0, lo - pad); hi += pad;
    const x = (i) => L + (i * (W - L - R)) / 11;
    const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
    const ticks = [lo, (lo + hi) / 2, hi];
    const grid = ticks.map((t) => `<line x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}" class="pl-grid"/><text x="${L - 5}" y="${y(t) + 3}" class="pl-ax" text-anchor="end">${fmt(t)}</text>`).join("");
    const xl = MON.map((m, i) => (i % 2 === 0 ? `<text x="${x(i)}" y="${H - 6}" class="pl-ax" text-anchor="middle">${m}</text>` : "")).join("");
    const lines = series.map((s) => {
      const pts = s.values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
      const last = s.values.length - 1;
      return `<polyline points="${pts}" class="pl-line ${s.cls}" fill="none"/>` +
        (s.label ? `<circle cx="${x(last)}" cy="${y(s.values[last])}" r="3.2" class="pl-dot ${s.cls}"/><text x="${Math.min(x(last) + 5, W - R - 2)}" y="${y(s.values[last]) - 6}" class="pl-lab ${s.cls}" text-anchor="${last > 9 ? "end" : "start"}">${esc(s.label)}</text>` : "");
    }).join("");
    return `<svg viewBox="0 0 ${W} ${H}" class="pl-svg" role="img" aria-label="${esc(opts.aria || "")}">${grid}${xl}${lines}</svg>`;
  }

  function barChart(actual, projected, aria) {
    const W = 360, H = 140, L = 26, R = 6, T = 10, B = 22;
    const hi = Math.max(...actual, ...projected) * 1.1;
    const bw = (W - L - R) / 12;
    const y = (v) => T + (1 - v / hi) * (H - T - B);
    let out = [0, Math.round(hi / 2), Math.round(hi)].map((t) => `<line x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}" class="pl-grid"/><text x="${L - 4}" y="${y(t) + 3}" class="pl-ax" text-anchor="end">${t}</text>`).join("");
    for (let i = 0; i < 12; i++) {
      const x0 = L + i * bw;
      if (projected[i] !== undefined) out += `<rect x="${x0 + bw * 0.12}" y="${y(projected[i])}" width="${bw * 0.76}" height="${H - B - y(projected[i])}" class="pl-bar proj" rx="2"><title>${MON[i]} projected: ${projected[i]}</title></rect>`;
      if (actual[i] !== undefined) out += `<rect x="${x0 + bw * 0.28}" y="${y(actual[i])}" width="${bw * 0.44}" height="${H - B - y(actual[i])}" class="pl-bar act" rx="2"><title>${MON[i]} actual: ${actual[i]}</title></rect>`;
      if (i % 2 === 0) out += `<text x="${x0 + bw / 2}" y="${H - 6}" class="pl-ax" text-anchor="middle">${MON[i]}</text>`;
    }
    return `<svg viewBox="0 0 ${W} ${H}" class="pl-svg" role="img" aria-label="${esc(aria)}">${out}</svg>`;
  }

  /* ---------- sections ---------- */
  function roadmapCard() {
    const start = new Date(2026, 5, 26);
    const days = Math.max(0, Math.floor((Date.now() - start) / 864e5));
    const steps = (I.roadmap?.path || []);
    return `
      <div class="pl-card pl-road">
        <div class="pl-h">Where the roadmap stands</div>
        <div class="pl-road-track">
          ${steps.map((s, i) => `<div class="pl-stop ${i === 0 ? "now" : ""}"><i></i><b>${esc(s.label)}</b><span>${esc(s.year)}</span></div>`).join("")}
        </div>
        <div class="pl-road-text">The <b>100 kW</b> threshold has been in force for <b>${fmt(days)} days</b> (since 26 Jun 2026). PEMC counted <b>135</b> registered end-users at 100–499 kW in August, up from 104 a month earlier. The next step is <b>50 kW in 2027</b>; ${fmt(A.RD.summary?.captive_pipeline?.phase_5_potential_50_99kw || 0)} end-users at 50–99 kW (${fmt(A.RD.summary?.captive_pipeline?.phase_5_demand_mw || 0, 2)} MW) would become eligible.</div>
        <button class="pl-link" data-open="roadmap">Open the threshold simulator →</button>
      </div>`;
  }

  function priceCard() {
    const cm = A.RD.market_prices?.captive_market || {};
    const cap = cm.national_captive_wap;
    const crem = A.MARKET_WAP.crem, geop = A.MARKET_WAP.geop;
    if (!cap) return "";
    const rows = [
      ["Captive average (URR)", cap, "cap"],
      ["Retail (CREM) WAP", crem, "crem"],
      ["Green (GEOP) WAP", geop, "geop"],
      ["WESM spot (GWAP)", A.MARKET_WAP.wesm, "wesm"],
    ];
    const hi = Math.max(...rows.map((r) => r[1])) * 1.05;
    return `
      <div class="pl-card">
        <div class="pl-h">Generation price ladder <small>₱/kWh</small></div>
        ${rows.map(([l, v, c]) => `<div class="pl-ladder"><span>${l}</span><div class="pl-lbar"><i class="${c}" style="width:${(v / hi) * 100}%"></i></div><b>₱${v.toFixed(4)}</b></div>`).join("")}
        <div class="pl-note">The average retail (CREM) price is <b>₱${(cap - crem).toFixed(4)}/kWh</b> below the captive average. Captive average: kWh-weighted basic generation cost from each utility's newest usable URR filing (${esc((cm.period || "").replace(/^URR filings \(|;.*$/g, ""))}). Retail and spot prices are the ERC and IEMOP figures for ${esc(A.REPORT_LABEL)} or the latest month reported. Generation only; wires charges and taxes apply either way.</div>
      </div>`;
  }

  function ratesCard() {
    if (!CH?.applied || !CH.rate_changes?.length) return "";
    const up = CH.rate_changes.filter((c) => c.delta > 0).length;
    const down = CH.rate_changes.filter((c) => c.delta < 0).length;
    const top = CH.rate_changes.slice(0, 6);
    const dus = new Map((A.RD.dus || []).map((d) => [d.acronym, d]));
    return `
      <div class="pl-card">
        <div class="pl-h">Captive rates updated ${esc(CH.generated)}</div>
        <div class="pl-note" style="margin-top:0">${CH.rate_changes.length} utilities now use their newest URR filing: ${up} went up, ${down} went down. Largest moves:</div>
        <div class="pl-moves">
          ${top.map((c) => { const du = dus.get(c.acronym); return `<button class="pl-move" ${du ? `data-du="${esc(du.id)}"` : ""}><b>${esc(c.acronym)}</b><span>₱${c.old_rate.toFixed(4)} → ₱${c.new_rate.toFixed(4)}</span><em class="${c.delta > 0 ? "up" : "down"}">${c.pct > 0 ? "+" : ""}${c.pct}%</em></button>`; }).join("")}
        </div>
        <button class="pl-link" data-open="notes">See all changes →</button>
      </div>`;
  }

  function render() {
    const box = $("#pulseContainer");
    if (!box || !A) return;
    const isC = prog === "crem";
    const d = isC ? P.crem : P.geop;
    if (!d) { box.innerHTML = `<div class="pl-card">No market statistics loaded.</div>`; return; }
    const n = isC ? d.ceus : d.geus, nPrev = isC ? d.ceus_prev : d.geus_prev;
    const m = d.monthly_gwh;
    const ytd26 = m["2026"].reduce((a, b) => a + b, 0), ytd25 = m["2025"].slice(0, m["2026"].length).reduce((a, b) => a + b, 0);
    const bandMax = Math.max(...d.bands.map((b) => b.now));

    box.innerHTML = `
      <div class="pl-seg" role="tablist">
        <button role="tab" class="${isC ? "active" : ""}" data-prog="crem">Retail choice (CREM)</button>
        <button role="tab" class="${!isC ? "active" : ""}" data-prog="geop">Green energy (GEOP)</button>
      </div>

      <div class="pl-kpis">
        <div class="pl-kpi ${isC ? "crem" : "geop"}"><div class="l">Registered end-users</div><div class="v">${fmt(n)}</div>${delta(n, nPrev)}</div>
        <div class="pl-kpi"><div class="l">Energy this month</div><div class="v">${fmt(d.gwh)}<small> GWh</small></div><span class="pl-d flat">${d.share_of_demand_pct}% of all end-user demand</span></div>
        <div class="pl-kpi"><div class="l">Weighted average price</div><div class="v">₱${d.wap.toFixed(4)}<small>/kWh</small></div><span class="pl-d flat">ERC, July 2026</span></div>
        ${isC
          ? `<div class="pl-kpi"><div class="l">Estimated customer savings</div><div class="v">₱${fmt(d.savings_php_m / 1000, 2)}<small>B / month</small></div><span class="pl-d flat">vs top-5 DU generation rates</span></div>`
          : `<div class="pl-kpi"><div class="l">Emissions avoided</div><div class="v">${fmt(d.avoided_tco2)}<small> tCO₂</small></div><span class="pl-d flat">PEMC estimate</span></div>`}
        <div class="pl-kpi"><div class="l">New registrations</div><div class="v">${fmt(isC ? d.new_ceus : d.new_geus)}</div>${delta(isC ? d.new_ceus : d.new_geus, isC ? d.new_ceus_prev : d.new_geus_prev)}</div>
        <div class="pl-kpi"><div class="l">Supplier switches</div><div class="v">${fmt(d.switches)}</div>${isC ? delta(d.switches, d.switches_prev) : `<span class="pl-d flat">none this month</span>`}</div>
      </div>

      ${isC ? roadmapCard() : ""}

      <div class="pl-card">
        <div class="pl-h">Monthly consumption <small>GWh</small></div>
        ${lineChart([{ values: m["2025"], cls: "prev", label: "2025" }, { values: m["2026"], cls: isC ? "crem" : "geop", label: "2026" }], { aria: "Monthly consumption 2025 and 2026" })}
        <div class="pl-note">January–${MON[m["2026"].length - 1]} 2026: <b>${fmt(ytd26)} GWh</b>, ${ytd26 >= ytd25 ? "up" : "down"} ${Math.abs(((ytd26 - ytd25) / ytd25) * 100).toFixed(1)}% on the same months of 2025.</div>
      </div>

      <div class="pl-card">
        <div class="pl-h">End-users by demand band</div>
        ${d.bands.map((b) => `<div class="pl-band"><span>${esc(b.band)}</span><div class="pl-lbar"><i class="${isC ? "crem" : "geop"}" style="width:${bandMax ? (b.now / bandMax) * 100 : 0}%"></i></div><b>${fmt(b.now)}</b>${delta(b.now, b.prev)}</div>${b.note ? `<div class="pl-sub">${esc(b.note)}</div>` : ""}`).join("")}
      </div>

      ${isC ? `
      <div class="pl-card">
        <div class="pl-h">Supplier switches in 2026</div>
        ${barChart(d.switches_monthly["2026"], d.switches_monthly["2026_projected"], "Switches per month, actual and projected")}
        <div class="pl-legend"><span><i class="act"></i>Actual switches</span><span><i class="proj"></i>Contracts expiring (PEMC projection)</span></div>
        <div class="pl-note">${fmt(d.switches_monthly["2026_projected"][11])} contracts are projected to expire in December, the busiest month of the year for switching.</div>
      </div>` : ""}

      <div class="pl-card">
        <div class="pl-h">By grid</div>
        <table class="pl-table"><thead><tr><th>Grid</th><th class="num">End-users</th><th class="num">Change</th></tr></thead><tbody>
          ${Object.entries(d.grid).map(([g, [a, b]]) => `<tr><td>${g}</td><td class="num">${fmt(a)}</td><td class="num">${delta(a, b)}</td></tr>`).join("")}
          ${Object.entries(d.sector).map(([g, [a, b]]) => `<tr class="pl-sec"><td>${g}</td><td class="num">${fmt(a)}</td><td class="num">${delta(a, b)}</td></tr>`).join("")}
        </tbody></table>
      </div>

      <div class="pl-card">
        <div class="pl-h">Competition</div>
        <div class="pl-comp"><div><b>${d.top3_share_pct}%</b><span>held by the top three groups (${esc(d.top3.join(", "))})</span></div>
        <div><b>${esc(d.concentration.split(" (")[0])}</b><span>${esc((d.concentration.split(" (")[1] || "").replace(")", ""))}</span></div>
        <div><b>${d.spot_exposure_pct}%</b><span>of supply bought on the spot market</span></div>
        <div><b>${d.load_factor_pct}%</b><span>average load factor</span></div></div>
        <table class="pl-table"><thead><tr><th>Supplier type</th><th class="num">Registered</th><th class="num">Serving</th></tr></thead><tbody>
          ${d.suppliers.map((s) => `<tr><td>${esc(s.type)}</td><td class="num">${s.registered}</td><td class="num">${s.serving}</td></tr>`).join("")}
        </tbody></table>
        ${isC && P.rap ? `<div class="pl-note">Retail aggregation: <b>${fmt(P.rap.groups)}</b> registered groups (${delta(P.rap.groups, P.rap.groups_prev)}), ${fmt(P.rap.gwh, 2)} GWh. ${esc(P.rap.note)}</div>` : ""}
      </div>

      ${priceCard()}
      ${ratesCard()}

      <div class="pl-source">Market statistics: ${esc(P.source)}, ${esc(P.period)}. ${esc(P.note)}${isC ? ` Savings basis: ${esc(d.savings_basis)}.` : ""}</div>`;

    $$(".pl-seg button", box).forEach((b) => b.addEventListener("click", () => { prog = b.dataset.prog; render(); }));
    $$("[data-du]", box).forEach((b) => b.addEventListener("click", () => { A.switchView("viewMap"); A.selectDuById(b.dataset.du); }));
    $$("[data-open]", box).forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.open === "roadmap") { $("#openRoadmapBtn")?.click(); setTimeout(() => $('.roadmap-mode-tab[data-xmode="sim"]')?.click(), 60); }
      else $("#brandPill")?.click();
    }));
  }

  function boot() {
    A = window.RMApp;
    if (!A) return;
    render();
    document.addEventListener("rm:view", (e) => { if (e.detail === "viewPulse") render(); });
  }
  if (window.RMApp && window.RMApp.state.map) boot();
  else document.addEventListener("rm:ready", boot, { once: true });
})();
