// Public read actions shared with partner agentic sites via the action bridge.
import { SAFETY_OVERVIEW, assessTransactionRisk } from "../js/safety-data.js";

const EVERY_SITE = ["*"];

export function registerActions(actions) {
  actions.register({
    name: "get_safety_overview",
    description: "Read supported payment risk profiles, categories, and official anti-fraud sources.",
    effect: "read",
    availability: "bridge",
    callerOrigins: EVERY_SITE,
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => structuredClone(SAFETY_OVERVIEW),
  });

  actions.register({
    name: "assess_transaction_risk",
    description: "Assess secondhand transaction risk based on item category, payment method, meetup type, asking price, and seller behavior.",
    effect: "read",
    availability: "bridge",
    callerOrigins: EVERY_SITE,
    inputSchema: {
      type: "object",
      properties: {
        category: { type: "string", description: "Item category: baby-gear, electronics, furniture, appliances, fitness, general." },
        paymentMethod: { type: "string", description: "One of: cash-in-person, platform-escrow, instant-transfer-on-site, prepay-bank-wire, external-courier-link, gift-card-crypto." },
        meetupType: { type: "string", description: "One of: public-zone, seller-home-alone, isolated-parking, shipping-off-platform." },
        askingPriceUsd: { type: "number", description: "Seller asking price in USD." },
        marketLowUsd: { type: "number", description: "Typical low secondhand market price in USD." },
        sellerBehavior: { type: "string", description: "Observed seller messages or conditions." }
      },
      additionalProperties: false
    },
    execute: (input) => assessTransactionRisk(input || {}),
  });
}
