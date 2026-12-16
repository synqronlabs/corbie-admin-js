/**
 * Shared integration models.
 *
 * @packageDocumentation
 */

/**
 * A credential the API never returns.
 *
 * `length` counts the credential's Unicode code points, matching the request's
 * maximum length.
 *
 * @public
 */
export interface MaskedCredential {
  /** Whether a credential value is stored. */
  readonly present: boolean;
  /** Length of the stored credential in Unicode code points. */
  readonly length: number;
}

/**
 * Request body for `PUT .../active` on relays, storage integrations, and
 * webhook endpoints.
 *
 * @public
 */
export interface SetIntegrationActiveRequest {
  /** Whether the integration should be active. */
  readonly isActive: boolean;
}
