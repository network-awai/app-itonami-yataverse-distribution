import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace registerDistributionRelease {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    cid: {
      displayName: 'Cid';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    inventorySha256: {
      displayName: 'InventorySha256';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    recordedAt: {
      displayName: 'RecordedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    releaseId: {
      displayName: 'ReleaseId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    replicationFactor: {
      displayName: 'ReplicationFactor';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    replicaZones: {
      displayName: 'ReplicaZones';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    status: {
      displayName: 'Status';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Register or validate a Yataverse CID distribution release plan under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE semantics.
   */
  export interface Params {
    readonly cid: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly inventorySha256: ActionParam.PrimitiveType<'string'>;

    readonly recordedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly releaseId: ActionParam.PrimitiveType<'string'>;

    readonly replicationFactor: ActionParam.PrimitiveType<'integer'>;

    readonly replicaZones: ActionParam.PrimitiveType<'string'>;

    readonly status: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Register or validate a Yataverse CID distribution release plan under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE semantics.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: registerDistributionRelease.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<registerDistributionRelease.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Register or validate a Yataverse CID distribution release plan under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE semantics.
 * @param {ActionParam.PrimitiveType<"string">} cid
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} inventorySha256
 * @param {ActionParam.PrimitiveType<"timestamp">} recordedAt
 * @param {ActionParam.PrimitiveType<"string">} releaseId
 * @param {ActionParam.PrimitiveType<"integer">} replicationFactor
 * @param {ActionParam.PrimitiveType<"string">} replicaZones
 * @param {ActionParam.PrimitiveType<"string">} status
 */
export interface registerDistributionRelease extends ActionDefinition<registerDistributionRelease.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'registerDistributionRelease';
    description: 'Register or validate a Yataverse CID distribution release plan under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE semantics.';
    displayName: 'Register Distribution Release';
    modifiedEntities: {
      DistributionRelease: {
        created: true;
        modified: false;
      };
    };
    parameters: registerDistributionRelease.ParamsDefinition;
    rid: 'ri.action.register-distribution-release';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'register-distribution-release';

    signatures: registerDistributionRelease.Signatures;
  };
  apiName: 'registerDistributionRelease';
  type: 'action';
  unsanitizedApiName: 'register-distribution-release';
  osdkMetadata: typeof $osdkMetadata;
}

export const registerDistributionRelease: registerDistributionRelease = {
  apiName: 'registerDistributionRelease',
  type: 'action',
  unsanitizedApiName: 'register-distribution-release',
  osdkMetadata: $osdkMetadata,
};
