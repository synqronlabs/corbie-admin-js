/**
 * Workspace deliverability models.
 *
 * @packageDocumentation
 */

/**
 * Read-only workspace reputation state.
 *
 * A workspace with no recorded history defaults to a score of `100`.
 *
 * @public
 */
export interface TenantReputation {
  /** The workspace identifier. */
  readonly tenantId: string;
  /** The reputation score, from `0` to `100`. */
  readonly score: number;
  /** Consecutive negative signals currently counted. */
  readonly consecutiveNegativeCount: number;
  /** Successful deliveries recorded. */
  readonly successfulDeliveryCount: number;
  /** Successful deliveries since the last negative signal. */
  readonly successesSinceNegative: number;
  /** Negative feedback signals recorded. */
  readonly negativeFeedbackCount: number;
  /** When the last positive signal arrived, or `null`. */
  readonly lastPositiveAt?: string | null;
  /** When the last negative signal arrived, or `null`. */
  readonly lastNegativeAt?: string | null;
  /** When the reputation state was last updated, or `null`. */
  readonly updatedAt?: string | null;
}
