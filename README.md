# Corbie Admin SDK (TypeScript)

[![NPM](https://img.shields.io/npm/v/@corbie-js/admin?label=NPM&color=007ec6&style=for-the-badge)](https://www.npmjs.com/package/@corbie-js/admin)
[![CI](https://img.shields.io/github/actions/workflow/status/synqronlabs/corbie-admin-js/ci.yml?branch=main&label=CI&style=for-the-badge)](https://github.com/synqronlabs/corbie-admin-js/actions/workflows/ci.yml)
[![DOCS](https://img.shields.io/badge/DOCS-API%20REFERENCE-007ec6?style=for-the-badge)](https://synqronlabs.github.io/corbie-admin-js/)
[![LICENSE](https://img.shields.io/badge/LICENSE-APACHE%202.0-007ec6?style=for-the-badge)](./LICENSE)
[![NODE](https://img.shields.io/node/v/@corbie-js/admin?label=NODE&color=fe7d37&style=for-the-badge)](https://nodejs.org)

A TypeScript SDK for the Corbie **control-plane admin API**. It manages a
workspace end to end over the same `/v1` REST surface the customer dashboard
uses: members and invites, API tokens, domains, listeners and listener
credentials, routing scripts, suppressions, recipient sets, auto-reply templates,
forwarding destinations, inbound routes, relays, storage integrations, webhook
endpoints and subscriptions, connected applications, deliverability, quotas,
rate limits, governance, and mail analytics.

Full method and model documentation lives in the
[**API reference**](https://synqronlabs.github.io/corbie-admin-js/).

> **Status:** stable. The public API follows Semantic Versioning; breaking
> changes require a new major release.

## Requirements

- Node.js 20.19 or later.
- Zero runtime dependencies (uses the global `fetch`).

## Install

```sh
pnpm add @corbie-js/admin
# or
npm install @corbie-js/admin
# or
yarn add @corbie-js/admin
```

## Module formats

The package ships dual ESM + CJS builds with type declarations for both, so
either module system works.

**ESM**

```ts
import { AdminClient } from "@corbie-js/admin";
```

**CommonJS**

```js
const { AdminClient } = require("@corbie-js/admin");
```

TypeScript consumers get types automatically (`dist/index.d.ts` for ESM,
`dist/index.d.cts` for CJS).

## Quick start (ESM)

```ts
import { AdminClient, domainStatus } from "@corbie-js/admin";

const token = process.env.CORBIE_TOKEN;
if (token === undefined || token === "") {
  throw new Error("CORBIE_TOKEN is required");
}

const admin = new AdminClient({ token });
const ws = admin.workspace("my-workspace");

// Workspace identity and hold state.
const tenant = await ws.tenant();
console.log(tenant.slug, tenant.status, tenant.held);

// List domains. Pagination is hidden behind an async iterator.
for await (const domain of await ws.domains().list()) {
  console.log(domain.domainName, domain.status, domain.dkimVerified);
}

// Onboard a sending domain and operate on the hydrated entity.
const created = await ws.domains().create("example.com");
if (!created.dkimVerified) {
  await created.replace({ dmarcReportAddress: "dmarc@example.com", sendingEnabled: true });
}
```

---

## Authentication and client configuration

The control plane authenticates every request with a bearer token: a dashboard
session token or a workspace API token. Send it as
`Authorization: Bearer <token>`.

```ts
import { AdminClient, defaultRateLimitConfig } from "@corbie-js/admin";

const admin = new AdminClient({
  baseUrl: "https://api.corbie.sh", // default
  token, // dashboard session token or workspace API token
  apiVersion: "v1", // default
  timeoutMs: 60_000, // default
  rateLimit: { ...defaultRateLimitConfig, maxRetries: 5, maxBackoffMs: 120_000 },
  fetch: customFetch, // optional transport override
});
```

| Option       | Type              | Default                  | Notes                                   |
| ------------ | ----------------- | ------------------------ | --------------------------------------- |
| `baseUrl`    | `string`          | `https://api.corbie.sh`  | Trailing slashes are stripped.          |
| `token`      | `string`          | `""`                     | Bearer token for the workspace.         |
| `apiVersion` | `string`          | `v1`                     | Prefixed to every client-relative path. |
| `rateLimit`  | `RateLimitConfig` | `defaultRateLimitConfig` | Retry behaviour for `429`.              |
| `fetch`      | `FetchLike`       | `globalThis.fetch`       | Transport override.                     |
| `timeoutMs`  | `number`          | `60000`                  | Per-request timeout.                    |

Read-only accessors: `admin.baseUrl`, `admin.apiVersion`, `admin.rateLimit`,
`admin.token`.

### API version

Every client-relative path is prefixed with the configured API version in one
place. Paths that already carry the prefix are left untouched.

```ts
const admin = new AdminClient({ baseUrl, token, apiVersion: "v3" });
// "/tenants/acme/domains" -> /v3/tenants/acme/domains
```

### Rate limiting

When the control plane returns `429`, the client waits for `Retry-After`
(delta-seconds or an HTTP date) and retries **GET** and **DELETE** up to a
bounded number of attempts. `POST` and `PUT` are never retried automatically.

```ts
import { AdminClient, disabledRateLimitConfig } from "@corbie-js/admin";

const admin = new AdminClient({ token, rateLimit: disabledRateLimitConfig });
```

If retries are exhausted, a `RateLimitException` is thrown with `retryAfterMs`
set.

### Cancellation

Every network operation accepts an `AbortSignal` as `options.signal`, the
TypeScript equivalent of a context.

```ts
const controller = new AbortController();
const paged = await ws.domains().list({ signal: controller.signal });
```

---

## Client structure

`AdminClient` is the connection. `admin.workspace(slug)` binds a tenant and
exposes every tenant-scoped collection.

| Owner       | Accessor                           | Manages                                        |
| ----------- | ---------------------------------- | ---------------------------------------------- |
| `Workspace` | `tenant()`                         | Workspace identity and hold state              |
| `Workspace` | `members()`                        | Members, roles, and invites                    |
| `Workspace` | `apiTokens()`                      | Workspace API tokens                           |
| `Workspace` | `domains()`                        | Sending-domain onboarding and DNS verification |
| `Workspace` | `listeners()`                      | Submission and MTA listeners                   |
| `Workspace` | `routingScripts(listenerId)`       | Lua routing scripts and revision history       |
| `Workspace` | `connectedApps()`                  | Connected-application installs                 |
| `Workspace` | `suppressions()`                   | Tenant recipient suppressions                  |
| `Workspace` | `recipientSets()`                  | Reusable recipient collections and members     |
| `Workspace` | `autoReplyTemplates()`             | Auto-reply templates                           |
| `Workspace` | `smtpForwardDestinations()`        | Verified SMTP forwarding destinations          |
| `Workspace` | `inboundRoutes()`                  | Recipient-domain routing to MTA listeners      |
| `Workspace` | `smtpRelays()`                     | Tenant SMTP relay integrations                 |
| `Workspace` | `storageIntegrations()`            | Tenant object-storage integrations             |
| `Workspace` | `webhookEndpoints()`               | Webhook endpoints and secret rotation          |
| `Workspace` | `webhookSubscriptions(listenerId)` | Listener webhook subscriptions                 |
| `Workspace` | `quotas()`                         | Effective tenant quotas and usage              |
| `Workspace` | `mtaRateLimits()`                  | Tenant MTA rate-limit override                 |
| `Workspace` | `deliverability()`                 | Workspace reputation                           |
| `Workspace` | `governance()`                     | Audit log, routing outcomes, IP pools, search  |
| `Workspace` | `mailAnalytics()`                  | Mail activity and delivery aggregates          |

A workspace is a lightweight binding; `admin.workspace("a")` and
`admin.workspace("b")` let you work across tenants from one client.

```ts
const ws = admin.workspace("my-workspace");
ws.slug; // "my-workspace"
```

### Scope

The SDK covers the tenant-bound `/v1/tenants/{slug}/...` administration surface.
Platform-operator routes
(`/v1/platform/...`) and account self-service routes (`/v1/account/...`) are
intentionally out of scope, including billing catalog/checkout, plan changes,
signup, account closure, and platform abuse administration. Use those endpoints
through the low-level request API when a caller already holds the corresponding
platform-operator or account token.

The control-plane API contract is open source in the
[Corbie repository](https://github.com/synqronlabs/corbie/tree/main/openapi).

---

## Core concepts

### Hydrated entities

Reads and creations return an **entity**, not a bare record. The entity wraps the
wire record with the client and path needed to act on the resource, so you can
read it and operate on it directly.

```ts
const domain = await ws.domains().create("example.com");

domain.domainName; // delegated data accessor
domain.data; // raw wire record (DomainData)
domain.isDeleted; // local bookkeeping
await domain.reload(); // refresh the snapshot
await domain.replace({ dmarcReportAddress: "dmarc@example.com", sendingEnabled: true });
for await (const grant of await domain.listenerGrants()) {
  console.log(grant.listenerDisplayName);
}
```

Every entity exposes three things:

- **data** - every field of the underlying record, as a `readonly` getter, plus
  `data` for the raw record.
- **operations** - `reload()`, mutations (`replace`, `update`, `setActive`,
  `rotateSecret`, `rotateDkimKey`, `sendVerification`, …), and `delete()`.
- **children** - strictly-owned collections and singletons:
  `listener.routingScript()`, `listener.credentials()`,
  `listener.webhookSubscriptions()`, `listener.sendingDomainPolicy()`,
  `listener.mtaRateLimit()`, `set.members()`, `domain.listenerGrants()`.

`delete()` is idempotent per instance; `isDeleted` is local bookkeeping for
deletes performed through that instance.

### Pagination

List operations return a `Paged<T>`, an async iterable that fetches pages
lazily. It works with `for await ... of` and collection helpers, so you can map,
filter, or stop early without managing cursors.

```ts
const paged = await ws.domains().list();

for await (const domain of paged) {
  console.log(domain.domainName);
}

const firstTen = await paged.take(10);
const names = await paged.map((domain) => domain.domainName).toArray();
const verified = await paged.filter((domain) => domain.dkimVerified).toArray();
```

#### Manual page control

When you need to drive pagination yourself, pages can fetch their neighbours.

```ts
const paged = await ws.domains().list();

let page = paged.firstPage;
while (page.nextPageToken !== undefined) {
  page = await page.nextPage(); // or page.previousPage()
  console.log(`page of ${page.items.length}`);
}

for await (const each of paged.pages()) {
  // one iteration per page
}
```

`paged.page(cursor)` fetches an arbitrary cursor. Cursors are opaque; never
parse, construct, or persist them.

### Typed filters

Filterable list endpoints accept a single options object with enums for every
closed value set. Unset filters are omitted.

```ts
import { domainStatus } from "@corbie-js/admin";

const verified = await ws.domains().list({
  search: "example.com",
  status: domainStatus.verified,
  dkimVerified: true,
  pageSize: 50,
});
```

`search` requires at least 3 characters; shorter values are rejected locally
with a clear message. `pageSize` must be between 1 and 500.

### Errors

Non-success responses are decoded from the RFC 9457 `application/problem+json`
body and thrown as an `ApiException` or one of its status-specific subclasses.
Every SDK error derives from `CorbieError`. Branch on `code`, which is stable.

```ts
import { ConflictException, NotFoundException, ValidationException } from "@corbie-js/admin";

try {
  await ws.domains().create("example.com");
} catch (error) {
  if (error instanceof NotFoundException) {
    // 404
  } else if (error instanceof ConflictException) {
    // 409
  } else if (error instanceof ValidationException) {
    for (const issue of error.errors) {
      console.error(issue.pointer, issue.code);
    }
  }
}
```

| Exception                   | Status | Notes                              |
| --------------------------- | ------ | ---------------------------------- |
| `BadRequestException`       | `400`  | Malformed request                  |
| `AuthenticationException`   | `401`  | Missing, invalid, or expired token |
| `PermissionDeniedException` | `403`  | Missing scope or tenant access     |
| `NotFoundException`         | `404`  | Not found or not visible           |
| `ConflictException`         | `409`  | Conflicts with current state       |
| `ValidationException`       | `422`  | Semantic rejection; see `errors`   |
| `RateLimitException`        | `429`  | Retried per config, then thrown    |
| `ServerException`           | `5xx`  | Control-plane failure              |
| `ApiException`              | any    | Base class for all API errors      |

Every exception carries `status`, `code`, `title`, `detail`, `traceId`,
`errors`, `problem`, and `retryable`.

### Serialization

- Wire fields are `snake_case`; models are `camelCase` and map automatically.
- Timestamps are ISO-8601 strings.
- Unset optional request fields are omitted; `null` is preserved so it can clear
  a nullable field.
- Create-only secrets are returned once and never on reads:
  `IssuedListenerCredential.secret` and `IssuedWebhookEndpoint.signingSecret`. Store them
  immediately.
- Contract enums are `as const` objects with a derived union
  (`domainStatus.verified`, `listenerType.mta`, …).

### Routing scripts

Each listener has at most one published Lua 5.4 routing script. A listener
without one uses its listener-type default: submission listeners deliver through
the workspace's leased pool for the listener's stream type when one is
available, otherwise a shared pool; MTA listeners drop after acceptance. Reach
the script from `listener.routingScript()` or
`ws.routingScripts(listenerId)`.

```ts
const script = listener.routingScript();

// Save a draft. Validation runs immediately; errors do not discard the draft.
const draft = await script.createRevision(`
function handle(mail, corbie)
  if mail.from.domain == "billing.example" then
    return corbie.forward:smtp{ ref = "billing-dest" }
  end
  return corbie.deliver:shared()
end
`);

if (!draft.publishable) {
  console.error(draft.diagnostics);
} else {
  // Dry-run against a synthesized fixture before going live.
  const result = await script.simulate(draft.revision, {
    fixture: { mailFrom: "billing@billing.example", rcptTo: ["ops@example.com"] },
  });
  console.log(result.terminal, result.intents);

  await script.publish(draft.revision);
}

for await (const revision of await script.listRevisions()) {
  console.log(revision.revision, revision.status, revision.publishable);
}

await script.rollback(draft.revision);
const exported = await script.export();

// Unpublish: the listener runs its listener-type default again.
await script.delete();
```

`setBodyAccess(true)` opts an MTA listener's script into the `mail.body`
methods (`text()`, `attachments()`, and `links()`). Submission listeners cannot
enable it, a script that uses `mail.body` cannot be published or simulated while
body access is off, and body access cannot be turned off while the live script
uses `mail.body`. `delete()` is idempotent and keeps the revision history, so a
later `rollback()` can restore the script.

Simulation fixtures can include `bodyHtml` and `attachments` for MTA listeners
with body access, in addition to the envelope, headers, and `bodyText`.
`sizeBytes` applies to either listener type and defaults to the headers plus
`bodyText`. Each `corbie.http` call in the result reports `timeoutMs`, the
timeout actually applied after the 800 ms maximum and the remaining transaction
budget.

Script intents are the effects a script stages. Their kinds are exposed as
`scriptIntentKind.*`, and the sandbox result uses the
`ScriptSimulationResult` family of models. Routing scripts use the `rules.read`,
`rules.write`, and `rules.publish` scopes.

### Notifications

The notification stream subject identifies an `accepted`, `attempt`, or `fault`
event, and an attempt's `channel` identifies the worker (`smtp` or `s3`). MTA
routing-script faults are sampled (at most one per revision per replica per
minute) and carry `suppressed_faults`. Listener notification settings are read
and updated with `listener.notificationSetting()` and
`listener.updateNotifications(...)`.

A listener can also deliver its client notification events to active webhook
endpoints through webhook subscriptions. Each subscription selects one or more
of `accepted`, `attempt`, and `fault`, or `["*"]` for every event type. Events
are published while notifications are enabled or the listener has at least one
subscription. Deliveries are signed with the endpoint's signing secret, or
carry its stored credential when one is set. An endpoint with a subscription
cannot be deactivated or deleted.

---

## Examples

Common usage for each resource family. This is intentionally not the full API
surface - every method, option, and model is documented in the
[API reference](https://synqronlabs.github.io/corbie-admin-js/) (or run
`pnpm run docs` to build it locally). Every method accepts `options.signal` for
cancellation.

### Workspace

```ts
const tenant = await ws.tenant();
console.log(tenant.slug, tenant.status, tenant.held);
```

### Members - `ws.members()`

```ts
for await (const member of await ws.members().list()) {
  console.log(member.displayName, member.role);
}

const invite = await ws.members().createInvite({
  email: "new@example.com",
  role: "operator",
});
await ws.members().revokeInvite(invite.id);
```

### API tokens - `ws.apiTokens()`

```ts
const issued = await ws.apiTokens().create({
  name: "CI",
  scopes: ["domains.read"],
});
console.log(issued.token); // shown once
await ws.apiTokens().revoke(issued.apiToken.id);
```

### Domains - `ws.domains()`

```ts
const domains = ws.domains();

for await (const domain of await domains.list({ status: domainStatus.verified })) {
  console.log(domain.domainName, domain.status);
}

const domain = await domains.create("example.com", "dmarc@example.com");
await domain.replace({ dmarcReportAddress: "dmarc@example.com", sendingEnabled: true });
await domain.replace(null, false); // switch outbound sending off
await domain.replace({ dmarcReportAddress: "dmarc@example.com", sendingEnabled: true });
await domain.rotateDkimKey();

console.log(domain.dkimActiveSelector, domain.dkimRotatedAt, domain.dkimRotationRequestedAt);

for await (const grant of await domain.listenerGrants()) {
  console.log(grant.listenerDisplayName);
}

await domain.delete();
```

### Listeners - `ws.listeners()`

```ts
const listeners = ws.listeners();

const listener = await listeners.create({
  displayName: "Outbound",
  listenerType: "submission",
  streamType: "transactional",
});

await listener.rename("Outbound primary");
await listener.updateRspamdScanning(true);
await listener.updateNotifications(true);

for await (const mta of await listeners.listMtaListeners()) {
  console.log(mta.displayName, mta.activeScriptRevisionId);
}
```

### Routing scripts - `listener.routingScript()`

```ts
const script = listener.routingScript();

const draft = await script.createRevision(
  "function handle(mail, corbie)\n  return corbie.deliver:shared()\nend\n",
);
await script.simulate(draft.revision, { fixture: { rcptTo: ["ops@example.com"] } });
await script.publish(draft.revision);

for await (const revision of await script.listRevisions()) {
  console.log(revision.revision, revision.status, revision.publishable);
}

await script.setBodyAccess(true); // MTA listeners only
```

### Listener credentials - `listener.credentials()`

```ts
const issued = await listener.credentials().create();
console.log(issued.username, issued.secret); // the secret is returned once

for await (const credential of await listener.credentials().list()) {
  await credential.delete();
}
```

A submission listener's credential authenticates SMTP submission; an MTA
listener's credential authenticates the client notification channel.

### Sending-domain policy - `listener.sendingDomainPolicy()`

```ts
await listener.sendingDomainPolicy().update([{ domainId: domain.id }]);

const policy = await listener.sendingDomainPolicy().get();
console.log(policy.grants);
```

### Listener MTA rate limit - `listener.mtaRateLimit()`

MTA listeners only; throws locally on a submission listener.

```ts
const rateLimit = listener.mtaRateLimit();
const current = await rateLimit.get();

await rateLimit.put({
  messageRatePerMinute: Math.floor(current.inherited.messageRatePerMinute / 2),
  recipientRatePerMinute: Math.floor(current.inherited.recipientRatePerMinute / 2),
  taskRatePerMinute: Math.floor(current.inherited.taskRatePerMinute / 2),
  burst: Math.max(1, Math.floor(current.inherited.burst / 2)),
  maxConcurrency: Math.max(1, Math.floor(current.inherited.maxConcurrency / 2)),
});

await rateLimit.delete();
```

### Suppressions - `ws.suppressions()`

```ts
const suppressions = ws.suppressions();

await suppressions.create({
  emailAddress: "bounce@example.com",
  reason: suppressionReason.bounce,
});

for await (const suppression of await suppressions.list({ search: "example.com" })) {
  console.log(
    suppression.emailAddress,
    suppression.canonicalEmailAddress,
    suppression.reason,
    suppression.systemManaged,
  );
}
```

### Recipient sets - `ws.recipientSets()`

```ts
const set = await ws.recipientSets().create({ setRef: "vip", displayName: "VIP" });

await set.members().add("vip@example.com");
await set.members().batchAdd(["a@example.com", "b@example.com"]);

for await (const member of await set.members().list()) {
  console.log(member.emailAddress, member.addedAt);
}
```

### Auto-reply templates - `ws.autoReplyTemplates()`

```ts
const template = await ws.autoReplyTemplates().create({
  templateRef: "out-of-office",
  displayName: "Out of office",
  fromAddress: "noreply@example.com",
  subject: "We received your message",
  textBody: "We will get back to you shortly.",
});

await template.setActive(true);

// List/get return only a masked summary; read the stored content explicitly.
const stored = await template.getContent();
console.log(stored.subject, stored.textBody, stored.htmlBody, stored.headers);
```

### SMTP forward destinations - `ws.smtpForwardDestinations()`

```ts
const destination = await ws.smtpForwardDestinations().create({
  destinationRef: "billing",
  displayName: "Billing",
  emailAddress: "billing@example.com",
});

await destination.sendVerification();
```

### Inbound routes - `ws.inboundRoutes()`

```ts
const route = await ws.inboundRoutes().create({
  mtaListenerId: listener.id,
  domainName: "inbound.example.com",
});

await route.update({ mtaListenerId: listener.id, domainName: "inbound2.example.com" });
```

### SMTP relays - `ws.smtpRelays()`

```ts
await ws.smtpRelays().create({
  relayRef: "primary",
  displayName: "Primary relay",
  host: "smtp.example.com",
  port: 587,
  username: "user",
  password: "secret",
});

for await (const relay of await ws.smtpRelays().list()) {
  console.log(relay.relayRef, relay.isActive, relay.host, relay.port, relay.password?.length);
}
```

### Storage integrations - `ws.storageIntegrations()`

```ts
await ws.storageIntegrations().create({
  storageRef: "archive",
  displayName: "Archive",
  accessKey: "key",
  secretKey: "secret",
  bucketName: "bucket",
  region: "us-east-1",
  endpointUrl: "", // empty selects the AWS endpoint of the region
  forcePathStyle: false,
});

const stored = await ws.storageIntegrations().getByRef("archive");
console.log(stored.bucketName, stored.region, stored.secretKey?.length);
```

### Webhook endpoints - `ws.webhookEndpoints()`

```ts
const endpoint = await ws.webhookEndpoints().create({
  webhookRef: "billing-events",
  displayName: "Billing events",
  targetUrl: "https://example.com/hooks",
});
console.log(endpoint.signingSecret); // returned once

const rotated = await endpoint.rotateSecret();
console.log(rotated.signingSecret);

// Authenticate corbie.http calls to a third-party API instead of signing them.
const withCredential = await endpoint.setCredential({
  header: "X-API-Key", // Authorization is the default
  value: "sk-123", // write-only; never returned
});
console.log(withCredential.credentialHeader); // "X-API-Key"

await withCredential.deleteCredential(); // signed again
```

Setting or removing a credential requires `webhook_endpoints.write` and
`credentials.write`. While a credential is set, `corbie.http` calls carry only the
script's headers and that credential; they are not signed and carry no
`X-Corbie-` headers.

### Webhook subscriptions - `listener.webhookSubscriptions()`

A listener can deliver its client notification events to multiple active
webhook endpoints, one subscription per endpoint. Reach the collection from
`listener.webhookSubscriptions()` or `ws.webhookSubscriptions(listenerId)`.

```ts
import { webhookEventType } from "@corbie-js/admin";

const subscriptions = listener.webhookSubscriptions();

const subscription = await subscriptions.create({
  webhookEndpointId: endpoint.id,
  eventTypes: [webhookEventType.accepted, webhookEventType.attempt],
});

for await (const each of await subscriptions.list()) {
  console.log(each.id, each.webhookEndpointId, each.eventTypes);
}

await subscription.replace([webhookEventType.fault]);
await subscription.replace({ eventTypes: [webhookEventType.all] }); // every type

await subscription.delete();
```

Event types are `accepted`, `attempt`, and `fault`, or exactly `["*"]` for
every current and future type. Deliveries are signed with the endpoint's
signing secret, or carry the endpoint's stored credential when one is set, and
the `X-Corbie-Event` header identifies the delivered event type. An endpoint
cannot be deactivated or deleted while a subscription delivers to it.

### Quotas - `ws.quotas()`

```ts
const quota = await ws.quotas().get();
console.log(quota.effective.maxDomains, quota.usage.domains, quota.overLimit);
```

### MTA rate limits - `ws.mtaRateLimits()`

```ts
const before = await ws.mtaRateLimits().get();

await ws.mtaRateLimits().put({
  messageRatePerMinute: Math.floor(before.inherited.messageRatePerMinute / 2),
  recipientRatePerMinute: Math.floor(before.inherited.recipientRatePerMinute / 2),
  taskRatePerMinute: Math.floor(before.inherited.taskRatePerMinute / 2),
  burst: Math.max(1, Math.floor(before.inherited.burst / 2)),
  maxConcurrency: Math.max(1, Math.floor(before.inherited.maxConcurrency / 2)),
});

await ws.mtaRateLimits().delete();
```

### Deliverability - `ws.deliverability()`

Read-only workspace reputation. Operator identities and internal evidence are
redacted.

```ts
const reputation = await ws.deliverability().reputation();
console.log(reputation.score, reputation.consecutiveNegativeCount);
```

### Governance - `ws.governance()`

```ts
for await (const entry of await ws.governance().listAuditLog({ pageSize: 100 })) {
  console.log(entry.action, entry.actorKind, entry.status);
}

for await (const outcome of await ws.governance().listInboundRoutingOutcomes()) {
  console.log(outcome.messageRef, outcome.disposition, outcome.scriptRevisionId);
}

for await (const pool of await ws.governance().listDedicatedIPPools()) {
  console.log(pool.name, pool.ref);
}

const hits = await (
  await ws.governance().search({ query: "example.com", types: ["domain", "listener"] })
).toArray();
```

### Connected apps - `ws.connectedApps()`

```ts
import { connectedAppInstallationStatus } from "@corbie-js/admin";

const apps = ws.connectedApps();

for (const installation of await apps.list()) {
  console.log(installation.appName, installation.status, installation.scopes);
  if (installation.status === connectedAppInstallationStatus.revoked) {
    console.log(installation.revokedAt);
  }
}

await apps.revoke("installation-id");
```

Revoked installations stay in the list as history. Check `status`
(`connectedAppInstallationStatus.active` or `.revoked`) and `revokedAt` to tell
them apart from active installations. Revoking an installation that is already
revoked raises `ConflictException`.

### Mail analytics - `ws.mailAnalytics()`

Intervals are validated locally: UTC-only, `startAt < endAt`, at most 31 days,
and aligned to hour or day boundaries.

```ts
import { mailAnalyticsDimension, mailAnalyticsMetric } from "@corbie-js/admin";

const series = await ws.mailAnalytics().series({
  startAt: "2026-09-01T00:00:00Z",
  endAt: "2026-09-02T00:00:00Z",
  metric: mailAnalyticsMetric.dataBytes,
  dimension: mailAnalyticsDimension.stream,
  limit: 10,
});

const listenerOverview = await ws.mailAnalytics().listenerOverview({
  startAt: "2026-09-01T00:00:00Z",
  endAt: "2026-09-02T00:00:00Z",
  listenerId: listener.id,
});
```

## Low-level request API

For endpoints not yet wrapped by a typed client, `AdminClient` exposes raw
request methods. Paths are client-relative and get the API version prefix
automatically.

| Method                                         | Description          |
| ---------------------------------------------- | -------------------- |
| `get(path, query?, options?)`                  | GET                  |
| `post(path, body, options?)`                   | POST                 |
| `put(path, body, options?)`                    | PUT                  |
| `delete(path, options?)`                       | DELETE               |
| `request(method, path, query, body, options?)` | Full control         |
| `paged(path, query?, options?)`                | Lazily paginated GET |

`Response` exposes `status`, `headers`, `body`, `rawBody`, `header(name)`,
`as<T>()`, `asRaw<T>()`, `listOf<T>()`, and `pageOf<T>()`.

```ts
const response = await admin.get("/tenants/my-workspace/domains");
const body = response.body;
```

---

## Models

Typed request and response models are exported from the package root. Notable
groups:

- **Tenancy:** `Tenant`, `TenantStatus`, `TenantHeld`.
- **Domains:** `Domain`, `DomainData`, `DomainStatus`, `DnsInstructionRecord`,
  `DnsRecordType`, `DomainListenerGrant`, `CreateDomainRequest`,
  `ReplaceDomainRequest`.
- **Listeners:** `Listener`, `ListenerData`, `ListenerType`, `StreamType`,
  `CreateListenerRequest`, `UpdateListenerRequest`,
  `UpdateListenerRspamdScanningRequest`.
- **Routing scripts:** `ListenerScript`, `ScriptRevision`,
  `ScriptRevisionSummary`, `ScriptDependencies`, `ScriptDiagnostic`,
  `ScriptSimulationResult`, `ScriptIntent`, `ScriptSkippedIntent`,
  `ScriptFault`, `ScriptHttpCall`, `ScriptTraceEntry`,
  `ExportedListenerScript`, `CreateScriptRevisionRequest`,
  `SimulateScriptRevisionRequest`, `SimulationAttachment`, `SimulationFixture`,
  `SimulationHttpStub`, `scriptRevisionStatus`, `scriptIntentKind`,
  `scriptFaultReason`, `scriptDiagnosticSeverity`.
- **Listener credentials and policy:** `ListenerCredential`, `ListenerCredentialData`, `IssuedListenerCredential`,
  `SendingDomainPolicy`, `SendingDomainPolicyGrant`,
  `SendingDomainPolicyGrantRequest`, `ReplaceSendingDomainPolicyRequest`.
- **Suppressions and recipient sets:** `TenantSuppression`, `SuppressionReason`,
  `TenantSuppressionData`, `RecipientSet`, `RecipientSetMember`, `RecipientSetMemberRequest`,
  `RecipientSetMembersBatchRequest`, `RecipientSetBatchResult`,
  `CreateRecipientSetRequest`, `UpdateRecipientSetRequest`.
- **Auto-reply:** `AutoReplyTemplate`, `AutoReplyTemplateHeader`,
  `AutoReplyTemplateContent`, `AutoReplyTemplateContentSummary`,
  `AutoReplySenderReadiness`, `AutoReplySenderReadinessStatus`,
  `CreateAutoReplyTemplateRequest`, `UpdateAutoReplyTemplateRequest`,
  `SetAutoReplyTemplateActiveRequest`, `MaskedTemplateField`.
- **Forwarding, routes, relays, storage:** `SmtpForwardDestination`,
  `SmtpForwardDestinationConfirmation`,
  `SmtpForwardDestinationVerificationMethod`,
  `SmtpForwardDestinationVerificationStatus`, `InboundRoute`,
  `InboundRouteVerificationStatus`, `SmtpRelay`, `StorageIntegration`,
  `MaskedCredential`, `SetIntegrationActiveRequest`.
- **Webhooks:** `WebhookEndpoint`, `IssuedWebhookEndpoint`,
  `CreateWebhookEndpointRequest`, `UpdateWebhookEndpointRequest`,
  `SetWebhookEndpointCredentialRequest`, `WebhookSubscription`,
  `WebhookSubscriptionData`, `CreateWebhookSubscriptionRequest`,
  `ReplaceWebhookSubscriptionRequest`, `WebhookEventType`,
  `WebhookEventTypes`, `webhookEventType`.
- **Members and tokens:** `Member`, `MemberRole`, `Invite`, `InviteStatus`,
  `CreateInviteRequest`, `ReplaceMemberRequest`, `APIToken`,
  `IssuedAPIToken`, `CreateAPITokenRequest`.
- **Deliverability:** `TenantReputation`.
- **Governance:** `AuditLog`, `AuditActorKind`, `AuditStatus`,
  `InboundRoutingOutcome`, `InboundRoutingDisposition`,
  `TenantResourceSearchResult`, `TenantSearchResourceType`,
  `TenantDedicatedIPPool`.
- **Connected applications:** `ConnectedAppsClient`, `ConnectedAppInstallation`,
  `ConnectedAppInstallationStatus`, `connectedAppInstallationStatus`.
- **Mail analytics:** the `MailAnalytics*` family (metrics, dimensions, buckets,
  breakdowns, series, lifecycle, listener overviews, latency, and task-size
  statistics).
- **Shared:** `Problem`, `ProblemError`, `Page`, `Paged`, `Response`,
  `ListOptions`, `MIN_SEARCH_LENGTH`, and the error classes.

Timestamps are ISO-8601 strings. Contract enums are `as const` objects with a
derived union.

---

## Development

Requires Node.js 20.19 or later and pnpm.

```sh
pnpm install     # install dependencies
pnpm run build   # dual ESM + CJS build with declarations (tsdown)
pnpm run test    # vitest
pnpm run lint    # oxlint (includes TSDoc validation)
pnpm run format  # oxfmt
pnpm run docs    # typedoc (Markdown) into docs/
```

`pnpm run check` runs formatting, lint, typecheck, test, and build in sequence.

## Releases

Releases are managed with Changesets and published from GitHub Actions with npm
provenance.

## License

Apache-2.0. See [LICENSE](./LICENSE) and [NOTICE](./NOTICE).
