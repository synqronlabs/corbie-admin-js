/**
 * Listener credential collection.
 */

import type { AdminClient, RequestOptions } from "../client.js";
import { Entity } from "../entity.js";
import type { ListOptions } from "../list.js";
import type {
  ListenerCredentialData,
  IssuedListenerCredential,
} from "../models/listener-credentials.js";
import type { Paged } from "../pagination.js";
import { listQuery } from "../query.js";

/** Construction options for an {@link ListenerCredentialsClient}. @public */
export interface ListenerCredentialsClientOptions {
  /** The underlying admin client. */
  readonly client: AdminClient;
  /** The client-relative credentials path. */
  readonly path: string;
}

/**
 * Credentials for a single listener.
 *
 * @public
 */
export class ListenerCredentialsClient {
  readonly #client: AdminClient;
  readonly #path: string;

  /**
   * @param options - The underlying admin client and credentials path.
   *
   * @public
   */
  constructor(options: ListenerCredentialsClientOptions) {
    this.#client = options.client;
    this.#path = options.path;
  }

  /**
   * Lists Listener credentials.
   *
   * @param options - Optional pagination and cancellation signal.
   * @returns A lazily paginating collection of keys.
   * @throws `ApiException` When the control plane returns a non-success status.
   *
   * @public
   */
  async list(options: ListOptions = {}): Promise<Paged<ListenerCredential>> {
    const paged = await this.#client.paged<ListenerCredentialData>(
      this.#path,
      listQuery(options),
      options,
    );
    return paged.map(
      (data) =>
        new ListenerCredential({ client: this.#client, path: `${this.#path}/${data.id}`, data }),
    );
  }

  /**
   * Issues a new listener credential.
   *
   * The response carries the one-time secret; it cannot be retrieved again and
   * the operation is not idempotent.
   *
   * @param options - Optional cancellation signal.
   * @returns The issued credential, including its secret.
   *
   * @public
   */
  async create(options?: RequestOptions): Promise<IssuedListenerCredential> {
    return (await this.#client.post(this.#path, undefined, options)).as<IssuedListenerCredential>();
  }
}

/**
 * A listener credential. Only deletion is supported.
 *
 * @public
 */
export class ListenerCredential extends Entity<ListenerCredentialData> {
  /** Key identifier. @public */
  get id(): string {
    return this.data.id;
  }

  /** Owning tenant identifier. @public */
  get tenantId(): string {
    return this.data.tenantId;
  }

  /** Owning listener identifier. @public */
  get listenerId(): string {
    return this.data.listenerId;
  }

  /** The credential username. @public */
  get username(): string {
    return this.data.username;
  }
}
