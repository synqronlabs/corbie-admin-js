/**
 * Storage integration models.
 *
 * @packageDocumentation
 */

import type { MaskedCredential } from "./integrations.js";

/**
 * Wire representation of a tenant storage integration.
 *
 * `bucketName`, `region`, `endpointUrl`, `forcePathStyle`, and `accessKey` are
 * returned exactly as the last create or update wrote them. The configuration
 * fields and `secretKey` are omitted when the integration configuration cannot
 * be read now. The integration record itself is still returned and can be
 * updated or deleted.
 *
 * @public
 */
export interface StorageIntegrationData {
  /** Integration identifier. */
  readonly id: string;
  /** Owning tenant identifier. */
  readonly tenantId: string;
  /** Immutable storage reference. */
  readonly storageRef: string;
  /** Human-readable name. */
  readonly displayName: string;
  /** Whether the integration is active. */
  readonly isActive: boolean;
  /** Whether credentials are stored for the integration. */
  readonly credentialsPresent: boolean;
  /** Bucket name, when the stored configuration is readable. */
  readonly bucketName?: string;
  /** Bucket region, when the stored configuration is readable. */
  readonly region?: string;
  /** Endpoint URL, when the stored configuration is readable. */
  readonly endpointUrl?: string;
  /** Whether path-style addressing is forced, when readable. */
  readonly forcePathStyle?: boolean;
  /** Object-storage access key, when the stored configuration is readable. */
  readonly accessKey?: string;
  /** Masked secret-key metadata, when the stored configuration is readable. */
  readonly secretKey?: MaskedCredential;
}

/**
 * Request body for `POST /v1/tenants/{slug}/storage-integrations`.
 *
 * @public
 */
export interface CreateStorageIntegrationRequest {
  /** Immutable reference; starts with a letter or digit. */
  readonly storageRef: string;
  /** Human-readable name. */
  readonly displayName: string;
  /** Object-storage access key. */
  readonly accessKey: string;
  /** Object-storage secret key. */
  readonly secretKey: string;
  /** Bucket name. */
  readonly bucketName: string;
  /** Bucket region. */
  readonly region: string;
  /**
   * Endpoint URL; an empty string selects the AWS endpoint of the region.
   *
   * When present, it must be an absolute `http` or `https` URL without user
   * information, query, or fragment.
   */
  readonly endpointUrl: string;
  /** Whether to force path-style addressing. Defaults to `false`. */
  readonly forcePathStyle?: boolean;
}

/**
 * Request body for `PUT /v1/tenants/{slug}/storage-integrations/{id}`.
 *
 * @public
 */
export interface UpdateStorageIntegrationRequest {
  /** Human-readable name. */
  readonly displayName: string;
  /** Object-storage access key. */
  readonly accessKey: string;
  /** Object-storage secret key. */
  readonly secretKey: string;
  /** Bucket name. */
  readonly bucketName: string;
  /** Bucket region. */
  readonly region: string;
  /**
   * Endpoint URL; an empty string selects the AWS endpoint of the region.
   *
   * When present, it must be an absolute `http` or `https` URL without user
   * information, query, or fragment.
   */
  readonly endpointUrl: string;
  /** Whether to force path-style addressing. Defaults to `false`. */
  readonly forcePathStyle?: boolean;
}
