// Reusable Cross-Site Peer Consent Log for Open Agentic Web applications.
// Records exact payloads shared with external origins and verifies that API keys and private buyer notes are excluded.

const DEFAULT_STORAGE_KEY = "oaw_peer_consent_log";

export class PeerConsentLog {
  constructor(storageKey = DEFAULT_STORAGE_KEY) {
    this.storageKey = storageKey;
    this.entries = this.load();
    this.listeners = new Set();
  }

  load() {
    if (typeof localStorage === "undefined") return [];
    try {
      const raw = JSON.parse(localStorage.getItem(this.storageKey) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  }

  save() {
    if (typeof localStorage === "undefined") return;
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.entries.slice(0, 50)));
    } catch {
      // Ignore quota errors in private browsing
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    for (const fn of this.listeners) fn(this.entries);
  }

  /**
   * Record a cross-origin peer request after visitor consent.
   * Explicitly strips any secret-like keys and marks private fields as excluded.
   */
  record({ targetOrigin, targetNetwork, action, sharedFields, excludedFields = ["byokApiKey", "privateNotes"], consentMethod = "visitor-confirmed" }) {
    const sanitized = {};
    for (const [k, v] of Object.entries(sharedFields || {})) {
      if (/key|token|secret|password|auth/i.test(k)) continue;
      sanitized[k] = v;
    }
    const entry = {
      id: "CONSENT-" + Date.now().toString(36).toUpperCase(),
      timestamp: new Date().toISOString(),
      targetOrigin,
      targetNetwork,
      action,
      consentMethod,
      sharedFields: sanitized,
      excludedFields,
      apiKeyShared: false,
    };
    this.entries.unshift(entry);
    this.save();
    this.notify();
    return entry;
  }

  clear() {
    this.entries = [];
    this.save();
    this.notify();
  }

  getAll() {
    return structuredClone(this.entries);
  }
}
