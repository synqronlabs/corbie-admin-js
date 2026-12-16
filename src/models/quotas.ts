/**
 * Tenant quota models.
 *
 * @packageDocumentation
 */

/**
 * Summary of the guardrail profile in effect.
 *
 * @public
 */
export interface TenantQuotaGuardrailProfile {
  /** Profile identifier. */
  readonly id: string;
  /** Profile reference. */
  readonly profileRef: string;
  /** Human-readable profile name. */
  readonly displayName: string;
  /** Whether the profile is active. */
  readonly isActive: boolean;
}

/**
 * The highest per-listener usage for a quota that applies inside one listener.
 *
 * This is a high-watermark, not a workspace sum.
 *
 * @public
 */
export interface ListenerScopedQuotaUsage {
  /** The highest usage observed. */
  readonly usage: number;
  /** The listener with the highest usage. */
  readonly listenerId: string;
  /** The listener's display name. */
  readonly listenerDisplayName: string;
}

/**
 * The highest per-set usage for a quota that applies inside one recipient set.
 *
 * This is a high-watermark, not a workspace sum.
 *
 * @public
 */
export interface RecipientSetScopedQuotaUsage {
  /** The highest usage observed. */
  readonly usage: number;
  /** The recipient-set identifier. */
  readonly recipientSetId: string;
  /** The recipient-set reference. */
  readonly setRef: string;
  /** The recipient-set display name, or `null`. */
  readonly displayName?: string | null;
}

/**
 * Current resource usage against quotas.
 *
 * @public
 */
export interface TenantQuotaUsage {
  /** Submission listeners in use. */
  readonly submissionListeners: number;
  /** MTA listeners in use. */
  readonly mtaListeners: number;
  /** Domains in use. */
  readonly domains: number;
  /** Inbound routes in use. */
  readonly inboundRoutes: number;
  /** Listener credentials in use. */
  readonly listenerCredentials: number;
  /** Routing-script source bytes in use. */
  readonly scriptSourceBytes: number;
  /** SMTP relays in use. */
  readonly smtpRelays: number;
  /** Storage integrations in use. */
  readonly storageIntegrations: number;
  /** HTTP endpoints in use. */
  readonly httpEndpoints: number;
  /** Auto-reply templates in use. */
  readonly autoReplyTemplates: number;
  /** Manual suppressions in use. */
  readonly manualTenantSuppressions: number;
  /** Recipient sets in use. */
  readonly recipientSets: number;
  /** Recipient-set members in use. */
  readonly recipientSetMembers: number;
  /** Dedicated IP leases in use. */
  readonly dedicatedIpLeases: number;
  /** Dedicated IP addresses in use. */
  readonly dedicatedIpAddresses: number;
  /** Highest listener-credential usage across listeners. */
  readonly listenerCredentialsPerListener?: ListenerScopedQuotaUsage;
  /** Highest routing-script revision usage across listeners. */
  readonly scriptRevisionsPerListener?: ListenerScopedQuotaUsage;
  /** Highest webhook-subscription usage across listeners. */
  readonly webhookSubscriptionsPerListener?: ListenerScopedQuotaUsage;
  /** Highest member usage across recipient sets. */
  readonly recipientSetMembersPerSet?: RecipientSetScopedQuotaUsage;
}

/**
 * Effective quotas after merging the guardrail profile with tenant overrides.
 *
 * `null` means the quota is unlimited or not configured.
 *
 * @public
 */
export interface EffectiveTenantQuotas {
  /** Source profile identifier. */
  readonly profileId: string;
  /** Source profile reference. */
  readonly profileRef: string;
  /** Source profile name. */
  readonly profileDisplayName: string;
  /** Whether the source profile is active. */
  readonly profileIsActive: boolean;
  /** Maximum submission listeners. */
  readonly maxSubmissionListeners: number | null;
  /** Maximum MTA listeners. */
  readonly maxMtaListeners: number | null;
  /** Maximum domains. */
  readonly maxDomains: number | null;
  /** Maximum inbound routes. */
  readonly maxInboundRoutes: number | null;
  /** Maximum listener credentials. */
  readonly maxListenerCredentials: number | null;
  /** Maximum listener credentials per listener. */
  readonly maxListenerCredentialsPerListener: number | null;
  /** Maximum routing-script source bytes. */
  readonly maxScriptSourceBytes: number | null;
  /** Maximum routing-script revisions per listener. */
  readonly maxScriptRevisionsPerListener: number | null;
  /** Maximum webhook subscriptions per listener. */
  readonly maxWebhookSubscriptionsPerListener: number | null;
  /** Maximum SMTP relays. */
  readonly maxSmtpRelays: number | null;
  /** Maximum storage integrations. */
  readonly maxStorageIntegrations: number | null;
  /** Maximum HTTP endpoints. */
  readonly maxHttpEndpoints: number | null;
  /** Maximum auto-reply templates. */
  readonly maxAutoReplyTemplates: number | null;
  /** Maximum manual suppressions. */
  readonly maxManualTenantSuppressions: number | null;
  /** Maximum recipient sets. */
  readonly maxRecipientSets: number | null;
  /** Maximum recipient-set members. */
  readonly maxRecipientSetMembers: number | null;
  /** Maximum recipient-set members per set. */
  readonly maxRecipientSetMembersPerSet: number | null;
  /** Maximum dedicated IP leases. */
  readonly maxDedicatedIpLeases: number | null;
  /** Maximum dedicated IP addresses. */
  readonly maxDedicatedIpAddresses: number | null;
  /** Submission base recipient rate per minute. */
  readonly submissionBaseRecipientRatePerMinute: number | null;
  /** Submission burst. */
  readonly submissionBurst: number | null;
  /** Submission maximum concurrency. */
  readonly submissionMaxConcurrency: number | null;
  /** Submission minimum rate multiplier. */
  readonly submissionMinRateMultiplier: number | null;
  /** MTA message rate per minute. */
  readonly mtaMessageRatePerMinute: number | null;
  /** MTA recipient rate per minute. */
  readonly mtaRecipientRatePerMinute: number | null;
  /** MTA task rate per minute. */
  readonly mtaTaskRatePerMinute: number | null;
  /** MTA burst. */
  readonly mtaBurst: number | null;
  /** MTA maximum concurrency. */
  readonly mtaMaxConcurrency: number | null;
  /** Whether the workspace may turn on Rspamd scanning for its MTA listeners. */
  readonly mtaRspamdScanningEnabled: boolean | null;
  /** Reputation recovery target score. */
  readonly reputationRecoveryTargetScore: number | null;
  /** Reputation spam-complaint weight. */
  readonly reputationSpamComplaintWeight: number | null;
  /** Reputation policy-violation weight. */
  readonly reputationPolicyViolationWeight: number | null;
  /** Reputation hard-bounce weight. */
  readonly reputationHardBounceWeight: number | null;
  /** Reputation unsubscribe weight. */
  readonly reputationUnsubscribeWeight: number | null;
  /** Reputation negative-streak bonus cap. */
  readonly reputationNegativeStreakBonusCap: number | null;
  /** Reputation unsubscribe window, in seconds. */
  readonly reputationUnsubscribeWindowSeconds: number | null;
  /** Reputation unsubscribe threshold. */
  readonly reputationUnsubscribeThreshold: number | null;
  /** Reputation recovery quiet period, in seconds. */
  readonly reputationRecoveryQuietPeriodSeconds: number | null;
  /** Reputation recovery successes per point. */
  readonly reputationRecoverySuccessesPerPoint: number | null;
}

/**
 * Effective tenant quota state, usage, and over-limit flags.
 *
 * @public
 */
export interface TenantQuota {
  /** Tenant identifier. */
  readonly tenantId: string;
  /** Tenant slug. */
  readonly tenantSlug: string;
  /** The guardrail profile in effect. */
  readonly guardrailProfile: TenantQuotaGuardrailProfile;
  /** Effective quotas. */
  readonly effective: EffectiveTenantQuotas;
  /** Current usage. */
  readonly usage: TenantQuotaUsage;
  /** Map of quota name to whether it is over limit. */
  readonly overLimit: Readonly<Record<string, boolean>>;
}
