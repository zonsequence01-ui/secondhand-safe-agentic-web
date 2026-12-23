// Interactive recall search UI and browser runtime mount.
import { RECALL_RECORDS, searchRecalls } from "./recall-data.js";

const tbody = document.querySelector("#recall-rows");
const countEl = document.querySelector("#recall-count");
const searchInput = document.querySelector("#recall-search");
const categorySelect = document.querySelector("#recall-category");
const watchListEl = document.querySelector("#watch-list");

const WATCH_STORAGE_KEY = "secondhand_safe_recall_watches";

function loadWatches() {
  try {
    return JSON.parse(localStorage.getItem(WATCH_STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function renderWatches() {
  const watches = loadWatches();
  if (!watchListEl) return;
  if (!watches.length) {
    watchListEl.innerHTML = '<li class="panel-subtitle">No saved product watches yet.</li>';
    return;
  }
  watchListEl.innerHTML = watches.map(w =>
    `<li><strong>${escapeHtml(w.brand)} ${escapeHtml(w.model)}</strong> <span class="mono">(${escapeHtml(w.id)})</span></li>`
  ).join("");
}

window.addRecallWatch = (entry) => {
  const list = loadWatches();
  list.unshift(entry);
  localStorage.setItem(WATCH_STORAGE_KEY, JSON.stringify(list.slice(0, 10)));
  renderWatches();
};

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function severityBadge(sev) {
  if (sev === "critical") return '<span class="badge badge-danger">Critical</span>';
  if (sev === "high") return '<span class="badge badge-warn">High</span>';
  return '<span class="badge badge-neutral">Medium</span>';
}

window.renderRecallResults = (records, filterNote = "") => {
  if (!tbody) return;
  countEl.textContent = `Showing ${records.length} of ${RECALL_RECORDS.length} public notices${filterNote ? ` for "${filterNote}"` : ""}`;
  if (!records.length) {
    tbody.innerHTML = '<tr><td colspan="4">No recall notice matched your filter in the bundled dataset. Always cross-check serial numbers on official agency portals.</td></tr>';
    return;
  }
  tbody.innerHTML = records.map(rec => `
    <tr>
      <td>
        <div class="mono" style="font-weight:600">${escapeHtml(rec.id)}</div>
        <div style="font-size:0.8rem;color:var(--ink-500)">${escapeHtml(rec.authority)} · ${escapeHtml(rec.recallDate)}</div>
      </td>
      <td>
        <strong>${escapeHtml(rec.brand)}</strong> — ${escapeHtml(rec.model)}
        <div style="font-size:0.82rem;color:var(--ink-500)">Category: ${escapeHtml(rec.category)}</div>
      </td>
      <td>
        ${severityBadge(rec.severity)}
        <div style="margin-top:6px;font-size:0.86rem">${escapeHtml(rec.hazard)}</div>
      </td>
      <td>
        <div style="font-size:0.86rem">${escapeHtml(rec.remedy)}</div>
        <div style="margin-top:6px"><a href="${escapeHtml(rec.sourceUrl)}" target="_blank" rel="noopener noreferrer">Official notice</a></div>
      </td>
    </tr>
  `).join("");
};

function runFilter() {
  const res = searchRecalls({
    query: searchInput?.value || "",
    category: categorySelect?.value || "all",
  });
  window.renderRecallResults(res.matches, searchInput?.value?.trim() || "");
}

searchInput?.addEventListener("input", runFilter);
categorySelect?.addEventListener("change", runFilter);

window.renderRecallResults(RECALL_RECORDS);
renderWatches();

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
      : "Recall Registry assistant connected.";
  } catch (err) {
    status.textContent = "Assistant unavailable — you can still search all recalls directly on this page.";
    console.error("Recall Registry boot failed", err);
  }
}

if (typeof window !== "undefined") {
  await bootAssistant();
}
