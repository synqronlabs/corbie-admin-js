/**
 * Tenant identity and hold models.
 *
 * @packageDocumentation
 */

/**
 * Tenant lifecycle status.
 *
 * @public
 */
export const tenantStatus = {
  /** The tenant is active. */
  active: "active",
  /** The tenant is closed and read-only. */
  closed: "closed",
} as const;

/**
 * Tenant lifecycle status.
 *
 * @public
 */
export type TenantStatus = (typeof tenantStatus)[keyof typeof tenantStatus];

/**
 * The scopes a workspace is held in.
 *
 * @public
 */
export interface TenantHeld {
  /** Writes and inbound acceptance are refused. */
  readonly access: boolean;
  /** Sending is refused. */
  readonly outbound: boolean;
}

/**
 * A tenant and its hold state.
 *
 * @public
 */
export interface Tenant {
  /** Unique tenant identifier. */
  readonly id: string;
  /** URL-friendly tenant slug. */
  readonly slug: string;
  /** Tenant lifecycle status. */
  readonly status: TenantStatus;
  /** When the tenant was created. */
  readonly createdAt: string;
  /** When the tenant was closed, when closed. */
  readonly closedAt?: string | null;
  /** The scopes the workspace is held in. */
  readonly held: TenantHeld;
}
