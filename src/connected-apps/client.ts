/**
 * Tenant connected-application installations.
 */

import type { AdminClient, RequestOptions } from "../client.js";
import type { ConnectedAppInstallation } from "../models/connected-apps.js";

/** Construction options for a {@link ConnectedAppsClient}. @public */
export interface ConnectedAppsClientOptions {
  /** The underlying admin client. */
  readonly client: AdminClient;
  /** The tenant slug whose installations are accessed. */
  readonly tenantSlug: string;
}

/**
 * Applications connected to a workspace.
 *
 * Listing requires `connected_apps.read`; revoking requires
 * `connected_apps.write`.
 *
 * @public
 */
export class ConnectedAppsClient {
  readonly #client: AdminClient;
  readonly #tenantSlug: string;

  /**
   * @param options - The underlying admin client and tenant slug.
   *
   * @public
   */
  constructor(options: ConnectedAppsClientOptions) {
    this.#client = options.client;
    this.#tenantSlug = options.tenantSlug;
  }

  /**
   * Lists live installations, newest first.
   *
   * The endpoint is not paginated.
   *
   * @param options - Optional cancellation signal.
   * @returns Every live installation.
   * @throws `ApiException` When the control plane returns a non-success status.
   *
   * @public
   */
  async list(options?: RequestOptions): Promise<ConnectedAppInstallation[]> {
    return (
      await this.#client.get(this.#path(), undefined, options)
    ).listOf<ConnectedAppInstallation>();
  }

  /**
   * Revokes an installation.
   *
   * Access ends immediately; the revoked grant is retained as history.
   *
   * @param installationId - The installation identifier.
   * @param options - Optional cancellation signal.
   * @returns `true` once the installation is revoked.
   * @throws `NotFoundException` When the installation is not visible.
   *
   * @public
   */
  async revoke(installationId: string, options?: RequestOptions): Promise<boolean> {
    await this.#client.delete(`${this.#path()}/${encodeURIComponent(installationId)}`, options);
    return true;
  }

  #path(): string {
    return `/tenants/${encodeURIComponent(this.#tenantSlug)}/connected-apps`;
  }
}
