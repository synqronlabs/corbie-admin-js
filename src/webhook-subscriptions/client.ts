/**
 * Listener webhook-subscription collection.
 */

import type { AdminClient, RequestOptions } from "../client.js";
import type { ListOptions } from "../list.js";
import type {
  CreateWebhookSubscriptionRequest,
  ReplaceWebhookSubscriptionRequest,
  WebhookEventType,
  WebhookSubscriptionData,
} from "../models/webhook-subscriptions.js";
import {
  validateCreateWebhookSubscriptionRequest,
  validateWebhookEventTypes,
} from "../models/webhook-subscriptions.js";
import type { Paged } from "../pagination.js";
import { listQuery } from "../query.js";
import { WebhookSubscription } from "./entity.js";

/** Distinguishes an event-type array from a replacement request. @internal */
function isEventTypeArray(
  value: readonly WebhookEventType[] | ReplaceWebhookSubscriptionRequest,
): value is readonly WebhookEventType[] {
  return Array.isArray(value);
}

/** Construction options for a {@link WebhookSubscriptionsClient}. @public */
export interface WebhookSubscriptionsClientOptions {
  /** The underlying admin client. */
  readonly client: AdminClient;
  /** The client-relative webhook-subscriptions path. */
  readonly path: string;
}

/**
 * Webhook subscriptions for a single listener.
 *
 * A subscription delivers a listener's client notification events to one active
 * webhook endpoint. Deliveries are signed with the endpoint's signing secret,
 * or carry its stored credential when one is set.
 *
 * @public
 */
export class WebhookSubscriptionsClient {
  readonly #client: AdminClient;
  readonly #path: string;

  /**
   * @param options - The underlying admin client and subscriptions path.
   *
   * @public
   */
  constructor(options: WebhookSubscriptionsClientOptions) {
    this.#client = options.client;
    this.#path = options.path;
  }

  /**
   * Lists the listener's webhook subscriptions.
   *
   * @param options - Optional pagination and cancellation signal.
   * @returns A lazily paginating collection of subscriptions.
   * @throws `ApiException` When the control plane returns a non-success status.
   *
   * @public
   */
  async list(options: ListOptions = {}): Promise<Paged<WebhookSubscription>> {
    const paged = await this.#client.paged<WebhookSubscriptionData>(
      this.#path,
      listQuery(options),
      options,
    );
    return paged.map(
      (data) =>
        new WebhookSubscription({
          client: this.#client,
          path: `${this.#path}/${data.id}`,
          data,
        }),
    );
  }

  /**
   * Gets a webhook subscription by identifier.
   *
   * @param subscriptionId - The subscription identifier.
   * @param options - Optional cancellation signal.
   * @returns The hydrated subscription.
   * @throws `NotFoundException` When the subscription is not visible.
   *
   * @public
   */
  async get(subscriptionId: string, options?: RequestOptions): Promise<WebhookSubscription> {
    const path = `${this.#path}/${encodeURIComponent(subscriptionId)}`;
    const data = (await this.#client.get(path, undefined, options)).as<WebhookSubscriptionData>();
    return new WebhookSubscription({ client: this.#client, path, data });
  }

  /**
   * Subscribes an active webhook endpoint to the listener's events.
   *
   * @param request - The endpoint and event types to deliver.
   * @param options - Optional cancellation signal.
   * @returns The created subscription.
   * @throws `Error` When a field fails local validation.
   * @throws `ConflictException` When the endpoint is already subscribed or inactive.
   *
   * @public
   */
  async create(
    request: CreateWebhookSubscriptionRequest,
    options?: RequestOptions,
  ): Promise<WebhookSubscription> {
    const body = validateCreateWebhookSubscriptionRequest(request);
    const data = (await this.#client.post(this.#path, body, options)).as<WebhookSubscriptionData>();
    return new WebhookSubscription({
      client: this.#client,
      path: `${this.#path}/${data.id}`,
      data,
    });
  }

  /**
   * Replaces a subscription's event types.
   *
   * @param subscriptionId - The subscription identifier.
   * @param eventTypes - The new event types, or a replacement request.
   * @param options - Optional cancellation signal.
   * @returns The updated subscription.
   * @throws `Error` When the event types fail local validation.
   *
   * @public
   */
  replace(
    subscriptionId: string,
    eventTypes: readonly WebhookEventType[],
    options?: RequestOptions,
  ): Promise<WebhookSubscription>;
  /**
   * Replaces a subscription's event types from a replacement request.
   *
   * @param subscriptionId - The subscription identifier.
   * @param request - The replacement request.
   * @param options - Optional cancellation signal.
   * @returns The updated subscription.
   * @throws `Error` When the event types fail local validation.
   *
   * @public
   */
  replace(
    subscriptionId: string,
    request: ReplaceWebhookSubscriptionRequest,
    options?: RequestOptions,
  ): Promise<WebhookSubscription>;
  async replace(
    subscriptionId: string,
    eventTypesOrRequest: readonly WebhookEventType[] | ReplaceWebhookSubscriptionRequest,
    options?: RequestOptions,
  ): Promise<WebhookSubscription> {
    const eventTypes = isEventTypeArray(eventTypesOrRequest)
      ? eventTypesOrRequest
      : eventTypesOrRequest.eventTypes;
    const body: ReplaceWebhookSubscriptionRequest = {
      eventTypes: validateWebhookEventTypes(eventTypes),
    };
    const path = `${this.#path}/${encodeURIComponent(subscriptionId)}`;
    const data = (await this.#client.put(path, body, options)).as<WebhookSubscriptionData>();
    return new WebhookSubscription({ client: this.#client, path, data });
  }

  /**
   * Deletes a webhook subscription.
   *
   * Stops delivery to the endpoint and drops events not yet delivered.
   *
   * @param subscriptionId - The subscription identifier.
   * @param options - Optional cancellation signal.
   *
   * @public
   */
  async delete(subscriptionId: string, options?: RequestOptions): Promise<void> {
    await this.#client.delete(`${this.#path}/${encodeURIComponent(subscriptionId)}`, options);
  }
}
