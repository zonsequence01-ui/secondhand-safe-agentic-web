# Secondhand Safe

**Secondhand Safe** is a three-origin Open Agentic Web network that helps secondhand marketplace buyers verify listings for fair pricing, active product recalls, and payment or meetup scams before messaging a seller or meeting in person.

## Live Origins

| Origin | Role | Manifest | `llms.txt` |
|---|---|---|---|
| [Secondhand Safe — Buyer Desk](https://secondhand-safe-desk.vercel.app/) | Primary buyer workspace, price sanity evaluator, cross-site orchestrator, and irreversible seller-question confirmation | [`agent-manifest.json`](https://secondhand-safe-desk.vercel.app/agent-manifest.json) | [`llms.txt`](https://secondhand-safe-desk.vercel.app/llms.txt) |
| [Public Product Recall Registry](https://secondhand-safe-recalls.vercel.app/) | Independent partner node serving CPSC, Health Canada, and Taiwan BSMI recall lookups via cross-origin action bridge | [`agent-manifest.json`](https://secondhand-safe-recalls.vercel.app/agent-manifest.json) | [`llms.txt`](https://secondhand-safe-recalls.vercel.app/llms.txt) |
| [Meetup & Payment Safety Advisor](https://secondhand-safe-meetup.vercel.app/) | Independent partner node evaluating payment risk, bait pricing, and safe exchange checklists via cross-origin action bridge | [`agent-manifest.json`](https://secondhand-safe-meetup.vercel.app/agent-manifest.json) | [`llms.txt`](https://secondhand-safe-meetup.vercel.app/llms.txt) |

## Architecture

```
Visitor Browser (BYOK API Key & Private Buyer Notes stay strictly local)
│
├── 1. Buyer Desk (https://secondhand-safe-desk.vercel.app)
│     ├── Open Agentic Web browser runtime (runtime/) + BYOK settings (OpenRouter / OpenAI-compatible)
│     ├── Grounded site actions:
│     │     • get_desk_state (read)
│     │     • evaluate_listing_price (read)
│     │     • draft_seller_questions (write)
│     │     • send_seller_questions (irreversible — browser confirmation required)
│     ├── shared/peer-consent-log.js (audits every outbound cross-origin payload)
│     │
│     ├── [Explicit Visitor Consent] ──▶ 2. Recall Registry (https://secondhand-safe-recalls.vercel.app)
│     │                                    └── bridge/action-bridge.html + bridge-actions.js
│     │                                        • search_recalls (U.S. CPSC, Health Canada, Taiwan BSMI)
│     │                                        • get_registry_overview
│     │
│     └── [Explicit Visitor Consent] ──▶ 3. Meetup Safety (https://secondhand-safe-meetup.vercel.app)
│                                          └── bridge/action-bridge.html + bridge-actions.js
│                                              • assess_transaction_risk (FTC, FBI IC3, Taiwan 165)
│                                              • get_safety_overview
```

## Why Three Independent Origins?

Secondhand buying safety is naturally split across independent authorities: no single marketplace owns official government recall databases or anti-fraud payment guidance. With the Open Agentic Web specification, each authority publishes its own static site, grounded actions, and cross-origin `bridge/action-bridge.html` endpoint, while the visitor's browser orchestrates them under strict user consent.

## Key Capabilities

1. **Local Listing & Price Evaluation (Buyer Desk):** Visitors can inspect four real-world secondhand scenarios (a recalled Fisher-Price Rock 'n Play Sleeper, a bait-priced Sony A7 IV requesting a wire deposit, an IKEA MALM dresser subject to tip-over recall checks, and a fairly priced Dyson V15 Detect vacuum) or enter any custom listing.
2. **Cross-Origin Peer Collaboration with Explicit Consent:** The Buyer Desk evaluates local price bands, then asks for visitor consent before calling **Public Product Recall Registry** and **Meetup & Payment Safety Advisor** across origins.
3. **Privacy by Construction:** The visitor's BYOK API key goes only to their chosen model router (OpenRouter free `:free` models or any OpenAI-compatible provider) and never leaves for partner sites. Private buyer notes stay strictly on the Buyer Desk.
4. **Irreversible Action Confirmation:** Drafting seller questions updates the page immediately (`effect: "write"`), while sending questions (`send_seller_questions`) is marked `effect: "irreversible"` so the browser always requires confirmation before dispatching.

## Reusable Community Tool: `shared/peer-consent-log.js`

To help other Open Agentic Web developers surface cross-origin privacy guarantees clearly to visitors, this repository includes a zero-dependency ES module at [`shared/peer-consent-log.js`](./shared/peer-consent-log.js):

```js
import { PeerConsentLog } from "./shared/peer-consent-log.js";

const log = new PeerConsentLog();
log.record({
  targetOrigin: "https://secondhand-safe-recalls.vercel.app",
  targetNetwork: "recall_registry",
  action: "search_recalls",
  sharedFields: { brand: "Fisher-Price", model: "Rock 'n Play Sleeper", category: "baby-gear" },
  excludedFields: ["byokApiKey", "privateNotes"],
});
```

It automatically strips secret-like keys (`key`, `token`, `secret`, `password`, `auth`), persists an inspectable audit trail in `localStorage`, and notifies UI drawers whenever a cross-origin request is approved.

## Repository Structure

```
secondhand-safe/
├── buyer-desk/          # Main agentic site (secondhand_safe_buyer_desk)
├── recall-registry/     # Partner site #1 (recall_registry) with bridge/bridge-actions.js
├── meetup-safety/       # Partner site #2 (meetup_safety_advisor) with bridge/bridge-actions.js
├── shared/
│   └── peer-consent-log.js  # Reusable cross-site consent audit log
├── LICENSE              # Apache-2.0
└── README.md
```

## Conformance Verification

All three sites bundle the unmodified Open Agentic Web browser runtime (`runtime/`), serve `agent-manifest.json`, `links.json`, `llms.txt`, and their network definitions with `Access-Control-Allow-Origin: *`, and pass Cognizant's official `conformance/check_site.mjs` validator across file checks (`S1–S2`, `M1–M5`, `L1`, `N1–N12`, `F1`, `R1`) and browser page checks (`P1`, `P3`, `P4`, `P5`, `P6`):

```bash
node conformance/check_site.mjs https://secondhand-safe-desk.vercel.app/
node conformance/check_site.mjs https://secondhand-safe-recalls.vercel.app/
node conformance/check_site.mjs https://secondhand-safe-meetup.vercel.app/
```

## License

Copyright 2026 Po-Hsien Li. Licensed under the [Apache License 2.0](./LICENSE).
