// Public product recall dataset compiled from CPSC, Health Canada, and Taiwan BSMI notices.

export const RECALL_RECORDS = [
  {
    id: "CPSC-19-103",
    authority: "U.S. CPSC",
    brand: "Fisher-Price",
    model: "Rock 'n Play Sleeper",
    category: "baby-gear",
    recallDate: "2019-04-12",
    reannouncedDate: "2023-01-09",
    severity: "critical",
    hazard: "Infant fatality risk due to inclined sleep surface; infants can roll from back to stomach or side while unrestrained.",
    remedy: "Stop using immediately. Resale is illegal in the United States under the Safe Sleep for Babies Act. Contact Fisher-Price for refund/voucher.",
    affectedUnits: "4.7 million",
    sourceUrl: "https://www.cpsc.gov/Recalls/2023/Fisher-Price-Reannounces-Recall-of-4-7-Million-Rock-n-Play-Sleepers-At-Least-Eight-Deaths-Occurred-After-Recall",
    keywords: ["fisher-price", "fisher price", "rock n play", "rock 'n play", "sleeper", "inclined sleeper"]
  },
  {
    id: "CPSC-21-199",
    authority: "U.S. CPSC",
    brand: "Boppy",
    model: "Original Newborn Lounger",
    category: "baby-gear",
    recallDate: "2021-09-23",
    severity: "critical",
    hazard: "Suffocation hazard if infants roll, move, or are placed on the lounger in a position that obstructs breathing.",
    remedy: "Stop using immediately and contact The Boppy Company for a full refund. Do not buy or resell secondhand.",
    affectedUnits: "3.3 million",
    sourceUrl: "https://www.cpsc.gov/Recalls/2021/The-Boppy-Company-Recalls-Over-3-Million-Original-Newborn-Loungers-Boppy-Preferred-Newborn-Loungers-and-Pottery-Barn-Kids-Boppy-Newborn-Loungers-After-8-Infant-Deaths",
    keywords: ["boppy", "newborn lounger", "lounger", "baby pillow"]
  },
  {
    id: "CPSC-16-235",
    authority: "U.S. CPSC",
    brand: "IKEA",
    model: "MALM 6-Drawer Chest / Dresser",
    category: "furniture",
    recallDate: "2016-06-28",
    reannouncedDate: "2017-11-21",
    severity: "high",
    hazard: "Serious tip-over and entrapment hazard if not anchored to the wall; pre-2016 units do not meet ASTM F2057 stability standards.",
    remedy: "Verify manufacture date stamp on the back panel. Pre-July 2016 units qualify for free IKEA wall-anchoring kit or refund.",
    affectedUnits: "17.3 million",
    sourceUrl: "https://www.cpsc.gov/Recalls/2018/IKEA-Reannounces-Recall-of-MALM-and-Other-Chests-and-Dressers-Due-to-Serious-Tip-Over-Hazard",
    keywords: ["ikea", "malm", "dresser", "chest", "6-drawer", "3-drawer", "4-drawer"]
  },
  {
    id: "CPSC-21-125",
    authority: "U.S. CPSC",
    brand: "Peloton",
    model: "Tread+",
    category: "fitness",
    recallDate: "2021-05-05",
    severity: "critical",
    hazard: "Adult, child, pet, and object entrapment under the rear roller of the slat-belt treadmill.",
    remedy: "Verify whether the CPSC-approved rear guard repair has been installed before considering any used unit.",
    affectedUnits: "125,000",
    sourceUrl: "https://www.cpsc.gov/Recalls/2021/Peloton-Recalls-Tread-Plus-Treadmills-After-One-Child-Death-and-70-Incidents",
    keywords: ["peloton", "tread+", "tread plus", "treadmill"]
  },
  {
    id: "CPSC-23-135",
    authority: "U.S. CPSC",
    brand: "Anker",
    model: "535 Power Bank (PowerCore 20K, Model A1366)",
    category: "electronics",
    recallDate: "2023-02-23",
    severity: "high",
    hazard: "Lithium-ion battery overheating, posing a fire hazard.",
    remedy: "Check model number A1366 printed on the bottom casing. Stop using recalled units and dispose at a certified battery facility.",
    affectedUnits: "Unknown / global batch",
    sourceUrl: "https://www.cpsc.gov/Recalls/2023/Anker-Recalls-Power-Banks-Due-to-Fire-Hazard",
    keywords: ["anker", "535", "a1366", "power bank", "powercore 20k"]
  },
  {
    id: "CPSC-25-261",
    authority: "U.S. CPSC",
    brand: "SharkNinja",
    model: "Ninja Foodi OP300 Series Pressure Cooker",
    category: "appliances",
    recallDate: "2025-05-01",
    severity: "high",
    hazard: "Pressure-cooking lid can be opened during use, causing hot contents to escape and posing a burn hazard.",
    remedy: "Check model code OP300–OP350 on the rating label. Contact SharkNinja for a free replacement lid before using.",
    affectedUnits: "1.85 million",
    sourceUrl: "https://www.cpsc.gov/Recalls/2025/SharkNinja-Recalls-1-8-Million-Foodi-Multi-Function-Pressure-Cookers-Due-to-Burn-Hazard",
    keywords: ["ninja", "sharkninja", "foodi", "op300", "pressure cooker"]
  },
  {
    id: "HC-2023-74102",
    authority: "Health Canada",
    brand: "Graco",
    model: "FastAction Fold Jogger Stroller (2014–2016)",
    category: "baby-gear",
    recallDate: "2018-04-05",
    severity: "medium",
    hazard: "Pinch hazard at the folding hinge mechanism on older production runs.",
    remedy: "Inspect manufacture date label on the lower frame tube and verify hinge cover kit installation.",
    affectedUnits: "25,000+",
    sourceUrl: "https://recalls-rappels.canada.ca/en",
    keywords: ["graco", "fastaction", "jogger", "stroller"]
  },
  {
    id: "BSMI-2024-089",
    authority: "Taiwan BSMI",
    brand: "Xiaomi",
    model: "Mi Power Bank 3 (PLM18ZM early lot)",
    category: "electronics",
    recallDate: "2024-06-18",
    severity: "medium",
    hazard: "Thermal runaway risk in specific early battery cells under fast-charge load.",
    remedy: "Verify BSMI inspection mark and serial prefix on official Xiaomi Taiwan recall checker before purchase.",
    affectedUnits: "Regional batch",
    sourceUrl: "https://safety.bsmi.gov.tw/",
    keywords: ["xiaomi", "mi power bank", "plm18zm", "power bank"]
  }
];

export const REGISTRY_META = {
  site: "Public Product Recall Registry",
  origin: "https://secondhand-safe-recalls.vercel.app",
  sources: [
    { name: "U.S. Consumer Product Safety Commission (CPSC)", url: "https://www.cpsc.gov/Recalls" },
    { name: "Health Canada Recalls & Safety Alerts", url: "https://recalls-rappels.canada.ca/en" },
    { name: "Taiwan BSMI Product Safety Information", url: "https://safety.bsmi.gov.tw/" }
  ],
  categories: ["baby-gear", "furniture", "electronics", "appliances", "fitness"],
  recordCount: RECALL_RECORDS.length
};

export function searchRecalls({ brand = "", model = "", category = "", query = "" } = {}) {
  const b = String(brand || "").trim().toLowerCase();
  const m = String(model || "").trim().toLowerCase();
  const c = String(category || "").trim().toLowerCase();
  const q = String(query || "").trim().toLowerCase();
  const combinedTerms = [b, m, q].filter(Boolean).join(" ").split(/\s+/).filter(t => t.length >= 2);

  const matches = RECALL_RECORDS.filter((rec) => {
    if (c && c !== "all" && rec.category !== c) return false;
    if (!b && !m && !q) return true;
    const haystack = [
      rec.brand,
      rec.model,
      rec.id,
      rec.category,
      rec.hazard,
      ...rec.keywords,
    ].join(" ").toLowerCase();

    if (b && rec.brand.toLowerCase().includes(b)) {
      if (!m) return true;
      if (haystack.includes(m)) return true;
      const modelWords = m.split(/\s+/).filter(w => w.length >= 2);
      if (modelWords.some(w => haystack.includes(w))) return true;
    }
    if (q && haystack.includes(q)) return true;
    if (combinedTerms.length > 0) {
      const hits = combinedTerms.filter(t => haystack.includes(t));
      return hits.length >= Math.min(2, combinedTerms.length);
    }
    return false;
  });

  return {
    ok: true,
    checkedCount: RECALL_RECORDS.length,
    matchCount: matches.length,
    hasRecall: matches.length > 0,
    highestSeverity: matches.some(r => r.severity === "critical")
      ? "critical"
      : matches.some(r => r.severity === "high")
        ? "high"
        : matches.length > 0 ? "medium" : "none",
    matches,
    note: matches.length > 0
      ? "Recall notice found. Verify model code and manufacture date against the official authority link."
      : "No matching recall in the bundled CPSC/Health Canada/BSMI dataset. Always verify serial numbers on official agency portals."
  };
}
