# Secondhand Safe

**Secondhand Safe** is a three-origin Open Agentic Web network that helps secondhand marketplace buyers verify listings for fair pricing, active product recalls, and payment/meetup scams before messaging a seller or meeting in person.

## Live Origins

| Origin | Role | Manifest |
|---|---|---|
| [Secondhand Safe — Buyer Desk](https://secondhand-safe-desk.vercel.app/) | Primary buyer workspace, price sanity evaluator, cross-site orchestrator, and irreversible seller-question confirmation | `/agent-manifest.json` |
| [Public Product Recall Registry](https://secondhand-safe-recalls.vercel.app/) | Independent partner node serving CPSC, Health Canada, and Taiwan BSMI recall lookups via cross-origin action bridge | `/agent-manifest.json` |
| [Meetup & Payment Safety Advisor](https://secondhand-safe-meetup.vercel.app/) | Independent partner node evaluating payment risk, bait pricing, and safe exchange checklists via cross-origin action bridge | `/agent-manifest.json` |

## How It Works

1. **Local Listing & Price Evaluation (Buyer Desk):** A visitor picks one of four real-world secondhand scenarios (e.g. a recalled Fisher-Price Rock 'n Play Sleeper, an underpriced Sony A7 IV requesting a wire deposit, an IKEA MALM dresser, or a fairly priced Dyson V15 vacuum) or enters any custom listing.
2. **Cross-Origin Peer Collaboration with Explicit Consent:** The Buyer Desk agent evaluates local price bands, then asks the visitor's consent before contacting the **Public Product Recall Registry** and **Meetup & Payment Safety Advisor** on separate HTTPS origins via their `bridge/action-bridge.html` endpoints.
3. **Privacy by Construction:** The visitor's BYOK API key goes only to their chosen model router (OpenRouter free `:free` models or any OpenAI-compatible provider) and is never sent to partner origins. Private buyer notes stay local to the Buyer Desk.
4. **Irreversible Action Confirmation:** Drafting verification questions for a seller updates the page immediately (`effect: "write"`), while sending questions (`send_seller_questions`) is marked `effect: "irreversible"` so the browser always asks the visitor to confirm before dispatching.
5. **Reusable Community Tool (`shared/peer-consent-log.js`):** A standalone, dependency-free browser module that logs every cross-origin peer request, destination origin, exact shared JSON fields, and redacted private fields so visitors can inspect what left the page.

## Repository Structure

```
secondhand-safe/
├── buyer-desk/          # Main agentic site (secondhand_safe_buyer_desk)
├── recall-registry/     # Partner site #1 (recall_registry) with bridge/bridge-actions.js
├── meetup-safety/       # Partner site #2 (meetup_safety_advisor) with bridge/bridge-actions.js
├── shared/
│   └── peer-consent-log.js  # Reusable cross-site consent audit log for Open Agentic Web apps
├── LICENSE              # Apache-2.0
└── README.md
```

## Conformance Verification

Each site bundles the unmodified Open Agentic Web browser runtime (`runtime/`), serves `agent-manifest.json`, `links.json`, and its network definition with `Access-Control-Allow-Origin: *`, and passes Cognizant's official `conformance/check_site.mjs` validator:

```bash
node conformance/check_site.mjs https://secondhand-safe-desk.vercel.app/
node conformance/check_site.mjs https://secondhand-safe-recalls.vercel.app/
node conformance/check_site.mjs https://secondhand-safe-meetup.vercel.app/
```

## License

Copyright 2026 Po-Hsien Li. Licensed under the [Apache License 2.0](./LICENSE).
