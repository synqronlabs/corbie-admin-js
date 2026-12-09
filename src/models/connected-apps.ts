/**
 * Connected-application installation models.
 *
 * @packageDocumentation
 */

/**
 * The lifecycle state of a connected-application installation.
 *
 * @public
 */
export const connectedAppInstallationStatus = {
  /** The installation is waiting for its first use. */
  pending: "pending",
  /** The installation is live. */
  active: "active",
  /** The installation was revoked; the grant is retained as history. */
  revoked: "revoked",
} as const;

/**
 * The lifecycle state of a connected-application installation.
 *
 * @public
 */
export type ConnectedAppInstallationStatus =
  (typeof connectedAppInstallationStatus)[keyof typeof connectedAppInstallationStatus];

/**
 * The principal that approved an installation.
 *
 * @public
 */
export interface ConnectedAppGrantor {
  /** The identity-provider issuer. */
  readonly issuer: string;
  /** The subject identifier at that issuer. */
  readonly subject: string;
  /** The approver's email address. */
  readonly email: string;
}

/**
 * An application installation approved for a workspace.
 *
 * @public
 */
export interface ConnectedAppInstallation {
  /** Installation identifier. */
  readonly id: string;
  /** Owning tenant identifier. */
  readonly tenantId: string;
  /** The application registration identifier. */
  readonly appId: string;
  /** The identity-provider client identifier the application authenticates with. */
  readonly clientId?: string;
  /** The application's display name. */
  readonly displayName: string;
  /** The application's homepage URL. */
  readonly homepageUrl?: string;
  /** The permissions granted to the installation. */
  readonly grantedScopes: readonly string[];
  /** The installation state. */
  readonly status: ConnectedAppInstallationStatus;
  /** The principal that approved the installation. */
  readonly grantedBy: ConnectedAppGrantor;
  /** When the installation was approved. */
  readonly grantedAt: string;
  /** When the installation was last used, or `null`. */
  readonly lastUsedAt?: string | null;
}
