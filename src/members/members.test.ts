import { describe, expect, it } from "vitest";

import { AdminClient } from "../client.js";
import { createFetchStub, pathOf, queryOf } from "../internal/test-support.js";

const BASE = "https://api.test";
const memberJson =
  '{"user_id":"u1","display_name":"Ada","email":"ada@example.com","role":"owner",' +
  '"joined_at":"2026-01-01T00:00:00Z"}';
const inviteJson =
  '{"id":"i1","email":"new@example.com","role":"operator","status":"pending",' +
  '"expires_at":"2026-01-08T00:00:00Z","created_at":"2026-01-01T00:00:00Z"}';

function makeClient(fetchImpl: ReturnType<typeof createFetchStub>["fetch"]): AdminClient {
  return new AdminClient({ baseUrl: BASE, token: "t", fetch: fetchImpl });
}

describe("MembersClient", () => {
  it("lists members with pagination", async () => {
    const stub = createFetchStub(() => ({
      status: 200,
      body: `[${memberJson}]`,
      headers: { "X-Next-Page-Token": "next" },
    }));
    const page = await makeClient(stub.fetch).workspace("acme").members().list({ pageSize: 10 });

    expect(pathOf(stub.calls[0])).toBe("/v1/tenants/acme/members");
    expect(queryOf(stub.calls[0]).get("page_size")).toBe("10");
    expect(page.firstPage.nextPageToken).toBe("next");
    expect(page.firstPage.items[0]?.role).toBe("owner");
  });

  it("replaces a role and removes a member", async () => {
    const stub = createFetchStub((request) =>
      request.method === "PUT" ? { status: 200, body: memberJson } : { status: 204 },
    );
    const members = makeClient(stub.fetch).workspace("acme").members();

    const updated = await members.replaceRole("u1", "operator");
    expect(updated.role).toBe("owner");
    expect(stub.calls[0]?.body).toBe('{"role":"operator"}');

    await members.remove("u1");
    expect(stub.calls[1]?.method).toBe("DELETE");
    expect(pathOf(stub.calls[1])).toBe("/v1/tenants/acme/members/u1");
  });

  it("creates an invite", async () => {
    const stub = createFetchStub(() => ({ status: 201, body: inviteJson }));
    const invite = await makeClient(stub.fetch)
      .workspace("acme")
      .members()
      .createInvite({ email: "new@example.com", role: "operator" });

    expect(pathOf(stub.calls[0])).toBe("/v1/tenants/acme/members/invites");
    expect(stub.calls[0]?.body).toBe('{"email":"new@example.com","role":"operator"}');
    expect(invite.status).toBe("pending");
  });
});
