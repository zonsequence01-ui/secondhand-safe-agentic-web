// Interactive risk calculator and browser runtime mount.
import { PAYMENT_PROFILES, assessTransactionRisk } from "./safety-data.js";

const form = document.querySelector("#risk-form");
const output = document.querySelector("#risk-output");
const planList = document.querySelector("#saved-plans");
const matrixBody = document.querySelector("#payment-matrix");
const STORAGE_KEY = "secondhand_safe_meetup_plans";

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function loadPlans() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function renderPlans() {
  const plans = loadPlans();
  if (!planList) return;
  if (!plans.length) {
    planList.innerHTML = '<li class="panel-subtitle">No saved meetup plans yet.</li>';
    return;
  }
  planList.innerHTML = plans.map(p =>
    `<li><strong>${escapeHtml(p.itemName)}</strong> at ${escapeHtml(p.location)} <span class="mono">(${escapeHtml(p.id)})</span></li>`
  ).join("");
}

window.addMeetupPlan = (plan) => {
  const list = loadPlans();
  list.unshift(plan);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 10)));
  renderPlans();
};

window.renderSafetyResult = (res) => {
  if (!output) return;
  const cls = res.riskTier === "critical" ? "verdict-danger" : res.riskTier === "caution" ? "verdict-warn" : "verdict-safe";
  const badgeCls = res.riskTier === "critical" ? "badge-danger" : res.riskTier === "caution" ? "badge-warn" : "badge-safe";
  const label = res.riskTier === "critical" ? "HIGH SCAM / SAFETY RISK" : res.riskTier === "caution" ? "PROCEED WITH CAUTION" : "LOW RISK — STANDARD CHECKS";
  output.className = `verdict-card ${cls}`;
  output.innerHTML = `
    <div class="verdict-head">
      <span class="badge ${badgeCls}">${label}</span>
      <span class="mono" style="font-weight:600">Risk Score: ${res.riskScore} / 100</span>
    </div>
    <p style="margin:0 0 8px;font-size:0.92rem"><strong>Payment guidance:</strong> ${escapeHtml(res.paymentAssessment.guidance)}</p>
    ${res.redFlags.length ? `
      <div style="margin-top:10px">
        <strong style="font-size:0.86rem;color:var(--crimson-700)">Triggered Red Flags</strong>
        <ul class="check-list">${res.redFlags.map(f => `<li>${escapeHtml(f)}</li>`).join("")}</ul>
      </div>
    ` : ""}
    <div style="margin-top:10px">
      <strong style="font-size:0.86rem">Recommended Inspection &amp; Meetup Checklist</strong>
      <ul class="check-list">${res.inspectionChecklist.map(c => `<li>${escapeHtml(c)}</li>`).join("")}</ul>
    </div>
  `;
};

if (matrixBody) {
  matrixBody.innerHTML = Object.values(PAYMENT_PROFILES).map(p => {
    const b = p.riskLevel === "critical" ? "badge-danger" : p.riskLevel === "medium" ? "badge-warn" : "badge-safe";
    return `
      <tr>
        <td><strong>${escapeHtml(p.label)}</strong></td>
        <td><span class="badge ${b}">${escapeHtml(p.riskLevel.toUpperCase())}</span></td>
        <td>${escapeHtml(p.guidance)}</td>
      </tr>
    `;
  }).join("");
}

function evaluateForm(e) {
  if (e) e.preventDefault();
  const data = new FormData(form);
  const res = assessTransactionRisk({
    category: data.get("category"),
    paymentMethod: data.get("paymentMethod"),
    meetupType: data.get("meetupType"),
    askingPriceUsd: Number(data.get("askingPriceUsd") || 0),
    marketLowUsd: Number(data.get("marketLowUsd") || 0),
    sellerBehavior: data.get("sellerBehavior"),
  });
  window.renderSafetyResult(res);
}

form?.addEventListener("submit", evaluateForm);
evaluateForm();
renderPlans();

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
      ? "Add an OpenRouter or OpenAI-compatible key in settings below to chat."
      : "Meetup Safety assistant connected.";
  } catch (err) {
    status.textContent = "Assistant unavailable — you can still run the risk calculator directly on this page.";
    console.error("Meetup Safety boot failed", err);
  }
}

if (typeof window !== "undefined") {
  await bootAssistant();
}
