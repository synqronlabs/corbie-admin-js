import { describe, expect, it } from "vitest";

import { AdminClient } from "../client.js";
import { createFetchStub, pathOf } from "../internal/test-support.js";
import { connectedAppInstallationStatus } from "../models/connected-apps.js";

const BASE = "https://api.test";
const activeInstallationJson =
  '{"id":"i1","app_name":"Acme","client_id":"client-1","scopes":["rules.read"],' +
  '"status":"active","approved_at":"2026-01-01T00:00:00Z","last_used_at":null}';
const revokedInstallationJson =
  '{"id":"i2","app_name":"Legacy","client_id":"client-2","scopes":[],' +
  '"status":"revoked","approved_at":"2025-12-01T00:00:00Z",' +
  '"revoked_at":"2026-01-02T00:00:00Z"}';
function makeClient(fetchImpl: ReturnType<typeof createFetchStub>["fetch"]): AdminClient {
  return new AdminClient({ baseUrl: BASE, token: "t", fetch: fetchImpl });
}

describe("ConnectedAppsClient", () => {
  it("lists active and revoked installations, newest first", async () => {
    const stub = createFetchStub(() => ({
      status: 200,
      body: `[${activeInstallationJson},${revokedInstallationJson}]`,
    }));
    const installations = await makeClient(stub.fetch).workspace("acme").connectedApps().list();

    expect(pathOf(stub.calls[0])).toBe("/v1/tenants/acme/connected-apps");
    expect(installations).toHaveLength(2);
    expect(installations[0]?.scopes).toEqual(["rules.read"]);
    expect(installations[0]?.appName).toBe("Acme");
    expect(installations[0]?.status).toBe(connectedAppInstallationStatus.active);
    expect(installations[0]?.revokedAt).toBeUndefined();
    expect(installations[0]?.lastUsedAt).toBeNull();
    expect(installations[1]?.status).toBe(connectedAppInstallationStatus.revoked);
    expect(installations[1]?.revokedAt).toBe("2026-01-02T00:00:00Z");
  });

  it("revokes an installation", async () => {
    const stub = createFetchStub(() => ({ status: 204 }));
    const revoked = await makeClient(stub.fetch).workspace("acme").connectedApps().revoke("i1");
    expect(revoked).toBe(true);
    expect(stub.calls[0]?.method).toBe("DELETE");
    expect(pathOf(stub.calls[0])).toBe("/v1/tenants/acme/connected-apps/i1");
  });
});
