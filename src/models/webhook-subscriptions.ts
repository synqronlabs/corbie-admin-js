/**
 * Webhook subscription models.
 *
 * @packageDocumentation
 */

import { requireText } from "../internal/validate.js";

/**
 * A client notification event type a webhook subscription can deliver.
 *
 * @public
 */
export const webhookEventType = {
  /** Every event type, including types added later. */
  all: "*",
  /** A message was accepted. */
  accepted: "accepted",
  /** A delivery attempt finished. */
  attempt: "attempt",
  /** A routing-script fault occurred. */
  fault: "fault",
} as const;

/**
 * A client notification event type a webhook subscription can deliver.
 *
 * @public
 */
export type WebhookEventType = (typeof webhookEventType)[keyof typeof webhookEventType];

/**
 * The event types a webhook subscription delivers.
 *
 * One or more of `accepted`, `attempt`, and `fault`, or exactly `["*"]` for
 * every type, including types added later.
 *
 * @public
 */
export type WebhookEventTypes = readonly WebhookEventType[];

/**
 * Wire representation of a webhook subscription.
 *
 * @public
 */
export interface WebhookSubscriptionData {
  /** Subscription identifier. */
  readonly id: string;
  /** Owning tenant identifier. */
  readonly tenantId: string;
  /** Listener whose events are delivered. */
  readonly listenerId: string;
  /** Endpoint receiving the events. */
  readonly webhookEndpointId: string;
  /** Event types delivered by this subscription. */
  readonly eventTypes: readonly WebhookEventType[];
  /** Creation timestamp. */
  readonly createdAt: string;
}

/**
 * Request body for `POST .../webhook-subscriptions`.
 *
 * @public
 */
export interface CreateWebhookSubscriptionRequest {
  /**
   * An active webhook endpoint of the same workspace that this listener has no
   * subscription to yet.
   */
  readonly webhookEndpointId: string;
  /** Event types to deliver. */
  readonly eventTypes: readonly WebhookEventType[];
}

/**
 * Request body for `PUT .../webhook-subscriptions/{subscription_id}`.
 *
 * @public
 */
export interface ReplaceWebhookSubscriptionRequest {
  /** New event types to deliver. */
  readonly eventTypes: readonly WebhookEventType[];
}

const ALLOWED_EVENT_TYPES = new Set<string>(["*", "accepted", "attempt", "fault"]);

/**
 * Validates and returns a webhook subscription event-type list.
 *
 * @param eventTypes - The event types to validate.
 * @returns The validated list.
 * @throws `Error` When the list is empty, too long, contains an unknown type,
 * or mixes `"*"` with other types.
 *
 * @internal
 */
export function validateWebhookEventTypes(
  eventTypes: readonly WebhookEventType[],
): readonly WebhookEventType[] {
  if (!Array.isArray(eventTypes) || eventTypes.length === 0) {
    throw new Error("admin: event_types must not be empty");
  }
  if (eventTypes.length > 3) {
    throw new Error("admin: event_types must contain 3 entries or fewer");
  }
  eventTypes.forEach((eventType, index) => {
    if (!ALLOWED_EVENT_TYPES.has(eventType)) {
      throw new Error(
        `admin: event_types[${index}] must be one of "*", accepted, attempt, or fault`,
      );
    }
  });
  if (eventTypes.includes("*") && eventTypes.length !== 1) {
    throw new Error('admin: event_types must be exactly ["*"] when using "*"');
  }
  return eventTypes;
}

/**
 * Validates a webhook-subscription create request.
 *
 * @param request - The create request.
 * @returns A normalized copy with validated fields.
 *
 * @internal
 */
export function validateCreateWebhookSubscriptionRequest(
  request: CreateWebhookSubscriptionRequest,
): CreateWebhookSubscriptionRequest {
  return {
    webhookEndpointId: requireText(request.webhookEndpointId, "webhook_endpoint_id"),
    eventTypes: validateWebhookEventTypes(request.eventTypes),
  };
}
