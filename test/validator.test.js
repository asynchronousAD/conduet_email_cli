import test from "node:test";
import assert from "node:assert/strict";
import { validateEmail } from "../src/validator.js";

test("accepts a compliant email", () => {
  const email = `Hi Jane,

I’m reaching out from Conduet because Riverline handles customer questions around withdrawals, verification, promotions, and account access.

Those workflows can create repeat tickets and require thoughtful agent handoffs when a case needs review.

Conduet helps teams automate common requests, guide agents with consistent replies, and preserve clear escalation paths.

Would you be open to a brief call next week?

Best,
Conduet`;

  assert.equal(validateEmail(email).valid, true);
});

test("rejects hard-ban violations", () => {
  const email = `Hi Jane!

Furthermore, this is fantastic.
This sentence has an em dash — which is not allowed.`;

  const result = validateEmail(email);

  assert.equal(result.valid, false);
  assert.ok(result.errors.length > 0);
});