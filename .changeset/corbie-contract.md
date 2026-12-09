---
"@corbie-js/admin": major
---

Sync the admin client with the authoritative Corbie v1 contract.

- Add `MembersClient` for members, roles, invites, and invite confirmation.
- Add `APITokensClient` for workspace API tokens.
- Align `ConnectedAppInstallation` with Corbie's `app_name`, `scopes`, and
  `approved_at` wire shape.
- Remove the remaining mxRaven-only connected-app approval, scope, and device
  preview models.
