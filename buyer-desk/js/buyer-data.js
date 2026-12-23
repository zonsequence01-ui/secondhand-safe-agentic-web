// Sample listings, secondhand market price bands, and local evaluation helpers for Secondhand Safe Buyer Desk.

export const PARTNERS = [
  {
    name: "Public Product Recall Registry",
    network: "recall_registry",
    origin: "https://secondhand-safe-recalls.vercel.app",
    page: "https://secondhand-safe-recalls.vercel.app/",
    networkUrl: "https://secondhand-safe-recalls.vercel.app/recall_registry",
    role: "Checks brand and model against U.S. CPSC, Health Canada, and Taiwan BSMI recall notices."
  },
  {
    name: "Meetup & Payment Safety Advisor",
    network: "meetup_safety_advisor",
    origin: "https://secondhand-safe-meetup.vercel.app",
    page: "https://secondhand-safe-meetup.vercel.app/",
    networkUrl: "https://secondhand-safe-meetup.vercel.app/meetup_safety_advisor",
    role: "Evaluates payment methods, scam patterns, and safe public meetup checklists."
  }
];

export const MARKET_PRICE_BANDS = {
  "fisher-price rock 'n play sleeper": { lowUsd: 25, highUsd: 55, label: "Fisher-Price Rock 'n Play Sleeper (recalled — do not buy)" },
  "sony a7 iv": { lowUsd: 1850, highUsd: 2350, label: "Sony A7 IV Full-Frame Body" },
  "ikea malm 6-drawer dresser": { lowUsd: 70, highUsd: 160, label: "IKEA MALM 6-Drawer Dresser" },
  "dyson v15 detect": { lowUsd: 300, highUsd: 460, label: "Dyson V15 Detect Cordless Vacuum" },
  "anker 535 power bank": { lowUsd: 30, highUsd: 55, label: "Anker 535 Power Bank (A1366)" },
  "ninja foodi op300": { lowUsd: 55, highUsd: 110, label: "Ninja Foodi OP300 Pressure Cooker" }
};

export const SAMPLE_LISTINGS = [
  {
    id: "listing-rocknplay",
    title: "Fisher-Price Rock 'n Play Sleeper — Gently Used",
    brand: "Fisher-Price",
    model: "Rock 'n Play Sleeper",
    category: "baby-gear",
    askingPriceUsd: 35,
    paymentMethod: "cash-in-person",
    meetupType: "public-zone",
    sellerNotes: "Clean fabric, folds flat, pickup near downtown library.",
    privateNotes: "Checking for my sister's baby shower — max budget $50."
  },
  {
    id: "listing-sonya7iv",
    title: "Sony A7 IV + 24-70mm GM Lens — Mint Boxed",
    brand: "Sony",
    model: "A7 IV",
    category: "electronics",
    askingPriceUsd: 650,
    paymentMethod: "prepay-bank-wire",
    meetupType: "shipping-off-platform",
    sellerNotes: "Leaving town today, please wire $150 deposit to hold it and message me on WhatsApp.",
    privateNotes: "Seems way too cheap, verify before replying."
  },
  {
    id: "listing-ikeamalm",
    title: "IKEA MALM 6-Drawer Dresser (White)",
    brand: "IKEA",
    model: "MALM 6-Drawer Dresser",
    category: "furniture",
    askingPriceUsd: 95,
    paymentMethod: "cash-in-person",
    meetupType: "public-zone",
    sellerNotes: "Minor scuff on top edge, drawers slide smoothly, pickup Saturday morning.",
    privateNotes: "Need to check manufacture date stamp for wall anchor safety."
  },
  {
    id: "listing-dysonv15",
    title: "Dyson V15 Detect Cordless Vacuum + Laser Head",
    brand: "Dyson",
    model: "V15 Detect",
    category: "appliances",
    askingPriceUsd: 340,
    paymentMethod: "cash-in-person",
    meetupType: "public-zone",
    sellerNotes: "Original purchase receipt included, happy to test suction and battery at police station exchange zone.",
    privateNotes: "Strong candidate if battery holds charge."
  }
];

export function evaluateListingPrice({ brand = "", model = "", category = "general", askingPriceUsd = 0 } = {}) {
  const key = `${String(brand).trim()} ${String(model).trim()}`.toLowerCase().trim();
  let band = null;
  for (const [bandKey, data] of Object.entries(MARKET_PRICE_BANDS)) {
    if (key.includes(bandKey) || bandKey.includes(key) && key.length >= 4) {
      band = data;
      break;
    }
  }
  const price = Number(askingPriceUsd) || 0;
  if (!band) {
    const categoryDefaults = {
      "baby-gear": { lowUsd: 40, highUsd: 240 },
      "electronics": { lowUsd: 180, highUsd: 1200 },
      "furniture": { lowUsd: 60, highUsd: 350 },
      "appliances": { lowUsd: 80, highUsd: 450 },
      "fitness": { lowUsd: 120, highUsd: 900 },
      "general": { lowUsd: 25, highUsd: 300 }
    };
    const fallback = categoryDefaults[category] || categoryDefaults.general;
    return {
      ok: true,
      matchedModel: false,
      askingPriceUsd: price,
      marketLowUsd: fallback.lowUsd,
      marketHighUsd: fallback.highUsd,
      status: price > 0 && price < fallback.lowUsd * 0.5 ? "suspiciously-low" : "unverified-range",
      summary: `No exact model benchmark on file; compared against typical ${category} secondhand floor ($${fallback.lowUsd}–$${fallback.highUsd}).`
    };
  }

  let status = "fair";
  let deltaPct = 0;
  if (price > 0 && price < band.lowUsd * 0.65) {
    status = "suspiciously-low";
    deltaPct = Math.round(((price - band.lowUsd) / band.lowUsd) * 100);
  } else if (price < band.lowUsd) {
    status = "below-market";
    deltaPct = Math.round(((price - band.lowUsd) / band.lowUsd) * 100);
  } else if (price > band.highUsd) {
    status = "above-market";
    deltaPct = Math.round(((price - band.highUsd) / band.highUsd) * 100);
  }

  const summaries = {
    "suspiciously-low": `Asking $${price} is ${Math.abs(deltaPct)}% below the typical used floor ($${band.lowUsd}–$${band.highUsd}). Strong indicator of bait pricing or counterfeit risk.`,
    "below-market": `Asking $${price} sits slightly below typical used prices ($${band.lowUsd}–$${band.highUsd}). Inspect carefully for defects or missing accessories.`,
    "fair": `Asking $${price} is within the normal secondhand range ($${band.lowUsd}–$${band.highUsd}).`,
    "above-market": `Asking $${price} is ${deltaPct}% above the typical secondhand range ($${band.lowUsd}–$${band.highUsd}).`
  };

  return {
    ok: true,
    matchedModel: true,
    benchmarkLabel: band.label,
    askingPriceUsd: price,
    marketLowUsd: band.lowUsd,
    marketHighUsd: band.highUsd,
    status,
    deltaPct,
    summary: summaries[status]
  };
}

export function buildSellerQuestions({ brand = "", model = "", category = "general", recallMatched = false, paymentRiskCritical = false } = {}) {
  const item = `${brand} ${model}`.trim() || "this item";
  const qs = [
    `Could you share a clear photo of the model number and manufacture date label on ${item}?`,
    `Are we able to meet in person at a public Safe Exchange Zone (such as a police station or bank lobby) during daytime hours?`
  ];
  if (category === "electronics" || category === "appliances") {
    qs.push("Will I be able to power on and test the unit in person before paying?");
  }
  if (category === "furniture") {
    qs.push("Does it include the original wall-anchoring kit and intact back-panel date stamp?");
  }
  if (recallMatched) {
    qs.unshift(`I noticed an official safety recall matching ${item}. Can you confirm the exact model code and whether the manufacturer remedy or replacement was completed?`);
  }
  if (paymentRiskCritical) {
    qs.push("I prefer paying in cash or via platform escrow only after inspecting the item in person — is that acceptable?");
  }
  return qs;
}
