import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace syncCertificate {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    certFingerprint: {
      displayName: 'CertFingerprint';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    domainPattern: {
      displayName: 'DomainPattern';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    epochId: {
      displayName: 'EpochId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    repositoryAnchorId: {
      displayName: 'RepositoryAnchorId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    sourceEndpoint: {
      displayName: 'SourceEndpoint';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    syncedAt: {
      displayName: 'SyncedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    syncRunId: {
      displayName: 'SyncRunId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    syncStatus: {
      displayName: 'SyncStatus';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    targetEndpoint: {
      displayName: 'TargetEndpoint';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Initiates a certificate sync between source and target endpoints.
   */
  export interface Params {
    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly certFingerprint?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly domainPattern: ActionParam.PrimitiveType<'string'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly epochId?: ActionParam.PrimitiveType<'string'> | null;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly sourceEndpoint: ActionParam.PrimitiveType<'string'>;

    readonly syncedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly syncRunId: ActionParam.PrimitiveType<'string'>;

    readonly syncStatus?: ActionParam.PrimitiveType<'string'> | null;

    readonly targetEndpoint: ActionParam.PrimitiveType<'string'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Initiates a certificate sync between source and target endpoints.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: syncCertificate.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<syncCertificate.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Initiates a certificate sync between source and target endpoints.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"string">} [certFingerprint]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"string">} domainPattern
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} [epochId]
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"string">} sourceEndpoint
 * @param {ActionParam.PrimitiveType<"timestamp">} [syncedAt]
 * @param {ActionParam.PrimitiveType<"string">} syncRunId
 * @param {ActionParam.PrimitiveType<"string">} [syncStatus]
 * @param {ActionParam.PrimitiveType<"string">} targetEndpoint
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface syncCertificate extends ActionDefinition<syncCertificate.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'syncCertificate';
    description: 'Initiates a certificate sync between source and target endpoints.';
    displayName: 'Sync Certificate';
    modifiedEntities: {
      CertificateSyncRun: {
        created: true;
        modified: false;
      };
    };
    parameters: syncCertificate.ParamsDefinition;
    rid: 'ri.action.sync-certificate';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'sync-certificate';

    signatures: syncCertificate.Signatures;
  };
  apiName: 'syncCertificate';
  type: 'action';
  unsanitizedApiName: 'sync-certificate';
  osdkMetadata: typeof $osdkMetadata;
}

export const syncCertificate: syncCertificate = {
  apiName: 'syncCertificate',
  type: 'action',
  unsanitizedApiName: 'sync-certificate',
  osdkMetadata: $osdkMetadata,
};
