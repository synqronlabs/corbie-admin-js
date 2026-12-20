---
"@corbie-js/admin": minor
---

Sync the admin SDK with the Corbie v0.7.1 contract.

- Expose `ConnectedAppInstallation.status` and `ConnectedAppInstallation.revokedAt`,
  with the `connectedAppInstallationStatus` enum and its `ConnectedAppInstallationStatus`
  type. Connected-app listings include revoked installations as history, and revoking an
  already-revoked installation raises `ConflictException`.
- Expose `ScriptHttpCall.timeoutMs`, the timeout actually applied to each simulated
  `corbie.http` call after the 800 ms maximum and remaining transaction budget.
- Update `setBodyAccess()` documentation for the current `mail.body` semantics: a script
  that uses `mail.body` cannot be published or simulated while body access is off, and
  body access cannot be turned off while the live script uses `mail.body`.
