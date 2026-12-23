// Grounded site actions for the Public Product Recall Registry page.
import { REGISTRY_META, searchRecalls } from "./js/recall-data.js";

export function registerActions(actions) {
  actions.register({
    name: "get_registry_overview",
    description: "Read the recall authorities, categories, and record count covered by the Public Product Recall Registry.",
    effect: "read",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => structuredClone(REGISTRY_META),
  });

  actions.register({
    name: "search_recalls",
    description: "Search public product recall notices by brand, model, category, or free-text query.",
    effect: "read",
    inputSchema: {
      type: "object",
      properties: {
        brand: { type: "string", description: "Manufacturer or brand name." },
        model: { type: "string", description: "Product model name or number." },
        category: { type: "string", description: "Optional category: baby-gear, furniture, electronics, appliances, fitness." },
        query: { type: "string", description: "Optional free-text search term." }
      },
      additionalProperties: false
    },
    execute: (input) => {
      const result = searchRecalls(input || {});
      if (typeof window !== "undefined" && typeof window.renderRecallResults === "function") {
        window.renderRecallResults(result.matches, input?.query || input?.brand || "");
      }
      return result;
    },
  });

  actions.register({
    name: "log_recall_watch",
    description: "Save a recall watch alert for a product brand and model in this browser's watch list.",
    effect: "irreversible",
    inputSchema: {
      type: "object",
      properties: {
        brand: { type: "string", description: "Product brand to watch." },
        model: { type: "string", description: "Product model to watch." }
      },
      required: ["brand", "model"],
      additionalProperties: false
    },
    execute: ({ brand, model }) => {
      const entry = {
        id: "WATCH-" + Date.now().toString(36).toUpperCase(),
        brand: String(brand).trim(),
        model: String(model).trim(),
        createdAt: new Date().toISOString()
      };
      if (typeof window !== "undefined" && typeof window.addRecallWatch === "function") {
        window.addRecallWatch(entry);
      }
      return { ok: true, saved: entry };
    },
  });
}
