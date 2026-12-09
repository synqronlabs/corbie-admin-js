/**
 * Workspace members and invites.
 */

import type { AdminClient, RequestOptions } from "../client.js";
import type { ListOptions } from "../list.js";
import type {
  CreateInviteRequest,
  Invite,
  Member,
  MemberRole,
  ReplaceMemberRequest,
} from "../models/members.js";
import type { Paged } from "../pagination.js";
import { listQuery } from "../query.js";

/** Construction options for a {@link MembersClient}. @public */
export interface MembersClientOptions {
  /** The underlying admin client. */
  readonly client: AdminClient;
  /** The tenant slug whose members are accessed. */
  readonly tenantSlug: string;
}

/**
 * Workspace members and invites.
 *
 * @public
 */
export class MembersClient {
  readonly #client: AdminClient;
  readonly #tenantSlug: string;

  /**
   * @param options - The underlying admin client and tenant slug.
   *
   * @public
   */
  constructor(options: MembersClientOptions) {
    this.#client = options.client;
    this.#tenantSlug = options.tenantSlug;
  }

  /**
   * Lists workspace members.
   *
   * @param options - Optional pagination and cancellation signal.
   * @returns A lazily paginating collection of members.
   *
   * @public
   */
  async list(options: ListOptions = {}): Promise<Paged<Member>> {
    return this.#client.paged<Member>(this.#path(), listQuery(options), options);
  }

  /**
   * Replaces a member's role.
   *
   * @param userId - The member's user identifier.
   * @param role - The new role.
   * @param options - Optional cancellation signal.
   * @returns The updated member.
   *
   * @public
   */
  async replaceRole(userId: string, role: MemberRole, options?: RequestOptions): Promise<Member> {
    const body: ReplaceMemberRequest = { role };
    return (
      await this.#client.put(`${this.#path()}/${encodeURIComponent(userId)}`, body, options)
    ).as<Member>();
  }

  /**
   * Removes a member from the workspace.
   *
   * @param userId - The member's user identifier.
   * @param options - Optional cancellation signal.
   * @returns `true` once removed.
   *
   * @public
   */
  async remove(userId: string, options?: RequestOptions): Promise<boolean> {
    await this.#client.delete(`${this.#path()}/${encodeURIComponent(userId)}`, options);
    return true;
  }

  /**
   * Lists workspace invites.
   *
   * @param options - Optional pagination and cancellation signal.
   * @returns A lazily paginating collection of invites.
   *
   * @public
   */
  async listInvites(options: ListOptions = {}): Promise<Paged<Invite>> {
    return this.#client.paged<Invite>(this.#invitesPath(), listQuery(options), options);
  }

  /**
   * Invites a member.
   *
   * @param request - The invited email and role.
   * @param options - Optional cancellation signal.
   * @returns The created invite.
   *
   * @public
   */
  async createInvite(request: CreateInviteRequest, options?: RequestOptions): Promise<Invite> {
    return (await this.#client.post(this.#invitesPath(), request, options)).as<Invite>();
  }

  /**
   * Revokes an invite.
   *
   * @param inviteId - The invite identifier.
   * @param options - Optional cancellation signal.
   * @returns `true` once revoked.
   *
   * @public
   */
  async revokeInvite(inviteId: string, options?: RequestOptions): Promise<boolean> {
    await this.#client.delete(`${this.#invitesPath()}/${encodeURIComponent(inviteId)}`, options);
    return true;
  }

  /**
   * Confirms an invite acceptance that is awaiting member confirmation.
   *
   * @param inviteId - The invite identifier.
   * @param options - Optional cancellation signal.
   * @returns The new member.
   *
   * @public
   */
  async confirmInvite(inviteId: string, options?: RequestOptions): Promise<Member> {
    return (
      await this.#client.post(
        `${this.#invitesPath()}/${encodeURIComponent(inviteId)}/confirm`,
        undefined,
        options,
      )
    ).as<Member>();
  }

  #path(): string {
    return `/tenants/${encodeURIComponent(this.#tenantSlug)}/members`;
  }

  #invitesPath(): string {
    return `/tenants/${encodeURIComponent(this.#tenantSlug)}/invites`;
  }
}
