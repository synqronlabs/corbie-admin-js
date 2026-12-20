/**
 * Connected-application installation models.
 *
 * @packageDocumentation
 */

/**
 * The lifecycle state of a connected-app installation.
 *
 * @public
 */
export const connectedAppInstallationStatus = {
  /** The installation holds access to the workspace. */
  active: "active",
  /**
   * The installation lost access, by a member revoking it or by a reused
   * refresh token, and stays listed as history.
   */
  revoked: "revoked",
} as const;

/**
 * The lifecycle state of a connected-app installation.
 *
 * @public
 */
export type ConnectedAppInstallationStatus =
  (typeof connectedAppInstallationStatus)[keyof typeof connectedAppInstallationStatus];

/**
 * An application installed in a workspace.
 *
 * @public
 */
export interface ConnectedAppInstallation {
  /** Installation identifier. */
  readonly id: string;
  /** The application's display name. */
  readonly appName: string;
  /** The application's OAuth client identifier. */
  readonly clientId: string;
  /** The permissions granted to the installation. */
  readonly scopes: readonly string[];
  /** Whether the installation is active or revoked. */
  readonly status: ConnectedAppInstallationStatus;
  /** When the installation was approved. */
  readonly approvedAt: string;
  /** When the installation was revoked. Present only when `status` is `revoked`. */
  readonly revokedAt?: string;
  /** When the installation was last used, when known. */
  readonly lastUsedAt?: string;
}
