import { describe, expect, it } from "vitest";

import { AdminClient } from "../client.js";
import { createFetchStub, pathOf } from "../internal/test-support.js";

const BASE = "https://api.test";
const appId = "123e4567-e89b-12d3-a456-426614174000";
const installationJson =
  '{"id":"i1","tenant_id":"t1","app_id":"' +
  appId +
  '","client_id":"client-1","display_name":"Acme","homepage_url":"https://acme.test",' +
  '"granted_scopes":["rules.read"],"status":"active",' +
  '"granted_by":{"issuer":"https://idp.test","subject":"s1","email":"owner@acme.test"},' +
  '"granted_at":"2026-01-01T00:00:00Z","last_used_at":null}';
function makeClient(fetchImpl: ReturnType<typeof createFetchStub>["fetch"]): AdminClient {
  return new AdminClient({ baseUrl: BASE, token: "t", fetch: fetchImpl });
}

describe("ConnectedAppsClient", () => {
  it("lists live installations, newest first", async () => {
    const stub = createFetchStub(() => ({ status: 200, body: `[${installationJson}]` }));
    const installations = await makeClient(stub.fetch).workspace("acme").connectedApps().list();

    expect(pathOf(stub.calls[0])).toBe("/v1/tenants/acme/connected-apps");
    expect(installations).toHaveLength(1);
    expect(installations[0]?.grantedScopes).toEqual(["rules.read"]);
    expect(installations[0]?.grantedBy.email).toBe("owner@acme.test");
    expect(installations[0]?.lastUsedAt).toBeNull();
  });

  it("revokes an installation", async () => {
    const stub = createFetchStub(() => ({ status: 204 }));
    const revoked = await makeClient(stub.fetch).workspace("acme").connectedApps().revoke("i1");
    expect(revoked).toBe(true);
    expect(stub.calls[0]?.method).toBe("DELETE");
    expect(pathOf(stub.calls[0])).toBe("/v1/tenants/acme/connected-apps/i1");
  });
});
