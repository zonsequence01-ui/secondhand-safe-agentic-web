// Secondhand transaction, payment, and meetup safety rules grounded in FTC, FBI IC3, and Taiwan 165 guidance.

export const PAYMENT_PROFILES = {
  "cash-in-person": {
    label: "Cash in person at public exchange zone",
    riskLevel: "low",
    score: 10,
    guidance: "Count bills in daylight, inspect the item thoroughly before handing over cash, and avoid carrying large sums to isolated locations."
  },
  "platform-escrow": {
    label: "Platform escrow / buyer protection",
    riskLevel: "low",
    score: 15,
    guidance: "Keep all chat and payment strictly inside the marketplace app. Never click external payment or courier links sent via DM."
  },
  "instant-transfer-on-site": {
    label: "Instant bank/P2P transfer after physical inspection",
    riskLevel: "medium",
    score: 35,
    guidance: "Transfer only after verifying the item works in person and confirming the recipient name matches the seller in front of you."
  },
  "prepay-bank-wire": {
    label: "Advance bank wire / Zelle / Venmo deposit before meeting",
    riskLevel: "critical",
    score: 90,
    guidance: "Do not send irreversible deposits or bank wires to strangers to 'hold' an item. This is the single most common secondhand marketplace scam."
  },
  "external-courier-link": {
    label: "Seller-provided courier or escrow link",
    riskLevel: "critical",
    score: 95,
    guidance: "Refuse immediately. Fake courier and 'confirm your card to receive/pay' links are credential-harvesting phishing traps."
  },
  "gift-card-crypto": {
    label: "Gift cards or cryptocurrency",
    riskLevel: "critical",
    score: 95,
    guidance: "Never pay for secondhand goods with gift cards or crypto; transactions cannot be reversed once sent."
  }
};

export const CATEGORY_CHECKLISTS = {
  "baby-gear": [
    "Verify the manufacture date stamp and model label are intact and legible.",
    "Check every harness buckle, brake lock, and folding hinge for cracks or recalled hardware.",
    "Never buy a used car seat with an unknown crash history or expired shell date."
  ],
  "electronics": [
    "Power on the device, test Wi-Fi/Bluetooth, camera shutter or ports, and check battery health.",
    "Confirm the serial number matches the box or receipt and is not Activation Locked / iCloud Locked.",
    "Avoid sellers rushing the handoff in a dark parking lot where testing is impossible."
  ],
  "furniture": [
    "Inspect joints, drawer tracks, and back panels for structural wear or missing wall-anchor hardware.",
    "Verify dimensions before bringing transport and bring a second person for heavy lifting."
  ],
  "appliances": [
    "Plug the unit in at a test outlet (or verify live video test with today's date) and inspect the power cord.",
    "Check rating label model codes against manufacturer safety bulletins."
  ],
  "fitness": [
    "Test safety keys, belt alignment, emergency stop switches, and any recall repair guards.",
    "Confirm whether manufacturer warranty or software subscription transfers to secondhand owners."
  ],
  "general": [
    "Inspect the item in full daylight before releasing payment.",
    "Meet at a police department Safe Exchange Zone, bank lobby, or busy transit concourse.",
    "Share meetup time, location, and seller profile link with a friend before going."
  ]
};

export const SAFETY_OVERVIEW = {
  site: "Meetup & Payment Safety Advisor",
  origin: "https://secondhand-safe-meetup.vercel.app",
  sources: [
    { name: "FTC Consumer Advice — Online Marketplace Scams", url: "https://consumer.ftc.gov/articles/online-shopping" },
    { name: "FBI IC3 — Non-Payment / Non-Delivery Guidance", url: "https://www.ic3.gov/" },
    { name: "Taiwan 165 Anti-Fraud Portal", url: "https://165.npa.gov.tw/" }
  ],
  paymentMethods: Object.keys(PAYMENT_PROFILES),
  categories: Object.keys(CATEGORY_CHECKLISTS)
};

export function assessTransactionRisk({
  category = "general",
  paymentMethod = "cash-in-person",
  meetupType = "public-zone",
  askingPriceUsd = 0,
  marketLowUsd = 0,
  sellerBehavior = ""
} = {}) {
  const pm = PAYMENT_PROFILES[paymentMethod] || PAYMENT_PROFILES["cash-in-person"];
  let score = pm.score;
  const redFlags = [];

  if (pm.riskLevel === "critical") {
    redFlags.push(`High-risk payment method (${pm.label}): ${pm.guidance}`);
  }

  if (meetupType === "seller-home-alone" || meetupType === "isolated-parking") {
    score += 25;
    redFlags.push("Isolated meetup location requested. Insist on a well-lit public Safe Exchange Zone or transit lobby.");
  } else if (meetupType === "shipping-off-platform") {
    score += 30;
    redFlags.push("Off-platform shipping removes buyer dispute protection. Use built-in marketplace escrow or local inspection.");
  }

  const price = Number(askingPriceUsd) || 0;
  const low = Number(marketLowUsd) || 0;
  if (price > 0 && low > 0 && price < low * 0.65) {
    score += 30;
    redFlags.push(`Asking price ($${price}) is more than 35% below typical secondhand floor ($${low}) — classic bait pricing used in deposit scams or counterfeit listings.`);
  }

  const behaviorText = String(sellerBehavior || "").toLowerCase();
  const scamSignals = [
    { re: /(deposit|hold it|reserve|zelle|wire|western union)/, msg: "Seller requests an advance deposit or wire transfer before inspection." },
    { re: /(whatsapp|telegram|line me|off platform|email me)/, msg: "Seller pushes communication off the marketplace app to evade fraud monitoring." },
    { re: /(courier|ups will pick|fedex link|confirm card|verification code|otp)/, msg: "Seller mentions a courier link or verification code — high-confidence phishing pattern." },
    { re: /(urgent|leaving town|today only|military|hospital)/, msg: "Artificial urgency pressure tactic designed to rush buyers past basic checks." }
  ];
  for (const sig of scamSignals) {
    if (sig.re.test(behaviorText)) {
      score += 20;
      redFlags.push(sig.msg);
    }
  }

  score = Math.min(100, score);
  const riskTier = score >= 70 ? "critical" : score >= 40 ? "caution" : "low";
  const checklist = [
    ...(CATEGORY_CHECKLISTS[category] || []),
    ...CATEGORY_CHECKLISTS.general
  ];

  return {
    ok: true,
    riskScore: score,
    riskTier,
    paymentAssessment: pm,
    redFlags,
    recommendedMeetupSpots: [
      "Local police department Safe Exchange Zone (24/7 camera coverage)",
      "Bank lobby during business hours (for high-value electronics or cash verification)",
      "Major transit station concourse or busy daytime cafe near an outlet"
    ],
    inspectionChecklist: [...new Set(checklist)],
    sources: SAFETY_OVERVIEW.sources
  };
}
