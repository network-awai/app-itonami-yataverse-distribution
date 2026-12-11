import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordCertificateSyncRun {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    certNotAfter: {
      displayName: 'CertNotAfter';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    executedAt: {
      displayName: 'ExecutedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    lineage: {
      displayName: 'Lineage';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    operationKind: {
      displayName: 'OperationKind';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    outcome: {
      displayName: 'Outcome';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    sourceHost: {
      displayName: 'SourceHost';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    syncId: {
      displayName: 'SyncId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    targetHost: {
      displayName: 'TargetHost';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Record a TLS/DNS-01 renewal or cert-sync operation between Xavier and gad under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE semantics.
   */
  export interface Params {
    readonly certNotAfter: ActionParam.PrimitiveType<'string'>;

    readonly executedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly lineage: ActionParam.PrimitiveType<'string'>;

    readonly operationKind: ActionParam.PrimitiveType<'string'>;

    readonly outcome: ActionParam.PrimitiveType<'string'>;

    readonly sourceHost: ActionParam.PrimitiveType<'string'>;

    readonly syncId: ActionParam.PrimitiveType<'string'>;

    readonly targetHost: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record a TLS/DNS-01 renewal or cert-sync operation between Xavier and gad under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE semantics.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordCertificateSyncRun.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordCertificateSyncRun.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record a TLS/DNS-01 renewal or cert-sync operation between Xavier and gad under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE semantics.
 * @param {ActionParam.PrimitiveType<"string">} certNotAfter
 * @param {ActionParam.PrimitiveType<"timestamp">} executedAt
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} lineage
 * @param {ActionParam.PrimitiveType<"string">} operationKind
 * @param {ActionParam.PrimitiveType<"string">} outcome
 * @param {ActionParam.PrimitiveType<"string">} sourceHost
 * @param {ActionParam.PrimitiveType<"string">} syncId
 * @param {ActionParam.PrimitiveType<"string">} targetHost
 */
export interface recordCertificateSyncRun extends ActionDefinition<recordCertificateSyncRun.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordCertificateSyncRun';
    description: 'Record a TLS/DNS-01 renewal or cert-sync operation between Xavier and gad under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE semantics.';
    displayName: 'Record Certificate Sync Run';
    modifiedEntities: {
      CertificateSyncRun: {
        created: true;
        modified: false;
      };
    };
    parameters: recordCertificateSyncRun.ParamsDefinition;
    rid: 'ri.action.record-certificate-sync-run';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-certificate-sync-run';

    signatures: recordCertificateSyncRun.Signatures;
  };
  apiName: 'recordCertificateSyncRun';
  type: 'action';
  unsanitizedApiName: 'record-certificate-sync-run';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordCertificateSyncRun: recordCertificateSyncRun = {
  apiName: 'recordCertificateSyncRun',
  type: 'action',
  unsanitizedApiName: 'record-certificate-sync-run',
  osdkMetadata: $osdkMetadata,
};
