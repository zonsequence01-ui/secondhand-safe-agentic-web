// Public read actions shared with partner agentic websites via the action bridge.
import { REGISTRY_META, searchRecalls } from "../js/recall-data.js";

const EVERY_SITE = ["*"];

export function registerActions(actions) {
  actions.register({
    name: "get_registry_overview",
    description: "Read the recall authorities, categories, and record count covered by the Public Product Recall Registry.",
    effect: "read",
    availability: "bridge",
    callerOrigins: EVERY_SITE,
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => structuredClone(REGISTRY_META),
  });

  actions.register({
    name: "search_recalls",
    description: "Search public product recall notices by brand, model, category, or free-text query.",
    effect: "read",
    availability: "bridge",
    callerOrigins: EVERY_SITE,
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
    execute: (input) => searchRecalls(input || {}),
  });
}
