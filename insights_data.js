// Market pulse and roadmap insight data for RetailMarket PH (v4, 10 Dec 2026).
// Hand-entered from the sources named in each block. Update monthly when a new MRMS report lands.
window.RETAIL_MARKET_INSIGHTS = {
  "pulse": {
    "source": "PEMC Monthly Retail Market Statistics, MAD-MRMS-26-08 (August 2026)",
    "source_file": "20 Knowledge Base/markdown/master_knowledge/wesm/documents/retail_market_assessment_monthly/MAD-MRMS-26-08_Retail_Market_Statistics_for_August_2026_MSC.md",
    "period": "26 Jul – 25 Aug 2026",
    "label": "Aug 2026",
    "note": "PEMC counts registered end-users in the WESM retail registry. The ERC MOS memo counts end-users by switching status, so its totals differ (2,692 CREM end-users vs 3,049 here).",
    "crem": {
      "ceus": 3049, "ceus_prev": 2978,
      "grid": { "Luzon": [2611, 2553], "Visayas": [335, 325], "Mindanao": [103, 100] },
      "new_ceus": 72, "new_ceus_prev": 162,
      "switches": 21, "switches_prev": 53,
      "ceased": 1, "ceased_prev": 4,
      "gwh": 2270, "share_of_demand_pct": 23.13, "load_factor_pct": 80.37,
      "top3_share_pct": 58.8, "top3": ["MERALCO Group", "Aboitiz Group", "First Gen Group"],
      "concentration": "Moderately concentrated (HHI 1,000–1,800)",
      "spot_exposure_pct": 8.32,
      "wap": 5.83, "wap_basis": "ERC July 2026 report dated 8 Oct 2026",
      "savings_php_m": 3092.57,
      "savings_basis": "Difference between the RES weighted average retail generation rate and the average generation rate of the top five DUs by CREM consumption (excluding NGCP), for the month",
      "sector": { "Industrial": [1336, 1312], "Commercial": [1713, 1666] },
      "bands": [
        { "band": "100–499 kW", "now": 135, "prev": 104, "note": "Newly contestable since 26 Jun 2026" },
        { "band": "500–749 kW", "now": 809, "prev": 775 },
        { "band": "750–999 kW", "now": 543, "prev": 543 },
        { "band": "1 MW and above", "now": 1562, "prev": 1556 }
      ],
      "suppliers": [
        { "type": "Retail Electricity Suppliers (RES)", "registered": 58, "serving": 40, "prev": [59, 41] },
        { "type": "Local RES (DU affiliates)", "registered": 15, "serving": 2, "prev": [15, 2] },
        { "type": "Suppliers of Last Resort", "registered": 28, "serving": 0, "prev": [28, 0] }
      ],
      "monthly_gwh": {
        "2025": [1901, 2078, 1918, 2055, 2099, 2212, 2139, 2197, 2227, 2155, 2177, 2121],
        "2026": [2001, 2196, 2007, 2169, 2219, 2310, 2246, 2270]
      },
      "switches_monthly": {
        "2025": [64, 9, 24, 36, 25, 15, 25, 42, 24, 15, 6, 7],
        "2026": [33, 13, 21, 19, 10, 16, 53, 21],
        "2026_projected": [10, 21, 32, 17, 29, 33, 18, 33, 17, 37, 28, 128],
        "2026_rate_pct": [1.28, 0.50, 0.78, 0.70, 0.36, 0.57, 1.78, 0.69]
      }
    },
    "geop": {
      "geus": 1004, "geus_prev": 981,
      "grid": { "Luzon": [866, 843], "Visayas": [114, 114], "Mindanao": [24, 24] },
      "new_geus": 27, "new_geus_prev": 25,
      "switches": 0, "gwh": 119, "share_of_demand_pct": 1.22, "load_factor_pct": 70.50,
      "top3_share_pct": 91.7, "top3": ["Ayala Group", "First Gen Group", "Shell Energy Philippines"],
      "concentration": "Highly concentrated (HHI above 1,800)",
      "spot_exposure_pct": 1.87, "wap": 6.12,
      "avoided_tco2": 82865.31,
      "sector": { "Industrial": [199, 200], "Commercial": [805, 781] },
      "bands": [
        { "band": "50–99 kW", "now": 0, "prev": 0 },
        { "band": "100–499 kW", "now": 966, "prev": 943 },
        { "band": "500–749 kW", "now": 28, "prev": 28 },
        { "band": "750–999 kW", "now": 6, "prev": 6 },
        { "band": "1 MW and above", "now": 4, "prev": 4 }
      ],
      "suppliers": [
        { "type": "RE Suppliers", "registered": 21, "serving": 12, "prev": [21, 12] },
        { "type": "Local RES", "registered": 1, "serving": 1, "prev": [1, 1] },
        { "type": "Suppliers of Last Resort", "registered": 16, "serving": 0, "prev": [16, 0] }
      ],
      "monthly_gwh": {
        "2025": [67, 72, 71, 80, 82, 87, 85, 92, 94, 95, 98, 97],
        "2026": [96, 106, 97, 110, 117, 124, 121, 119]
      }
    },
    "rap": { "groups": 312, "groups_prev": 293, "gwh": 110.23, "gwh_prev": 110.47, "note": "PEMC folds RAP figures into the CREM totals." }
  },

  "roadmap": {
    "source": "PSA_Master_Analysis_ERC_DDP_and_RCOA_Impairment_2025.xlsx (Executive Dashboard, Sheet 14 Omnibus 2.0 alignment, Sheet 1 carve-outs)",
    "path": [
      { "kw": 100, "year": "2026", "label": "100 kW", "status": "In force since 26 Jun 2026 (ERC Res. No. 22, s. 2025, as amended)" },
      { "kw": 50, "year": "2027–29", "label": "50 kW", "status": "Roadmap step, 2027–2029" },
      { "kw": 30, "year": "2030", "label": "30 kW", "status": "Roadmap step, 2030, subject to the Year 3 readiness review (workbook interpolates between 50 and 20 kW)" },
      { "kw": 10, "year": "2031", "label": "All", "status": "All end-users, 2031 (10 kW used as the proxy; a stress test, not a forecast)" }
    ],
    "model_only": [75, 20],
    "national_30kw": { "kw": 30, "label": "30 kW", "gwh": 23890.03, "loss_pct": 35.62, "mw": 4146.79, "php_b": 62.11, "hike": 1.4382,
                       "status": "Roadmap 2030 (interpolated; subject to the Year 3 readiness review)" },
    "carveout": {
      "note": "Presumed from procurement date and the CSP rules; each DU must confirm contract by contract in its Contract Exposure Statement.",
      "protected_mw": 3555.66, "protected_pct": 32.25, "meralco_protected_mw": 3214.25, "legacy_mw": 7422.67, "legacy_pct": 67.33,
      "pro_rata": { "100": 25.23, "50": 37.04, "10": 51.30 },
      "full_shift_100": 13.03,
      "meralco_100": { "gross": 24.24, "pro_rata": 11.61, "full_shift": 0.00 }
    },
    "waterfall_50kw": {
      "title": "2027 at 50 kW: from gross exposure to residual",
      "steps": [
        { "label": "Gross 50 kW exposure", "short": "Gross 50 kW exposure", "value": 56.01, "kind": "total" },
        { "label": "Contracts expiring (mostly Meralco's 2027 wave)", "short": "Contract expiries", "value": -26.98 },
        { "label": "3% captive load growth", "short": "3% captive load growth", "value": -6.63 },
        { "label": "High-exposure franchises stay at 100 kW in 2027–28", "short": "Franchise gate", "value": -9.11 },
        { "label": "Capacity follows the customer (50% take-up, illustrative)", "short": "Capacity follows customer*", "value": -6.65 },
        { "label": "WESM resale of surplus (25% take-up, illustrative)", "short": "WESM resale of surplus*", "value": -1.66 },
        { "label": "Residual", "short": "Residual", "value": 4.98, "kind": "total", "hike": 0.1094 }
      ],
      "mctc": "Residual goes to recovery design: a capped, sunsetting migration charge (₱0.2500 → ₱0.1500 → ₱0.1000 → ₱0.0000/kWh within 36 months or PSA end), only for plants with CRFS below 1.0, net of resale revenue and limited to debt service. At ₱0.2500/kWh it could raise at most ₱5.38B a year from the 21.52 TWh eligible at 50 kW."
    },
    "cumulative": {
      "columns": ["2027", "2029", "2031", "5-yr total", "vs gross"],
      "rows": [
        { "label": "Gross stress case", "v": [56.01, 56.01, 77.06, 307.20], "pct": null },
        { "label": "Net of expiries, no growth", "v": [29.02, 27.87, 41.58, 160.55], "pct": -47.74 },
        { "label": "Net of expiries, 3% growth (central)", "v": [22.40, 15.16, 26.05, 100.56], "pct": -67.27, "central": true },
        { "label": "Net of expiries, 5% growth", "v": [17.87, 10.02, 17.93, 69.79], "pct": -77.28 },
        { "label": "Franchise-level sequencing (3% growth)", "v": [13.29, 15.16, 26.05, 83.81], "pct": -72.72 }
      ]
    },
    "expiry": {
      "wave_2027_mw": 2063.13, "wave_2027_pct": 18.71, "wave_2027_meralco_mw": 1917.05, "wave_2027_gas_mw": 1493.90,
      "expired_by_2031_pct": 23.80, "eligible_2031_pct": 44.27, "mindanao_expired_by_2031_pct": 3.6
    },
    "concentration": "MERALCO alone is 63.2% of on-grid exposure at 100 kW; MERALCO, VECO and DLPC together 71.3%."
  }
};
