/**
 * Workspace API-token models.
 *
 * @packageDocumentation
 */

/**
 * A workspace API token without its bearer value.
 *
 * @public
 */
export interface APIToken {
  /** Token identifier. */
  readonly id: string;
  /** Human-readable name. */
  readonly name: string;
  /** Granted scopes. */
  readonly scopes: readonly string[];
  /** Member that created the token, when known. */
  readonly createdBy?: string;
  /** When the token was created. */
  readonly createdAt: string;
  /** When the token expires, when it does. */
  readonly expiresAt?: string;
  /** When the token was last used. */
  readonly lastUsedAt?: string;
}

/**
 * A newly created API token with its bearer value.
 *
 * The bearer value is shown only once.
 *
 * @public
 */
export interface IssuedAPIToken {
  /** The bearer value. */
  readonly token: string;
  /** The token record. */
  readonly apiToken: APIToken;
}

/**
 * Request body for creating an API token.
 *
 * @public
 */
export interface CreateAPITokenRequest {
  /** Human-readable name. */
  readonly name: string;
  /** Scopes to grant; a subset of the creating member's scopes. */
  readonly scopes: readonly string[];
  /** Optional expiry. */
  readonly expiresAt?: string;
}
