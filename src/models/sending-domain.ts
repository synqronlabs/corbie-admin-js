/**
 * Sending-domain policy models.
 *
 * @packageDocumentation
 */

import type { DomainStatus } from "./domains.js";

/**
 * Wire representation of a sending-domain policy.
 *
 * Runtime sending requires each granted domain to have sending enabled and be
 * `verified`.
 *
 * @public
 */
export interface SendingDomainPolicy {
  /** Owning listener identifier. */
  readonly listenerId: string;
  /** The effective grants. */
  readonly grants: readonly SendingDomainPolicyGrant[];
}

/**
 * A granted sending domain.
 *
 * @public
 */
export interface SendingDomainPolicyGrant {
  /** Granted domain identifier. */
  readonly domainId: string;
  /** Granted domain name. */
  readonly domainName: string;
  /** The domain lifecycle status. */
  readonly domainStatus: DomainStatus;
}

/**
 * A grant to submit when replacing the policy.
 *
 * @public
 */
export interface SendingDomainPolicyGrantRequest {
  /** Granted domain identifier. */
  readonly domainId: string;
}

/**
 * Request body for `PUT .../sending-domain-policy`.
 *
 * @public
 */
export interface ReplaceSendingDomainPolicyRequest {
  /** The complete replacement grant set. */
  readonly grants: readonly SendingDomainPolicyGrantRequest[];
}
