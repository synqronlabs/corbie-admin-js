/**
 * Workspace deliverability state.
 */

import type { AdminClient, RequestOptions } from "../client.js";
import type { TenantReputation } from "../models/deliverability.js";

/** Construction options for a {@link DeliverabilityClient}. @public */
export interface DeliverabilityClientOptions {
  /** The underlying admin client. */
  readonly client: AdminClient;
  /** The tenant slug whose deliverability state is accessed. */
  readonly tenantSlug: string;
}

/**
 * Read-only workspace deliverability state.
 *
 * These operations need `tenant.read`; internal evidence and operator
 * identities are redacted by the control plane.
 *
 * @public
 */
export class DeliverabilityClient {
  readonly #client: AdminClient;
  readonly #tenantSlug: string;

  /**
   * @param options - The underlying admin client and tenant slug.
   *
   * @public
   */
  constructor(options: DeliverabilityClientOptions) {
    this.#client = options.client;
    this.#tenantSlug = options.tenantSlug;
  }

  /**
   * Reads the workspace reputation state.
   *
   * @param options - Optional cancellation signal.
   * @returns The reputation state; a workspace without history scores `100`.
   * @throws `NotFoundException` When the tenant is not visible.
   *
   * @public
   */
  async reputation(options?: RequestOptions): Promise<TenantReputation> {
    const path = `/tenants/${encodeURIComponent(this.#tenantSlug)}/reputation`;
    return (await this.#client.get(path, undefined, options)).as<TenantReputation>();
  }
}
