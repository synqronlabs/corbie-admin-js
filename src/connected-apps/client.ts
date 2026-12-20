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
   * Lists installations, newest approval first.
   *
   * Revoked installations stay in the list as history; inspect `status` to
   * tell them apart from active installations. The endpoint is not paginated.
   *
   * @param options - Optional cancellation signal.
   * @returns Every installation, active and revoked.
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
   * Revoking an installation that is already revoked is a conflict
   * (`connected_app_already_revoked`).
   *
   * @param installationId - The installation identifier.
   * @param options - Optional cancellation signal.
   * @returns `true` once the installation is revoked.
   * @throws `NotFoundException` When the installation is not visible.
   * @throws `ConflictException` When the installation is already revoked.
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
