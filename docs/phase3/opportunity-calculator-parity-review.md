# Opportunity calculator production-baseline parity review

Reviewed the current production baseline `origin/main` against this PR's extracted model and submission flow.

- Countries/currencies: Australia/AUD, United States/USD, Singapore/SGD and India/INR.
- Inputs and assumptions retained: 160 working hours/month, 8 working hours/day, 20,000 invoices/month maximum, 80% default improvement, country-specific monthly employee cost, subscription and per-invoice cost.
- Formulas retained: monthly invoice processing hours; employee hourly cost; current processing cost; hours and gross value returned; subscription plus variable cost; net opportunity; projected processing cost; ROI; annual totals; FTE capacity and cost reduction.
- Report content: customer summary and sections 01–05. The backend uses a versioned PDF template and snapshot-based regeneration.
- Existing calculator functionality retained: Copy my results, calculator controls, the Book a call links and navigation.
- Submission flow: strict frontend validation, server recalculation, Turnstile token refresh on expiration/retry, idempotency reuse for unchanged details and key rotation when submitted values change. The success message reflects acceptance/queueing, not completed email delivery.
- Disabled behavior: the API remains feature-flagged off by default and returns the disabled response; the UI presents an unavailable/disabled submission result.

Evidence: `tests/opportunity-calculator-model.test.mjs` covers country defaults, formulas and zero case; QVM `test/unit/opportunityAssessment.test.js` covers all country/currency pairs, bounds and calculation outputs. `npm test` passes 25 frontend tests. No production browser or live API was used in this review.
