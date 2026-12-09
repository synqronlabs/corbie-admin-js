import { describe, expect, it } from "vitest";

import { AdminClient } from "../client.js";
import { createFetchStub, pathOf } from "../internal/test-support.js";

const BASE = "https://api.test";
const reputationJson =
  '{"tenant_id":"t1","score":87,"consecutive_negative_count":1,' +
  '"successful_delivery_count":120,"successes_since_negative":4,' +
  '"negative_feedback_count":2,"last_positive_at":null,' +
  '"last_negative_at":"2026-01-01T00:00:00Z","updated_at":"2026-01-02T00:00:00Z"}';
function makeClient(fetchImpl: ReturnType<typeof createFetchStub>["fetch"]): AdminClient {
  return new AdminClient({ baseUrl: BASE, token: "t", fetch: fetchImpl });
}

describe("DeliverabilityClient", () => {
  it("reads workspace reputation", async () => {
    const stub = createFetchStub(() => ({ status: 200, body: reputationJson }));
    const reputation = await makeClient(stub.fetch).workspace("acme").deliverability().reputation();

    expect(pathOf(stub.calls[0])).toBe("/v1/tenants/acme/reputation");
    expect(reputation.score).toBe(87);
    expect(reputation.consecutiveNegativeCount).toBe(1);
    expect(reputation.lastPositiveAt).toBeNull();
  });
});
