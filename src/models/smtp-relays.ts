/**
 * SMTP relay models.
 *
 * @packageDocumentation
 */

import type { MaskedCredential } from "./integrations.js";

/**
 * Wire representation of a tenant SMTP relay.
 *
 * `host`, `port`, and `username` are returned exactly as the last create or
 * update wrote them. They are omitted, along with `password`, when the relay
 * configuration cannot be read now. The relay record itself is still returned
 * and can be updated or deleted.
 *
 * @public
 */
export interface SmtpRelayData {
  /** Relay identifier. */
  readonly id: string;
  /** Owning tenant identifier. */
  readonly tenantId: string;
  /** Immutable relay reference. */
  readonly relayRef: string;
  /** Human-readable name. */
  readonly displayName: string;
  /** Whether the relay is active. */
  readonly isActive: boolean;
  /** Whether credentials are stored for the relay. */
  readonly credentialsPresent: boolean;
  /** Relay hostname, when the stored configuration is readable. */
  readonly host?: string;
  /** Relay port, when the stored configuration is readable. */
  readonly port?: number;
  /** SMTP username, when the stored configuration is readable. */
  readonly username?: string;
  /** Masked password metadata, when the stored configuration is readable. */
  readonly password?: MaskedCredential;
}

/**
 * Request body for `POST /v1/tenants/{slug}/smtp-relays`.
 *
 * @public
 */
export interface CreateSmtpRelayRequest {
  /** Immutable reference; starts with a letter or digit. */
  readonly relayRef: string;
  /** Human-readable name. */
  readonly displayName: string;
  /** Relay hostname. */
  readonly host: string;
  /** Relay port, between 1 and 65535. */
  readonly port: number;
  /** SMTP username. */
  readonly username: string;
  /** SMTP password. */
  readonly password: string;
}

/**
 * Request body for `PUT /v1/tenants/{slug}/smtp-relays/{id}`.
 *
 * @public
 */
export interface UpdateSmtpRelayRequest {
  /** Human-readable name. */
  readonly displayName: string;
  /** Relay hostname. */
  readonly host: string;
  /** Relay port, between 1 and 65535. */
  readonly port: number;
  /** SMTP username. */
  readonly username: string;
  /** SMTP password. */
  readonly password: string;
}
