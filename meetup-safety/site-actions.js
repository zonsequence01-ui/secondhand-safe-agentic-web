// Grounded site actions for the Meetup & Payment Safety Advisor page.
import { SAFETY_OVERVIEW, assessTransactionRisk } from "./js/safety-data.js";

export function registerActions(actions) {
  actions.register({
    name: "get_safety_overview",
    description: "Read supported payment risk profiles, categories, and official anti-fraud sources.",
    effect: "read",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => structuredClone(SAFETY_OVERVIEW),
  });

  actions.register({
    name: "assess_transaction_risk",
    description: "Assess secondhand transaction risk based on item category, payment method, meetup type, asking price, and seller behavior.",
    effect: "read",
    inputSchema: {
      type: "object",
      properties: {
        category: { type: "string" },
        paymentMethod: { type: "string" },
        meetupType: { type: "string" },
        askingPriceUsd: { type: "number" },
        marketLowUsd: { type: "number" },
        sellerBehavior: { type: "string" }
      },
      additionalProperties: false
    },
    execute: (input) => {
      const result = assessTransactionRisk(input || {});
      if (typeof window !== "undefined" && typeof window.renderSafetyResult === "function") {
        window.renderSafetyResult(result);
      }
      return result;
    },
  });

  actions.register({
    name: "save_meetup_plan",
    description: "Save a finalized meetup safety plan and check-in note to this browser.",
    effect: "irreversible",
    inputSchema: {
      type: "object",
      properties: {
        itemName: { type: "string", description: "Item being inspected." },
        location: { type: "string", description: "Planned public meetup location." },
        paymentMethod: { type: "string", description: "Agreed safe payment method." }
      },
      required: ["itemName", "location"],
      additionalProperties: false
    },
    execute: ({ itemName, location, paymentMethod = "cash-in-person" }) => {
      const plan = {
        id: "PLAN-" + Date.now().toString(36).toUpperCase(),
        itemName: String(itemName).trim(),
        location: String(location).trim(),
        paymentMethod: String(paymentMethod).trim(),
        savedAt: new Date().toISOString()
      };
      if (typeof window !== "undefined" && typeof window.addMeetupPlan === "function") {
        window.addMeetupPlan(plan);
      }
      return { ok: true, plan };
    },
  });
}
