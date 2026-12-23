// Grounded site actions for Secondhand Safe Buyer Desk.
import { PARTNERS, SAMPLE_LISTINGS, evaluateListingPrice, buildSellerQuestions } from "./js/buyer-data.js";

function getActiveListing() {
  if (typeof window !== "undefined" && typeof window.getDeskListing === "function") {
    return window.getDeskListing();
  }
  return SAMPLE_LISTINGS[0];
}

export function registerActions(actions) {
  actions.register({
    name: "get_desk_state",
    description: "Read the active secondhand listing on the Buyer Desk, sample listings, and partner site links.",
    effect: "read",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => ({
      site: "Secondhand Safe Buyer Desk",
      activeListing: getActiveListing(),
      sampleListings: SAMPLE_LISTINGS.map(({ id, title, brand, model, category, askingPriceUsd }) => ({
        id, title, brand, model, category, askingPriceUsd
      })),
      partners: structuredClone(PARTNERS),
    }),
  });

  actions.register({
    name: "evaluate_listing_price",
    description: "Check whether a secondhand listing's asking price is fair, suspiciously low, or above typical secondhand market ranges.",
    effect: "read",
    inputSchema: {
      type: "object",
      properties: {
        brand: { type: "string", description: "Brand or manufacturer." },
        model: { type: "string", description: "Product model." },
        category: { type: "string", description: "Item category." },
        askingPriceUsd: { type: "number", description: "Asking price in USD." }
      },
      required: ["brand", "model", "askingPriceUsd"],
      additionalProperties: false
    },
    execute: (input) => evaluateListingPrice(input || {}),
  });

  actions.register({
    name: "draft_seller_questions",
    description: "Draft tailored safety and verification questions for the seller and display them in the Buyer Desk draft panel.",
    effect: "write",
    inputSchema: {
      type: "object",
      properties: {
        brand: { type: "string" },
        model: { type: "string" },
        category: { type: "string" },
        recallMatched: { type: "boolean" },
        paymentRiskCritical: { type: "boolean" }
      },
      required: ["brand", "model"],
      additionalProperties: false
    },
    execute: (input) => {
      const questions = buildSellerQuestions(input || {});
      if (typeof window !== "undefined" && typeof window.setDraftedQuestions === "function") {
        window.setDraftedQuestions(questions);
      }
      return { ok: true, questions };
    },
  });

  actions.register({
    name: "send_seller_questions",
    description: "Send the drafted verification questions to the seller's listing inbox. Cannot be undone once dispatched.",
    effect: "irreversible",
    inputSchema: {
      type: "object",
      properties: {
        listingTitle: { type: "string", description: "Title of the listing being inquired about." },
        message: { type: "string", description: "The verification message to send to the seller." }
      },
      required: ["listingTitle", "message"],
      additionalProperties: false
    },
    execute: ({ listingTitle, message }) => {
      const receipt = {
        receiptId: "MSG-" + Date.now().toString(36).toUpperCase(),
        listingTitle: String(listingTitle).trim(),
        message: String(message).trim(),
        sentAt: new Date().toISOString(),
        status: "dispatched-to-listing-thread"
      };
      if (typeof window !== "undefined" && typeof window.recordSentReceipt === "function") {
        window.recordSentReceipt(receipt);
      }
      return { ok: true, receipt };
    },
  });
}
