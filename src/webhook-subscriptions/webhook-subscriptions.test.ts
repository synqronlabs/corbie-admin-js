import { describe, expect, it } from "vitest";

import { AdminClient } from "../client.js";
import { createFetchStub, pathOf, queryOf } from "../internal/test-support.js";
import { webhookEventType } from "../models/webhook-subscriptions.js";
import { WebhookSubscription } from "./entity.js";

const BASE = "https://api.test";
const subscriptionJson =
  '{"id":"sub1","tenant_id":"t1","listener_id":"l1","webhook_endpoint_id":"w1",' +
  '"event_types":["accepted","attempt"],"created_at":"2026-12-15T00:00:00Z"}';
const listenerJson =
  '{"id":"l1","tenant_id":"t1","display_name":"Outbound","listener_type":"submission",' +
  '"stream_type":"transactional","rspamd_scanning_enabled":false,"script_body_access":false}';

function makeClient(fetchImpl: ReturnType<typeof createFetchStub>["fetch"]): AdminClient {
  return new AdminClient({ baseUrl: BASE, token: "t", fetch: fetchImpl });
}

describe("WebhookSubscriptionsClient", () => {
  it("lists subscriptions through the listener and workspace accessors", async () => {
    const stub = createFetchStub((request) =>
      request.url.includes("/listeners/l1?") || request.url.endsWith("/listeners/l1")
        ? { status: 200, body: listenerJson }
        : { status: 200, body: `[${subscriptionJson}]` },
    );
    const client = makeClient(stub.fetch);

    const paged = await client
      .workspace("acme")
      .listeners()
      .get("l1")
      .then((listener) => listener.webhookSubscriptions().list({ pageSize: 25 }));
    const list = await paged.toArray();

    expect(pathOf(stub.calls[1])).toBe("/v1/tenants/acme/listeners/l1/webhook-subscriptions");
    expect(queryOf(stub.calls[1]).get("page_size")).toBe("25");
    expect(list).toHaveLength(1);
    expect(list[0]).toBeInstanceOf(WebhookSubscription);
    expect(list[0]?.webhookEndpointId).toBe("w1");
    expect(list[0]?.eventTypes).toEqual(["accepted", "attempt"]);

    await makeClient(stub.fetch)
      .workspace("acme")
      .webhookSubscriptions("l1")
      .list()
      .then((collection) => collection.toArray());
    expect(pathOf(stub.calls.at(-1))).toBe("/v1/tenants/acme/listeners/l1/webhook-subscriptions");
  });

  it("creates, reads, replaces, and deletes subscriptions", async () => {
    const replacedJson = subscriptionJson.replace('["accepted","attempt"]', '["fault"]');
    const stub = createFetchStub((request) => {
      if (request.method === "POST") {
        return { status: 201, body: subscriptionJson };
      }
      if (request.method === "PUT") {
        return { status: 200, body: replacedJson };
      }
      if (request.method === "DELETE") {
        return { status: 204 };
      }
      return { status: 200, body: subscriptionJson };
    });
    const subscriptions = makeClient(stub.fetch).workspace("acme").webhookSubscriptions("l1");

    const created = await subscriptions.create({
      webhookEndpointId: "w1",
      eventTypes: [webhookEventType.accepted, webhookEventType.attempt],
    });
    expect(stub.calls[0]?.method).toBe("POST");
    expect(pathOf(stub.calls[0])).toBe("/v1/tenants/acme/listeners/l1/webhook-subscriptions");
    expect(stub.calls[0]?.body).toBe(
      '{"webhook_endpoint_id":"w1","event_types":["accepted","attempt"]}',
    );
    expect(created.id).toBe("sub1");
    expect(created.listenerId).toBe("l1");
    expect(created.createdAt).toBe("2026-12-15T00:00:00Z");

    const fetched = await subscriptions.get("sub1");
    expect(pathOf(stub.calls[1])).toBe("/v1/tenants/acme/listeners/l1/webhook-subscriptions/sub1");
    expect(fetched.id).toBe("sub1");

    const replaced = await subscriptions.replace("sub1", [webhookEventType.fault]);
    expect(stub.calls[2]?.method).toBe("PUT");
    expect(stub.calls[2]?.body).toBe('{"event_types":["fault"]}');
    expect(replaced.eventTypes).toEqual(["fault"]);

    const replacedFromEntity = await fetched.replace({ eventTypes: ["*"] });
    expect(stub.calls[3]?.body).toBe('{"event_types":["*"]}');
    expect(replacedFromEntity.id).toBe("sub1");

    await subscriptions.delete("sub1");
    expect(stub.calls[4]?.method).toBe("DELETE");
    expect(pathOf(stub.calls[4])).toBe("/v1/tenants/acme/listeners/l1/webhook-subscriptions/sub1");
  });

  it("validates event types and endpoint ids before sending", async () => {
    const stub = createFetchStub(() => ({ status: 201, body: subscriptionJson }));
    const subscriptions = makeClient(stub.fetch).workspace("acme").webhookSubscriptions("l1");

    await expect(subscriptions.create({ webhookEndpointId: "w1", eventTypes: [] })).rejects.toThrow(
      "must not be empty",
    );
    await expect(
      subscriptions.create({
        webhookEndpointId: "w1",
        eventTypes: ["accepted", "attempt", "fault", "accepted"],
      }),
    ).rejects.toThrow("3 entries or fewer");
    await expect(
      subscriptions.create({
        webhookEndpointId: "w1",
        eventTypes: ["*", "accepted"],
      }),
    ).rejects.toThrow('exactly ["*"]');
    await expect(subscriptions.replace("sub1", ["bogus" as never])).rejects.toThrow(
      "must be one of",
    );
    await expect(
      subscriptions.create({ webhookEndpointId: "  ", eventTypes: ["accepted"] }),
    ).rejects.toThrow("webhook_endpoint_id is required");
    expect(stub.calls).toHaveLength(0);
  });
});
