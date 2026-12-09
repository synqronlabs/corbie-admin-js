---
"@corbie-js/admin": major
---

Rename the package to `@corbie-js/admin` and align the SDK with Corbie v1.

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
