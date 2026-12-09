/**
 * Workspace API tokens.
 */

import type { AdminClient, RequestOptions } from "../client.js";
import type { ListOptions } from "../list.js";
import type { APIToken, CreateAPITokenRequest, IssuedAPIToken } from "../models/api-tokens.js";
import type { Paged } from "../pagination.js";
import { listQuery } from "../query.js";

/** Construction options for an {@link APITokensClient}. @public */
export interface APITokensClientOptions {
  /** The underlying admin client. */
  readonly client: AdminClient;
  /** The tenant slug whose API tokens are accessed. */
  readonly tenantSlug: string;
}

/**
 * Workspace API tokens.
 *
 * @public
 */
export class APITokensClient {
  readonly #client: AdminClient;
  readonly #tenantSlug: string;

  /**
   * @param options - The underlying admin client and tenant slug.
   *
   * @public
   */
  constructor(options: APITokensClientOptions) {
    this.#client = options.client;
    this.#tenantSlug = options.tenantSlug;
  }

  /**
   * Lists unrevoked API tokens.
   *
   * @param options - Optional pagination and cancellation signal.
   * @returns A lazily paginating collection of tokens.
   *
   * @public
   */
  async list(options: ListOptions = {}): Promise<Paged<APIToken>> {
    return this.#client.paged<APIToken>(this.#path(), listQuery(options), options);
  }

  /**
   * Creates an API token.
   *
   * The response carries the bearer value once.
   *
   * @param request - The token name, scopes, and optional expiry.
   * @param options - Optional cancellation signal.
   * @returns The issued token with its bearer value.
   *
   * @public
   */
  async create(request: CreateAPITokenRequest, options?: RequestOptions): Promise<IssuedAPIToken> {
    return (await this.#client.post(this.#path(), request, options)).as<IssuedAPIToken>();
  }

  /**
   * Revokes an API token.
   *
   * @param tokenId - The token identifier.
   * @param options - Optional cancellation signal.
   * @returns `true` once revoked.
   *
   * @public
   */
  async revoke(tokenId: string, options?: RequestOptions): Promise<boolean> {
    await this.#client.delete(`${this.#path()}/${encodeURIComponent(tokenId)}`, options);
    return true;
  }

  #path(): string {
    return `/tenants/${encodeURIComponent(this.#tenantSlug)}/api-tokens`;
  }
}
