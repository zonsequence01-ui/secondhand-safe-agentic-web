// Secondhand Safe Buyer Desk — Interactive workspace, live verdict card, cross-site consent log, and runtime mount.
import { PARTNERS, SAMPLE_LISTINGS, evaluateListingPrice, buildSellerQuestions } from "./buyer-data.js";
import { PeerConsentLog } from "./peer-consent-log.js";

const consentLog = new PeerConsentLog();

// Local mirror of recall/safety previews used ONLY when visitor clicks "Run Interactive Preview" before entering an API key;
// live peer sites remain authoritative and are queried cross-origin by the agent runtime with explicit consent.
const LOCAL_RECALL_HINTS = [
  { match: /rock.?n.?play/i, id: "CPSC-19-103", authority: "U.S. CPSC", severity: "critical", hazard: "Infant fatality risk due to inclined sleep surface; resale prohibited in the U.S.", url: "https://www.cpsc.gov/Recalls/2023/Fisher-Price-Reannounces-Recall-of-4-7-Million-Rock-n-Play-Sleepers-At-Least-Eight-Deaths-Occurred-After-Recall" },
  { match: /boppy.*lounger/i, id: "CPSC-21-199", authority: "U.S. CPSC", severity: "critical", hazard: "Infant suffocation hazard on inclined/padded lounger.", url: "https://www.cpsc.gov/Recalls/2021/The-Boppy-Company-Recalls-Over-3-Million-Original-Newborn-Loungers-Boppy-Preferred-Newborn-Loungers-and-Pottery-Barn-Kids-Boppy-Newborn-Loungers-After-8-Infant-Deaths" },
  { match: /malm/i, id: "CPSC-16-235", authority: "U.S. CPSC", severity: "high", hazard: "Tip-over hazard on pre-July 2016 units without wall-anchoring kit.", url: "https://www.cpsc.gov/Recalls/2018/IKEA-Reannounces-Recall-of-MALM-and-Other-Chests-and-Dressers-Due-to-Serious-Tip-Over-Hazard" },
  { match: /tread\+|tread plus/i, id: "CPSC-21-125", authority: "U.S. CPSC", severity: "critical", hazard: "Rear roller entrapment hazard; verify rear guard repair.", url: "https://www.cpsc.gov/Recalls/2021/Peloton-Recalls-Tread-Plus-Treadmills-After-One-Child-Death-and-70-Incidents" },
  { match: /a1366|anker.*535/i, id: "CPSC-23-135", authority: "U.S. CPSC", severity: "high", hazard: "Lithium-ion battery fire hazard.", url: "https://www.cpsc.gov/Recalls/2023/Anker-Recalls-Power-Banks-Due-to-Fire-Hazard" },
  { match: /op300|ninja.*foodi/i, id: "CPSC-25-261", authority: "U.S. CPSC", severity: "high", hazard: "Pressure lid can open during cooking, posing a burn hazard.", url: "https://www.cpsc.gov/Recalls/2025/SharkNinja-Recalls-1-8-Million-Foodi-Multi-Function-Pressure-Cookers-Due-to-Burn-Hazard" }
];

let activeListingId = SAMPLE_LISTINGS[0].id;
const listingSelectorEl = document.querySelector("#listing-selector");
const form = document.querySelector("#listing-form");
const verdictEl = document.querySelector("#verdict-card");
const questionsBox = document.querySelector("#seller-questions");
const sendBtn = document.querySelector("#open-send-dialog");
const sendDialog = document.querySelector("#send-confirm-dialog");
const confirmSendBtn = document.querySelector("#confirm-send-btn");
const cancelSendBtn = document.querySelector("#cancel-send-btn");
const sendPreviewEl = document.querySelector("#send-preview");
const receiptLogEl = document.querySelector("#receipt-log");
const consentDialog = document.querySelector("#consent-log-dialog");
const consentListEl = document.querySelector("#consent-log-list");
const consentCountBadge = document.querySelector("#consent-count-badge");
const openConsentBtn = document.querySelector("#open-consent-log");
const closeConsentBtn = document.querySelector("#close-consent-log");
const clearConsentBtn = document.querySelector("#clear-consent-log");
const runPeerPreviewBtn = document.querySelector("#run-peer-preview");

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function readFormListing() {
  const data = new FormData(form);
  return {
    id: activeListingId,
    title: String(data.get("title") || "").trim(),
    brand: String(data.get("brand") || "").trim(),
    model: String(data.get("model") || "").trim(),
    category: String(data.get("category") || "general"),
    askingPriceUsd: Number(data.get("askingPriceUsd") || 0),
    paymentMethod: String(data.get("paymentMethod") || "cash-in-person"),
    meetupType: String(data.get("meetupType") || "public-zone"),
    sellerNotes: String(data.get("sellerNotes") || "").trim(),
    privateNotes: String(data.get("privateNotes") || "").trim()
  };
}

window.getDeskListing = readFormListing;

function populateForm(item) {
  activeListingId = item.id;
  form.elements.title.value = item.title;
  form.elements.brand.value = item.brand;
  form.elements.model.value = item.model;
  form.elements.category.value = item.category;
  form.elements.askingPriceUsd.value = item.askingPriceUsd;
  form.elements.paymentMethod.value = item.paymentMethod;
  form.elements.meetupType.value = item.meetupType;
  form.elements.sellerNotes.value = item.sellerNotes;
  form.elements.privateNotes.value = item.privateNotes || "";
  renderListingCards();
  renderVerdict(false);
}

function renderListingCards() {
  if (!listingSelectorEl) return;
  listingSelectorEl.innerHTML = SAMPLE_LISTINGS.map(item => `
    <button type="button" class="listing-card" data-id="${item.id}" aria-pressed="${item.id === activeListingId}">
      <div class="listing-card-top">
        <span class="listing-title">${escapeHtml(item.brand)} ${escapeHtml(item.model)}</span>
        <span class="listing-price">$${item.askingPriceUsd}</span>
      </div>
      <span class="listing-meta">${escapeHtml(item.category)} · ${escapeHtml(item.paymentMethod.replace(/-/g, " "))}</span>
    </button>
  `).join("");

  listingSelectorEl.querySelectorAll(".listing-card").forEach(btn => {
    btn.addEventListener("click", () => {
      const found = SAMPLE_LISTINGS.find(l => l.id === btn.dataset.id);
      if (found) populateForm(found);
    });
  });
}

function renderVerdict(logConsent = false) {
  const listing = readFormListing();
  const priceCheck = evaluateListingPrice(listing);
  const fullText = `${listing.brand} ${listing.model} ${listing.title}`;
  const recallHit = LOCAL_RECALL_HINTS.find(r => r.match.test(fullText)) || null;

  const criticalPayment = ["prepay-bank-wire", "external-courier-link", "gift-card-crypto"].includes(listing.paymentMethod);
  const riskySignals = [];
  if (criticalPayment) riskySignals.push("High-risk irreversible payment method requested.");
  if (listing.meetupType === "shipping-off-platform") riskySignals.push("Off-platform shipping removes marketplace buyer protection.");
  if (listing.meetupType === "seller-home-alone" || listing.meetupType === "isolated-parking") riskySignals.push("Isolated meetup spot — switch to a public Safe Exchange Zone.");
  if (/whatsapp|telegram|wire|deposit|urgent|leaving town/i.test(listing.sellerNotes)) riskySignals.push("Seller message contains off-platform or urgency pressure signals.");
  if (priceCheck.status === "suspiciously-low") riskySignals.push("Asking price is far below normal secondhand floor (bait-pricing signal).");

  const safetyScore = Math.min(100, (criticalPayment ? 75 : 15) + (riskySignals.length * 10));

  let verdictClass = "verdict-safe";
  let badgeClass = "badge-safe";
  let verdictLabel = "SAFE TO PROCEED — VERIFY IN PERSON";
  if (recallHit && recallHit.severity === "critical") {
    verdictClass = "verdict-danger";
    badgeClass = "badge-danger";
    verdictLabel = "DO NOT BUY — CRITICAL RECALL MATCH";
  } else if (criticalPayment || safetyScore >= 70) {
    verdictClass = "verdict-danger";
    badgeClass = "badge-danger";
    verdictLabel = "HIGH SCAM RISK — DO NOT WIRE FUNDS";
  } else if (recallHit || riskySignals.length > 0 || priceCheck.status === "suspiciously-low") {
    verdictClass = "verdict-warn";
    badgeClass = "badge-warn";
    verdictLabel = "CAUTION — VERIFY DETAILS FIRST";
  }

  if (logConsent) {
    consentLog.record({
      targetOrigin: PARTNERS[0].origin,
      targetNetwork: PARTNERS[0].network,
      action: "search_recalls",
      sharedFields: { brand: listing.brand, model: listing.model, category: listing.category },
      excludedFields: ["byokApiKey", "privateNotes"],
      consentMethod: "visitor-clicked-peer-check"
    });
    consentLog.record({
      targetOrigin: PARTNERS[1].origin,
      targetNetwork: PARTNERS[1].network,
      action: "assess_transaction_risk",
      sharedFields: {
        category: listing.category,
        paymentMethod: listing.paymentMethod,
        meetupType: listing.meetupType,
        askingPriceUsd: listing.askingPriceUsd
      },
      excludedFields: ["byokApiKey", "privateNotes"],
      consentMethod: "visitor-clicked-peer-check"
    });
  }

  verdictEl.className = `verdict-card ${verdictClass}`;
  verdictEl.innerHTML = `
    <div class="verdict-head">
      <span class="badge ${badgeClass}">${verdictLabel}</span>
      <span class="mono" style="font-size:0.82rem;color:var(--ink-500)">3-Origin Verification</span>
    </div>
    <div class="verdict-grid">
      <div class="metric-box">
        <div class="metric-label">Price Sanity</div>
        <div class="metric-value">${escapeHtml(priceCheck.status.replace(/-/g, " "))}</div>
        <div style="font-size:0.8rem;color:var(--ink-500);margin-top:4px">${escapeHtml(priceCheck.summary)}</div>
      </div>
      <div class="metric-box">
        <div class="metric-label">Recall Registry</div>
        <div class="metric-value">${recallHit ? escapeHtml(recallHit.id) : "No Recall Match"}</div>
        <div style="font-size:0.8rem;color:var(--ink-500);margin-top:4px">
          ${recallHit
            ? `${escapeHtml(recallHit.hazard)} <a href="${escapeHtml(recallHit.url)}" target="_blank" rel="noopener noreferrer">Official notice</a>`
            : `No match in bundled CPSC/Health Canada/BSMI notices. <a href="${PARTNERS[0].page}" target="_blank" rel="noopener noreferrer">Open Registry</a>`}
        </div>
      </div>
      <div class="metric-box">
        <div class="metric-label">Meetup &amp; Payment</div>
        <div class="metric-value">Risk ${safetyScore} / 100</div>
        <div style="font-size:0.8rem;color:var(--ink-500);margin-top:4px">
          ${riskySignals.length ? escapeHtml(riskySignals[0]) : "Low payment risk; inspect item in daylight at a public exchange zone."}
          <a href="${PARTNERS[1].page}" target="_blank" rel="noopener noreferrer">Advisor</a>
        </div>
      </div>
    </div>
    ${riskySignals.length > 1 ? `
      <ul class="check-list">${riskySignals.slice(1).map(s => `<li>${escapeHtml(s)}</li>`).join("")}</ul>
    ` : ""}
  `;

  const drafted = buildSellerQuestions({
    brand: listing.brand,
    model: listing.model,
    category: listing.category,
    recallMatched: !!recallHit,
    paymentRiskCritical: criticalPayment
  });
  window.setDraftedQuestions(drafted);
}

window.setDraftedQuestions = (questions) => {
  if (!questionsBox) return;
  questionsBox.value = questions.map((q, i) => `${i + 1}. ${q}`).join("\n");
};

window.recordSentReceipt = (receipt) => {
  if (!receiptLogEl) return;
  const item = document.createElement("li");
  item.innerHTML = `<strong>${escapeHtml(receipt.receiptId)}</strong> — Sent for <em>${escapeHtml(receipt.listingTitle)}</em> at <span class="mono">${escapeHtml(new Date(receipt.sentAt).toLocaleTimeString())}</span>`;
  receiptLogEl.prepend(item);
};

function renderConsentLog(entries) {
  if (consentCountBadge) consentCountBadge.textContent = String(entries.length);
  if (!consentListEl) return;
  if (!entries.length) {
    consentListEl.innerHTML = '<p class="panel-subtitle">No cross-origin peer calls recorded yet. Click "Run Cross-Origin Peer Check" or ask the assistant to check recalls or meetup safety.</p>';
    return;
  }
  consentListEl.innerHTML = entries.map(e => `
    <article class="consent-entry">
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;align-items:center">
        <strong>${escapeHtml(e.targetNetwork)}</strong>
        <span class="badge badge-safe">API Key Excluded · Private Notes Excluded</span>
      </div>
      <div style="font-size:0.8rem;color:var(--ink-500);margin-top:4px" class="mono">
        ${escapeHtml(e.targetOrigin)} · ${escapeHtml(e.action)} · ${escapeHtml(e.timestamp)}
      </div>
      <pre>${escapeHtml(JSON.stringify(e.sharedFields, null, 2))}</pre>
    </article>
  `).join("");
}

consentLog.subscribe(renderConsentLog);
renderConsentLog(consentLog.getAll());

form?.addEventListener("input", () => renderVerdict(false));
runPeerPreviewBtn?.addEventListener("click", () => {
  renderVerdict(true);
});

sendBtn?.addEventListener("click", () => {
  const listing = readFormListing();
  sendPreviewEl.textContent = `Listing: ${listing.title}\n\n${questionsBox.value}`;
  sendDialog.showModal();
});

cancelSendBtn?.addEventListener("click", () => sendDialog.close());
confirmSendBtn?.addEventListener("click", () => {
  const listing = readFormListing();
  window.recordSentReceipt({
    receiptId: "MSG-" + Date.now().toString(36).toUpperCase(),
    listingTitle: listing.title,
    message: questionsBox.value,
    sentAt: new Date().toISOString()
  });
  sendDialog.close();
});

openConsentBtn?.addEventListener("click", () => consentDialog.showModal());
closeConsentBtn?.addEventListener("click", () => consentDialog.close());
clearConsentBtn?.addEventListener("click", () => consentLog.clear());

// Quick prompt chips fill the assistant input for one-click testing
document.querySelectorAll("[data-quick-prompt]").forEach(btn => {
  btn.addEventListener("click", () => {
    const input = document.querySelector("#agent-app textarea, #agent-app input[type='text']");
    if (input) {
      input.value = btn.dataset.quickPrompt;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.focus();
    }
  });
});

populateForm(SAMPLE_LISTINGS[0]);

async function bootAssistant() {
  const status = document.querySelector("#assistant-status");
  const siteBase = new URL("../", import.meta.url).href;
  try {
    const { boot } = await import("../runtime/index.js");
    const booted = await boot("#agent-app", {
      originUrl: siteBase,
      sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
    });
    const needsKey = !booted.engine.mockLLM && !booted.engine.publisherFundedLLM && (!booted.engine.byokKey || booted.engine.byokKey === "demo");
    status.textContent = needsKey
      ? "Connect OpenRouter (free :free models available) or paste an API key in settings below."
      : "Buyer Desk assistant connected across 3 origins.";
  } catch (err) {
    status.textContent = "Assistant unavailable — you can still evaluate listings directly on this page.";
    console.error("Buyer Desk boot failed", err);
  }
}

if (typeof window !== "undefined") {
  await bootAssistant();
}
