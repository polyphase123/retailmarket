"""
Update captive generation rates in RetailMarket PH from the monthly URR markdown files.

Source: "21 URR Filings/urr_year_markdown/<DU>/<Month>_<Year>.md", sheet
"Breakdown of Generation Charge". For each utility the script takes the newest month
whose figures pass the checks below and computes

    rate = sum(Basic Generation Cost) / sum(kWh Purchased)

over every supply source (NPC, bilateral PSAs, WESM, others): the DU's average cost of
power supplied in that month. "Other Cost Adjustments" (DAA, NSS, prior-period true-ups)
are lumpy and can swing one month by 20-40%, so they are kept out of the headline rate
and stored separately as base_rate_with_adj for reference.

A month is used only if:
  * total kWh purchased is positive;
  * at least 90% of the energy has a cost against it (a source with kWh but no cost means
    the filing is incomplete and would understate the rate);
  * the rate is between PHP 2.50 and PHP 16.00 per kWh.
Otherwise the script tries the month before, back to the oldest file. Utilities with no
usable month keep their current rate and are listed in the report.

Writes data.js and data.json (rates only; nothing else changes), keeps the previous rate in
base_rate_prev / urr_month_prev, and writes RATES_UPDATE_REPORT.md and changes.js (shown in
the app under the lightning button > What changed, and on each utility card).
Always run it on the data.js that came before the last update (see 3. Working Files backups),
or the "previous" rates will be the ones it wrote last time.

Usage (from the app folder):
    python3 tools/update_rates.py [--urr "<path to urr_year_markdown>"] [--dry-run]
"""
import json, os, re, sys, datetime

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_URR = os.path.join(APP, "..", "..", "21 URR Filings", "urr_year_markdown")
MIN_RATE, MAX_RATE, MIN_COSTED = 2.50, 16.00, 0.90
MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August",
          "September", "October", "November", "December"]

# Folder names that do not match the utility name in data.js
ALIASES = {
    "cepalco": ["Cagayan_Electric_Power_Light_Co_Inc", "Cagayan_Electric_Power_Light_Co._Inc"],
    "neeco ii-a2": ["Nueva_Ecija_II_Area_2_Electric_Cooperative_Inc", "Nueva_Ecija_II_-_Area_2_Electric_Cooperative_Inc"],
    "neeco ii-a1": ["Nueva_Ecija_II_Area_1_Electric_Cooperative_Inc"],
    "moresco i": ["Misamis_Oriental_1_Rural_Electric_Service_Cooperative_Inc"],
    "moresco ii": ["Misamis_Oriental_II_Electric_Service_Cooperative_Inc"],
    "socoteco ii": ["South_Cotobato_II_Electric_Cooperative_Inc"],
    "dorelco": ["Don_Orestes_Romualdez_Electric_Cooperative_Inc"],
    "oedc": ["Olongapo_Electricity_Distribution_Company_Inc"],
    "tei": ["Tarlac_Electric_Inc"],
    "sajelco": ["San_Jose_City_Electric_Cooperative_Inc"],
    "cotelco-ppalma": ["Cotabato_Electric_Cooperative_Inc_PPALMA", "Cotabato_Electric_Cooperative_Inc._-_PPALMA"],
}


def load_js(path):
    s = open(path, encoding="utf-8").read()
    return json.loads(s[s.index("=") + 1:].rstrip().rstrip(";"))


def norm(n):
    n = n.lower().replace("&", "and").replace("_", " ")
    n = re.sub(r"\b(inc|incorporated|co|corp|corporation|company|the)\b\.?", " ", n)
    return re.sub(r"[^a-z0-9]+", "", n)


def num(x):
    x = (x or "").strip().replace(",", "")
    try:
        return float(x)
    except ValueError:
        return 0.0


def month_files(folder):
    out = []
    for f in os.listdir(folder):
        m = re.match(r"([A-Za-z]+)_(\d{4})\.md$", f)
        if m and m.group(1) in MONTHS:
            out.append((int(m.group(2)), MONTHS.index(m.group(1)), f))
    return sorted(out, reverse=True)


def parse_breakdown(path):
    """Return (kwh, cost, costed_kwh, n_sources) from the Breakdown of Generation Charge sheet."""
    txt = open(path, encoding="utf-8", errors="ignore").read()
    i = txt.find("## Sheet: Breakdown of Generation Charge")
    if i < 0:
        return None
    j = txt.find("\n## Sheet:", i + 10)
    block = txt[i: j if j > 0 else len(txt)]
    kwh = cost = costed = adj = 0.0
    n = 0
    for line in block.splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) < 9:
            continue
        src = cells[3]
        if not src or src.upper().startswith("TOTAL") or src.startswith("Name of IPP") or src == "SOURCE":
            continue
        a, b, c = num(cells[5]), num(cells[6]), num(cells[7])
        if a == 0 and b == 0 and c == 0:
            continue
        n += 1
        kwh += a
        cost += b
        adj += c
        if a > 0 and b > 0:
            costed += a
    return kwh, cost, costed, n, adj


def best_month(folder):
    tried = []
    for y, mi, f in month_files(folder):
        label = f"{MONTHS[mi][:3]} {y}"
        r = parse_breakdown(os.path.join(folder, f))
        if not r:
            tried.append(f"{label}: no breakdown sheet"); continue
        kwh, cost, costed, n, adj = r
        if kwh <= 0:
            tried.append(f"{label}: no kWh"); continue
        rate = cost / kwh
        share = costed / kwh
        if share < MIN_COSTED:
            tried.append(f"{label}: only {share:.0%} of kWh costed"); continue
        if not (MIN_RATE <= rate <= MAX_RATE):
            tried.append(f"{label}: rate ₱{rate:.4f} out of range"); continue
        return {"rate": round(rate, 4), "rate_adj": round((cost + adj) / kwh, 4), "month": label, "kwh": round(kwh), "sources": n,
                "costed_pct": round(share * 100, 1), "file": f, "skipped": tried}
    return {"rate": None, "skipped": tried}


def main():
    args = sys.argv[1:]
    dry = "--dry-run" in args
    urr = DEFAULT_URR
    if "--urr" in args:
        urr = args[args.index("--urr") + 1]
    urr = os.path.abspath(urr)
    folders = {}
    for f in sorted(os.listdir(urr)):
        if not os.path.isdir(os.path.join(urr, f)):
            continue
        k = norm(f)  # two spellings of one utility: keep the folder with more monthly files
        if k not in folders or len(month_files(os.path.join(urr, f))) > len(month_files(os.path.join(urr, folders[k]))):
            folders[k] = f

    data = load_js(os.path.join(APP, "data.js"))
    updated, kept, nomatch = [], [], []
    for du in data["dus"]:
        cands = ALIASES.get(du["acronym"].lower(), []) + [du["name"]]
        folder = None
        for c in cands:
            if norm(c) in folders:
                folder = folders[norm(c)]; break
        if not folder:
            nomatch.append(du["acronym"]); continue
        res = best_month(os.path.join(urr, folder))
        old = num(re.sub(r"[^\d.]", "", du.get("base_rate") or ""))
        if res["rate"] is None:
            kept.append({"acronym": du["acronym"], "old": old, "old_month": du.get("urr_month"),
                         "why": "; ".join(res["skipped"][:3]) or "no monthly files"})
            continue
        row = {"acronym": du["acronym"], "old": old, "old_month": du.get("urr_month"), **res}
        row["delta"] = round(res["rate"] - old, 4) if old else None
        row["pct"] = round((res["rate"] - old) / old * 100, 1) if old else None
        updated.append(row)
        if not dry:
            du["base_rate_prev"] = du.get("base_rate")
            du["urr_month_prev"] = du.get("urr_month")
            du["base_rate"] = f"₱{res['rate']:.4f}"
            du["urr_month"] = res["month"]
            du["urr_kwh"] = res["kwh"]
            du["base_rate_with_adj"] = f"₱{res['rate_adj']:.4f}"
            du["rate_source"] = f"URR {res['month']}, Breakdown of Generation Charge ({res['sources']} sources, {res['costed_pct']}% of kWh costed)"

    # Captive averages: kWh-weighted over the utilities whose rate came from the filings
    if not dry and updated:
        def wavg(rows):
            k = sum(d["urr_kwh"] for d in rows)
            return round(sum(num(d["base_rate"][1:]) * d["urr_kwh"] for d in rows) / k, 4) if k else None
        rows = [d for d in data["dus"] if d.get("urr_kwh")]
        keyed = sorted({(int(r["month"][-4:]), MONTHS.index(next(m for m in MONTHS if m.startswith(r["month"][:3])))) for r in updated})
        span = f"{MONTHS[keyed[0][1]][:3]} {keyed[0][0]}–{MONTHS[keyed[-1][1]][:3]} {keyed[-1][0]}"
        cm = data.setdefault("market_prices", {}).setdefault("captive_market", {})
        cm["previous"] = {k: cm.get(k) for k in ("national_captive_wap", "luzon_captive_wap", "visayas_captive_wap",
                                                  "mindanao_captive_wap", "period", "source")}
        cm["national_captive_wap"] = wavg(rows)
        for g in ("Luzon", "Visayas", "Mindanao"):
            cm[g.lower() + "_captive_wap"] = wavg([d for d in rows if d.get("grid") == g])
        cm["period"] = f"URR filings ({span}; newest usable month per utility)"
        cm["source"] = "Monthly URR filings, Breakdown of Generation Charge (basic generation cost), kWh-weighted"
        cm["rates_updated"] = datetime.date.today().isoformat()
        cm["rates_from_urr"] = len(updated)

    if not dry:
        with open(os.path.join(APP, "data.js"), "w", encoding="utf-8") as f:
            f.write("window.RETAIL_MARKET_DATA = ")
            json.dump(data, f, indent=2, ensure_ascii=False)
            f.write(";\n")
        with open(os.path.join(APP, "data.json"), "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)

    updated.sort(key=lambda r: -abs(r["pct"] or 0))
    if not dry:
        out = {"generated": datetime.date.today().isoformat(), "applied": True,
               "urr_source": "Monthly URR filings (Breakdown of Generation Charge)",
               "urr_month": "newest usable month", "basis": "basic generation cost ÷ kWh purchased",
               "rate_changes": [{"acronym": r["acronym"], "old_rate": r["old"], "old_month": r["old_month"],
                                 "new_rate": r["rate"], "new_rate_adj": r["rate_adj"], "new_month": r["month"],
                                 "delta": r["delta"], "pct": r["pct"], "check": bool(r["pct"] is not None and abs(r["pct"]) > 25)}
                                for r in updated],
               "unmatched": [k["acronym"] for k in kept] + nomatch, "data_changes": []}
        with open(os.path.join(APP, "changes.js"), "w", encoding="utf-8") as f:
            f.write("// Generated by tools/update_rates.py\nwindow.RETAIL_MARKET_CHANGES = ")
            json.dump(out, f, indent=1, ensure_ascii=False); f.write(";\n")
    L = [f"# Captive rate update — {datetime.date.today().isoformat()}{' (dry run)' if dry else ''}", "",
         f"Source: `{urr}`, sheet *Breakdown of Generation Charge*, newest month passing the checks.",
         f"Rate = basic generation cost ÷ kWh purchased, all sources. Other cost adjustments (DAA, NSS, true-ups) shown separately.",
         f"Checks: kWh > 0; ≥{MIN_COSTED:.0%} of kWh carries a cost; ₱{MIN_RATE:.2f}–₱{MAX_RATE:.2f}/kWh.", "",
         f"**{len(updated)} updated · {len(kept)} kept (no usable month) · {len(nomatch)} with no URR folder**", "",
         "| Utility | Before | After | Change | With adjustments | Month used | Sources | kWh costed | Months skipped |",
         "|---|---|---|---|---|---|---|---|---|"]
    for r in updated:
        ch = "n/a" if r["pct"] is None else f"{r['delta']:+.4f} ({r['pct']:+.1f}%)"
        L.append(f"| {r['acronym']} | ₱{r['old']:.4f} ({r['old_month']}) | **₱{r['rate']:.4f}** | {ch} | ₱{r['rate_adj']:.4f} | {r['month']} | "
                 f"{r['sources']} | {r['costed_pct']}% | {len(r['skipped'])} |")
    if kept:
        L += ["", "## Kept at the old rate", "", "| Utility | Rate kept | Why |", "|---|---|---|"]
        for k in kept:
            L.append(f"| {k['acronym']} | ₱{k['old']:.4f} ({k['old_month']}) | {k['why']} |")
    if nomatch:
        L += ["", "## No URR folder found", "", ", ".join(nomatch)]
    open(os.path.join(APP, "RATES_UPDATE_REPORT.md"), "w", encoding="utf-8").write("\n".join(L) + "\n")
    print(f"{'DRY RUN: ' if dry else ''}{len(updated)} updated, {len(kept)} kept, {len(nomatch)} no folder")


if __name__ == "__main__":
    main()
