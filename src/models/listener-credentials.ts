/**
 * Listener credential models.
 *
 * @packageDocumentation
 */

/**
 * Wire representation of a listener credential.
 *
 * Listing never returns secret material.
 *
 * @public
 */
export interface ListenerCredentialData {
  /** Key identifier. */
  readonly id: string;
  /** Owning tenant identifier. */
  readonly tenantId: string;
  /** Owning listener identifier. */
  readonly listenerId: string;
  /** The credential username. */
  readonly username: string;
}

/**
 * A listener credential returned with its one-time secret.
 *
 * The secret is returned only by creation. Store it immediately; it cannot be
 * retrieved again.
 *
 * @public
 */
export interface IssuedListenerCredential extends ListenerCredentialData {
  /** The one-time plaintext secret. */
  readonly secret: string;
}
