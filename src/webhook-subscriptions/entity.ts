/**
 * The hydrated webhook-subscription entity.
 */

import type { RequestOptions } from "../client.js";
import { Entity } from "../entity.js";
import type {
  ReplaceWebhookSubscriptionRequest,
  WebhookEventType,
  WebhookSubscriptionData,
} from "../models/webhook-subscriptions.js";
import { validateWebhookEventTypes } from "../models/webhook-subscriptions.js";

/** Distinguishes an event-type array from a replacement request. @internal */
function isEventTypeArray(
  value: readonly WebhookEventType[] | ReplaceWebhookSubscriptionRequest,
): value is readonly WebhookEventType[] {
  return Array.isArray(value);
}

/**
 * A listener webhook subscription.
 *
 * @public
 */
export class WebhookSubscription extends Entity<WebhookSubscriptionData> {
  /** Subscription identifier. @public */
  get id(): string {
    return this.data.id;
  }

  /** Owning tenant identifier. @public */
  get tenantId(): string {
    return this.data.tenantId;
  }

  /** Listener whose events are delivered. @public */
  get listenerId(): string {
    return this.data.listenerId;
  }

  /** Endpoint receiving the events. @public */
  get webhookEndpointId(): string {
    return this.data.webhookEndpointId;
  }

  /** Event types delivered by this subscription. @public */
  get eventTypes(): readonly WebhookEventType[] {
    return this.data.eventTypes;
  }

  /** Creation timestamp. @public */
  get createdAt(): string {
    return this.data.createdAt;
  }

  /**
   * Re-fetches this subscription.
   *
   * @param options - Optional cancellation signal.
   * @returns A fresh snapshot.
   * @throws `NotFoundException` When the subscription is no longer visible.
   *
   * @public
   */
  async reload(options?: RequestOptions): Promise<WebhookSubscription> {
    const data = (
      await this.client.get(this.path, undefined, options)
    ).as<WebhookSubscriptionData>();
    return new WebhookSubscription({
      client: this.client,
      path: this.path,
      data,
      deleted: this.isDeleted,
    });
  }

  /**
   * Replaces the subscription's event types.
   *
   * @param eventTypes - The new event types, or a replacement request.
   * @param options - Optional cancellation signal.
   * @returns The updated subscription.
   * @throws `Error` When the event types fail local validation.
   *
   * @public
   */
  replace(
    eventTypes: readonly WebhookEventType[],
    options?: RequestOptions,
  ): Promise<WebhookSubscription>;
  /**
   * Replaces the subscription's event types from a replacement request.
   *
   * @param request - The replacement request.
   * @param options - Optional cancellation signal.
   * @returns The updated subscription.
   * @throws `Error` When the event types fail local validation.
   *
   * @public
   */
  replace(
    request: ReplaceWebhookSubscriptionRequest,
    options?: RequestOptions,
  ): Promise<WebhookSubscription>;
  async replace(
    eventTypesOrRequest: readonly WebhookEventType[] | ReplaceWebhookSubscriptionRequest,
    options?: RequestOptions,
  ): Promise<WebhookSubscription> {
    const eventTypes = isEventTypeArray(eventTypesOrRequest)
      ? eventTypesOrRequest
      : eventTypesOrRequest.eventTypes;
    const body: ReplaceWebhookSubscriptionRequest = {
      eventTypes: validateWebhookEventTypes(eventTypes),
    };
    const data = (await this.client.put(this.path, body, options)).as<WebhookSubscriptionData>();
    return new WebhookSubscription({
      client: this.client,
      path: this.path,
      data,
      deleted: this.isDeleted,
    });
  }
}
