/**
 * Workspace member and invite models.
 *
 * @packageDocumentation
 */

/**
 * A member's role in a workspace.
 *
 * @public
 */
export const memberRole = {
  /** Manages members and closes the workspace. */
  owner: "owner",
  /** Has every permission other than owner-only actions. */
  admin: "admin",
  /** Configures mail. */
  operator: "operator",
} as const;

/**
 * A member's role in a workspace.
 *
 * @public
 */
export type MemberRole = (typeof memberRole)[keyof typeof memberRole];

/**
 * An invite lifecycle state.
 *
 * @public
 */
export const inviteStatus = {
  /** Waiting for the invitee. */
  pending: "pending",
  /** Accepted by an identity whose provider did not report a verified email matching the invite. */
  awaitingConfirmation: "awaiting_confirmation",
  /** Accepted. */
  accepted: "accepted",
  /** Revoked. */
  revoked: "revoked",
  /** Expired. */
  expired: "expired",
} as const;

/**
 * An invite lifecycle state.
 *
 * @public
 */
export type InviteStatus = (typeof inviteStatus)[keyof typeof inviteStatus];

/**
 * A workspace member.
 *
 * @public
 */
export interface Member {
  /** User identifier. */
  readonly userId: string;
  /** Display name. */
  readonly displayName: string;
  /** Email address, when known. */
  readonly email?: string;
  /** Workspace role. */
  readonly role: MemberRole;
  /** When the member joined. */
  readonly joinedAt: string;
}

/**
 * Request body for replacing a member's role.
 *
 * @public
 */
export interface ReplaceMemberRequest {
  /** The new role. */
  readonly role: MemberRole;
}

/**
 * A pending or historical workspace invite.
 *
 * @public
 */
export interface Invite {
  /** Invite identifier. */
  readonly id: string;
  /** Invited email address. */
  readonly email: string;
  /** Role the invite grants. */
  readonly role: MemberRole;
  /** Invite state. */
  readonly status: InviteStatus;
  /** When the invite expires. */
  readonly expiresAt: string;
  /** When the invite was created. */
  readonly createdAt: string;
  /** User identifier that accepted the invite, when accepted. */
  readonly acceptedBy?: string;
}

/**
 * Request body for creating an invite.
 *
 * @public
 */
export interface CreateInviteRequest {
  /** Email address to invite. */
  readonly email: string;
  /** Role to grant on acceptance. */
  readonly role: MemberRole;
}
