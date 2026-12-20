# @corbie-js/admin

## 6.1.0

### Minor Changes

- aa7466e: Sync the admin SDK with the Corbie v0.7.1 contract.

  - Expose `ConnectedAppInstallation.status` and `ConnectedAppInstallation.revokedAt`,
    with the `connectedAppInstallationStatus` enum and its `ConnectedAppInstallationStatus`
    type. Connected-app listings include revoked installations as history, and revoking an
    already-revoked installation raises `ConflictException`.
  - Expose `ScriptHttpCall.timeoutMs`, the timeout actually applied to each simulated
    `corbie.http` call after the 800 ms maximum and remaining transaction budget.
  - Update `setBodyAccess()` documentation for the current `mail.body` semantics: a script
    that uses `mail.body` cannot be published or simulated while body access is off, and
    body access cannot be turned off while the live script uses `mail.body`.

## 6.0.0

### Major Changes

- 962cac2: Align the admin SDK with the latest open-source Corbie contract.

  - Add listener webhook subscriptions: `listener.webhookSubscriptions()`,
    `ws.webhookSubscriptions(listenerId)`, `WebhookSubscription`,
    `WebhookSubscriptionsClient`, and the `webhookEventType` enum.
  - Add DKIM rotation with `domain.rotateDkimKey()` and
    `ws.domains().rotateDkimKey(domainId)`, plus `Domain.dkimRotatedAt` and
    `Domain.dkimRotationRequestedAt`.
  - Make `sendingEnabled` part of `ReplaceDomainRequest`; `domain.replace()`
    keeps sending enabled for the legacy single-argument form and accepts either
    the sending flag or a replacement request.
  - Remove `SendingDomainSubdomainScope` and the `subdomainScope` grant fields
    from sending-domain policies and domain listener grants.
  - Expose `MaskedCredential` and the readable SMTP relay and storage integration
    configuration fields; reject storage endpoint URLs with user information and
    send `force_path_style` explicitly.
  - Add `maxWebhookSubscriptionsPerListener` and
    `webhookSubscriptionsPerListener` quota fields.
  - Update routing-script documentation and examples to the `corbie` Lua handle,
    drop residual legacy terminology, and point to the open-source contract.

## 5.0.2

### Patch Changes

- dd62f21: Rename the analytics `billable_units` metric and `billable_metric` dimension to
  Corbie's `usage_units` and `usage_metric`, and expose
  `MailAnalyticsMetrics.usageUnits`.

## 5.0.1

### Patch Changes

- 26e46bc: Address invites at `/tenants/{slug}/invites`, matching the Corbie v1 contract,
  instead of nesting them under `/members`.

## 5.0.0

### Major Changes

- 9f6ea9a: Sync the admin client with the authoritative Corbie v1 contract.

  - Add `MembersClient` for members, roles, invites, and invite confirmation.
  - Add `APITokensClient` for workspace API tokens.
  - Align `ConnectedAppInstallation` with Corbie's `app_name`, `scopes`, and
    `approved_at` wire shape.
  - Remove the remaining legacy connected-app approval, scope, and device
    preview models.

## 4.0.0

### Major Changes

- 0cf10c5: Rename the package to `@corbie-js/admin` and align the SDK with Corbie v1.

  - The control-plane base URL is `https://api.corbie.sh` and request paths use
    `/v1`.
  - Problem types use `urn:corbie:problem:*` and the base error is `CorbieError`.
  - Listener API keys are replaced by listener credentials under
    `listener.credentials()`.
  - Removed resources that Corbie does not expose to tenants: identity providers,
    public tenant login context, outbound pause, and abuse findings.
  - Connected applications now support listing and revoking live installations.
  - Webhook credentials refuse the `X-Corbie-*` prefix, and routing-script
    references use the `corbie.*` namespace.

## 3.0.0

### Major Changes

- Align the SDK with the routing-script control plane.

  Routing rules are replaced by per-listener Lua routing scripts, the listener
  default terminal action is removed, and webhook delivery history is gone.

  - Replace `RoutingRulesClient` / `RoutingRule` with `RoutingScriptsClient`, reached
    from `listener.routingScript()` or `ws.routingScripts(listenerId)`. It covers
    drafts, revision history, the simulation sandbox, publish, rollback, export,
    and MTA body access. `delete()` unpublishes a script and keeps its revision
    history.
  - Extend simulation fixtures with `bodyHtml` and `attachments` for MTA listeners
    with body access.
  - Add webhook endpoint credentials: `setCredential()` / `deleteCredential()` and
    `WebhookEndpoint.credentialHeader` for `corbie.http` calls to third-party APIs. The
    credential value is write-only.
  - Remove `terminalActionType`, `terminalActionPayload`, `TerminalActionType`,
    `TerminalActionPayload`, and `UpdateListenerDefaultTerminalActionRequest`;
    `Listener` now exposes `activeScriptRevisionId` and `scriptBodyAccess`.
  - Remove `WebhookDeliveriesClient`, `WebhookDelivery`, `WebhookDeliveryKind`, and
    `webhookDeliveryKind`, along with `endpoint.deliveries()`.
  - Rename quota fields: `maxRoutingRules` to `maxScriptSourceBytes`,
    `maxRoutingRulesPerListener` to `maxScriptRevisionsPerListener`, and
    `maxWebhookEndpoints` to `maxHttpEndpoints`; usage fields follow.
  - Add `ws.connectedApps()` for installations, device and browser consent previews,
    and the grantable-scope list.
  - Add `ws.abuseControl()` for workspace reputation, outbound-pause state, and
    redacted deliverability findings.
  - Add `getContent()` / `AutoReplyTemplateContent` for the stored auto-reply
    subject, bodies, and headers, which list and get only summarise.
  - Align `TenantSuppression` with the provider-aware wire shape by adding
    `canonicalEmailAddress`, `systemManaged`, `source`, `feedbackCount`,
    `addedAt`, `lastFeedbackAt`, and `updatedAt`, and making `reason` optional.
  - Add `ws.governance().listInboundRoutingOutcomes()`, rename
    `routingRuleId` to `scriptRevisionId`, drop the `routing_rule` search type, and
    add `TenantDedicatedIPPool.ref`.
  - Document that client-notification payloads carry no `event_type`; identify them
    by stream subject (`accepted`, `attempt`, or the sampled MTA `fault` event) and,
    for attempts, `channel`.
  - The removed `rules.delete` scope is no longer part of any flow. Routing scripts
    use `rules.read`, `rules.write`, and `rules.publish`.
  - Billing and account self-service changes are account-bound (`/v1/account/...`)
    and remain out of scope, alongside platform-operator routes. The SDK covers the
    tenant-bound `/v1/tenants/{slug}/...` contract, the public auth context, and the
    instance-wide grantable connected-app scope listing.

## 2.1.0

### Minor Changes

- c2cc2e3: Add listener client notification settings and listener-scoped mail analytics:

  - `listener.notificationSetting()` and `listener.updateNotifications(enabled)`
    for the new `GET`/`PUT /v1/tenants/{slug}/listeners/{id}/notifications`
    endpoints, with the `ListenerNotificationSetting` and
    `UpdateListenerNotificationsRequest` types.
  - `ws.mailAnalytics().listenerOverview({ startAt, endAt, listenerId })` for the
    new listener overview endpoint, with the `MailAnalyticsListenerOverview`
    family of types.
  - API-key documentation now covers MTA listeners, whose keys authenticate the
    client notification channel.

### Patch Changes

- 7a5a1e1: Fix the default base URL: `https://api.corbie.email` does not resolve. The
  client now defaults to `https://api.corbie.sh`, the production control-plane
  host.
