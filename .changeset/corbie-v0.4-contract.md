---
"@corbie-js/admin": major
---

Align the admin SDK with the latest open-source Corbie contract.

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
