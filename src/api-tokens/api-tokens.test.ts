import { describe, expect, it } from "vitest";

import { AdminClient } from "../client.js";
import { createFetchStub, pathOf, queryOf } from "../internal/test-support.js";

const BASE = "https://api.test";
const tokenJson =
  '{"id":"t1","name":"CI","scopes":["domains.read"],"created_by":"u1",' +
  '"created_at":"2026-01-01T00:00:00Z","expires_at":null,"last_used_at":null}';
const issuedJson = `{"token":"secret","api_token":${tokenJson}}`;

function makeClient(fetchImpl: ReturnType<typeof createFetchStub>["fetch"]): AdminClient {
  return new AdminClient({ baseUrl: BASE, token: "t", fetch: fetchImpl });
}

describe("APITokensClient", () => {
  it("lists API tokens with pagination", async () => {
    const stub = createFetchStub(() => ({
      status: 200,
      body: `[${tokenJson}]`,
      headers: { "X-Next-Page-Token": "next" },
    }));
    const page = await makeClient(stub.fetch).workspace("acme").apiTokens().list({ pageSize: 5 });

    expect(pathOf(stub.calls[0])).toBe("/v1/tenants/acme/api-tokens");
    expect(queryOf(stub.calls[0]).get("page_size")).toBe("5");
    expect(page.firstPage.nextPageToken).toBe("next");
    expect(page.firstPage.items[0]?.name).toBe("CI");
  });

  it("creates and revokes a token", async () => {
    const stub = createFetchStub((request) =>
      request.method === "POST" ? { status: 201, body: issuedJson } : { status: 204 },
    );
    const client = makeClient(stub.fetch).workspace("acme").apiTokens();

    const issued = await client.create({ name: "CI", scopes: ["domains.read"] });
    expect(issued.token).toBe("secret");
    expect(stub.calls[0]?.body).toBe('{"name":"CI","scopes":["domains.read"]}');

    await client.revoke("t1");
    expect(stub.calls[1]?.method).toBe("DELETE");
    expect(pathOf(stub.calls[1])).toBe("/v1/tenants/acme/api-tokens/t1");
  });
});
