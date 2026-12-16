import { describe, expect, it } from "vitest";

import { AdminClient } from "../client.js";
import { createFetchStub, pathOf, queryOf } from "../internal/test-support.js";
import { domainStatus } from "../models/domains.js";
import { Domain } from "./entity.js";

const BASE = "https://api.test";

const domainJson =
  '{"id":"d1","tenant_id":"t1","domain_name":"example.com","verification_token":"tok",' +
  '"sending_enabled":true,"dkim_active_selector":"s1",' +
  '"dkim_rotated_at":"2026-12-01T00:00:00Z","dkim_rotation_requested_at":null,' +
  '"spf_verified":false,"dkim_verified":false,"dmarc_verified":false,' +
  '"dmarc_report_address":null,"dns_last_checked_at":null,"status":"pending",' +
  '"required_customer_records":[{"purpose":"ownership","name":"_corbie.example.com",' +
  '"type":"TXT","value":"tok","verified":false}]}';

const grantJson =
  '{"listener_id":"l1","listener_display_name":"Outbound","listener_type":"submission",' +
  '"stream_type":"transactional","domain_status":"verified"}';

function makeClient(fetchImpl: ReturnType<typeof createFetchStub>["fetch"]): AdminClient {
  return new AdminClient({ baseUrl: BASE, token: "t", fetch: fetchImpl });
}

describe("DomainsClient", () => {
  it("creates a hydrated domain and serializes the request", async () => {
    const stub = createFetchStub(() => ({ status: 201, body: domainJson }));
    const domain = await makeClient(stub.fetch)
      .workspace("acme")
      .domains()
      .create("example.com", "dmarc@example.com");

    expect(domain).toBeInstanceOf(Domain);
    expect(domain.id).toBe("d1");
    expect(domain.domainName).toBe("example.com");
    expect(domain.status).toBe(domainStatus.pending);
    expect(domain.requiredCustomerRecords).toHaveLength(1);
    expect(domain.requiredCustomerRecords[0]?.type).toBe("TXT");
    expect(pathOf(stub.calls[0])).toBe("/v1/tenants/acme/domains");
    expect(stub.calls[0]?.body).toContain('"dmarc_report_address":"dmarc@example.com"');
  });

  it("gets a domain by id and rebinds operations to the id path", async () => {
    const stub = createFetchStub(() => ({ status: 200, body: domainJson }));
    const domain = await makeClient(stub.fetch).workspace("acme").domains().get("d1");
    expect(pathOf(stub.calls[0])).toBe("/v1/tenants/acme/domains/d1");

    await domain.reload();
    expect(pathOf(stub.calls[1])).toBe("/v1/tenants/acme/domains/d1");

    await domain.replace("dmarc@example.com");
    expect(stub.calls[2]?.method).toBe("PUT");
    expect(stub.calls[2]?.body).toBe(
      '{"dmarc_report_address":"dmarc@example.com","sending_enabled":true}',
    );

    await domain.replace(null, false);
    expect(stub.calls[3]?.body).toBe('{"dmarc_report_address":null,"sending_enabled":false}');

    await domain.replace({ dmarcReportAddress: "dmarc@example.com", sendingEnabled: true });
    expect(stub.calls[4]?.body).toBe(
      '{"dmarc_report_address":"dmarc@example.com","sending_enabled":true}',
    );
  });

  it("replaces a domain through the collection client", async () => {
    const stub = createFetchStub(() => ({ status: 200, body: domainJson }));
    const domain = await makeClient(stub.fetch)
      .workspace("acme")
      .domains()
      .replace("d1", { dmarcReportAddress: null, sendingEnabled: false });
    expect(pathOf(stub.calls[0])).toBe("/v1/tenants/acme/domains/d1");
    expect(stub.calls[0]?.method).toBe("PUT");
    expect(stub.calls[0]?.body).toBe('{"dmarc_report_address":null,"sending_enabled":false}');
    expect(domain.id).toBe("d1");
  });

  it("rotates a domain DKIM key through the client and entity", async () => {
    const stub = createFetchStub(() => ({
      status: 202,
      body: domainJson.replace(
        '"dkim_rotation_requested_at":null',
        '"dkim_rotation_requested_at":"2026-12-16T00:00:00Z"',
      ),
    }));
    const domains = makeClient(stub.fetch).workspace("acme").domains();
    const rotated = await domains.rotateDkimKey("d1");
    expect(stub.calls[0]?.method).toBe("POST");
    expect(pathOf(stub.calls[0])).toBe("/v1/tenants/acme/domains/d1/dkim-rotation");
    expect(rotated.dkimRotationRequestedAt).toBe("2026-12-16T00:00:00Z");

    const domain = await domains.get("d1");
    const fromEntity = await domain.rotateDkimKey();
    expect(stub.calls[2]?.method).toBe("POST");
    expect(pathOf(stub.calls[2])).toBe("/v1/tenants/acme/domains/d1/dkim-rotation");
    expect(fromEntity.id).toBe("d1");
  });

  it("lists listener grants", async () => {
    const stub = createFetchStub((request) =>
      request.url.includes("listener-grants")
        ? { status: 200, body: `[${grantJson}]` }
        : { status: 200, body: domainJson },
    );
    const domain = await makeClient(stub.fetch).workspace("acme").domains().get("d1");
    const grants = await domain.listenerGrants();
    const list = await grants.toArray();

    expect(pathOf(stub.calls[1])).toBe("/v1/tenants/acme/domains/d1/listener-grants");
    expect(list).toHaveLength(1);
    expect(list[0]?.listenerType).toBe("submission");
  });

  it("deletes once and is idempotent per instance", async () => {
    const stub = createFetchStub((request) =>
      request.method === "DELETE" ? { status: 204 } : { status: 200, body: domainJson },
    );
    const domain = await makeClient(stub.fetch).workspace("acme").domains().get("d1");

    await expect(domain.delete()).resolves.toBe(true);
    expect(domain.isDeleted).toBe(true);
    await expect(domain.delete()).resolves.toBe(true);
    expect(stub.calls.filter((call) => call.method === "DELETE")).toHaveLength(1);
    expect(pathOf(stub.calls[1])).toBe("/v1/tenants/acme/domains/d1");
  });

  it("builds typed filters from a single options object", async () => {
    const stub = createFetchStub(() => ({ status: 200, body: "[]" }));
    const paged = await makeClient(stub.fetch).workspace("acme").domains().list({
      search: "example.com",
      status: domainStatus.verified,
      dkimVerified: true,
      sendingEnabled: false,
      pageSize: 50,
    });
    await paged.toArray();

    const params = queryOf(stub.calls[0]);
    expect(params.get("q")).toBe("example.com");
    expect(params.get("status")).toBe("verified");
    expect(params.get("dkim_verified")).toBe("true");
    expect(params.get("sending_enabled")).toBe("false");
    expect(params.get("page_size")).toBe("50");
  });

  it("rejects invalid filters before sending", async () => {
    const stub = createFetchStub(() => ({ status: 200, body: "[]" }));
    const domains = makeClient(stub.fetch).workspace("acme").domains();
    await expect(domains.list({ search: "ab" })).rejects.toThrow("at least 3 characters");
    await expect(domains.list({ pageSize: 0 })).rejects.toThrow("between 1 and 500");
    expect(stub.calls).toHaveLength(0);
  });
});

describe("Domain entity", () => {
  it("exposes the delegated data accessors", async () => {
    const stub = createFetchStub(() => ({ status: 200, body: domainJson }));
    const domain = await makeClient(stub.fetch).workspace("acme").domains().get("d1");

    expect(domain.tenantId).toBe("t1");
    expect(domain.verificationToken).toBe("tok");
    expect(domain.sendingEnabled).toBe(true);
    expect(domain.dkimActiveSelector).toBe("s1");
    expect(domain.dkimRotatedAt).toBe("2026-12-01T00:00:00Z");
    expect(domain.dkimRotationRequestedAt).toBeNull();
    expect(domain.spfVerified).toBe(false);
    expect(domain.dkimVerified).toBe(false);
    expect(domain.dmarcVerified).toBe(false);
    expect(domain.dmarcReportAddress).toBeNull();
    expect(domain.dnsLastCheckedAt).toBeNull();
    expect(domain.data.id).toBe("d1");
  });
});
