/**
 * Connected-application installation models.
 *
 * @packageDocumentation
 */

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
  /** When the installation was approved. */
  readonly approvedAt: string;
  /** When the installation was last used, when known. */
  readonly lastUsedAt?: string;
}
