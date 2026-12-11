import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { DistributionRelease } from '../objects/DistributionRelease.js';

export namespace updateDistributionReleaseStatus {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    cid: {
      displayName: 'Cid';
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
    inventorySha256: {
      displayName: 'InventorySha256';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<DistributionRelease>;
    };
    recordedAt: {
      displayName: 'RecordedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    replicationFactor: {
      displayName: 'ReplicationFactor';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    replicaZones: {
      displayName: 'ReplicaZones';
      multiplicity: false;
      nullable: true;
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
   * Transition a DistributionRelease status after VALIDATE_ONLY dry-run validation.
   */
  export interface Params {
    readonly cid?: ActionParam.PrimitiveType<'string'> | null;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly inventorySha256?: ActionParam.PrimitiveType<'string'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<DistributionRelease>;

    readonly recordedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly replicationFactor?: ActionParam.PrimitiveType<'integer'> | null;

    readonly replicaZones?: ActionParam.PrimitiveType<'string'> | null;

    readonly status: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Transition a DistributionRelease status after VALIDATE_ONLY dry-run validation.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: updateDistributionReleaseStatus.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<updateDistributionReleaseStatus.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Transition a DistributionRelease status after VALIDATE_ONLY dry-run validation.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [cid]
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} [inventorySha256]
 * @param {ActionParam.ObjectType<DistributionRelease>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"timestamp">} recordedAt
 * @param {ActionParam.PrimitiveType<"integer">} [replicationFactor]
 * @param {ActionParam.PrimitiveType<"string">} [replicaZones]
 * @param {ActionParam.PrimitiveType<"string">} status
 */
export interface updateDistributionReleaseStatus extends ActionDefinition<updateDistributionReleaseStatus.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updateDistributionReleaseStatus';
    description: 'Transition a DistributionRelease status after VALIDATE_ONLY dry-run validation.';
    displayName: 'Update Distribution Release Status';
    modifiedEntities: {
      DistributionRelease: {
        created: false;
        modified: true;
      };
    };
    parameters: updateDistributionReleaseStatus.ParamsDefinition;
    rid: 'ri.action.update-distribution-release-status';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'update-distribution-release-status';

    signatures: updateDistributionReleaseStatus.Signatures;
  };
  apiName: 'updateDistributionReleaseStatus';
  type: 'action';
  unsanitizedApiName: 'update-distribution-release-status';
  osdkMetadata: typeof $osdkMetadata;
}

export const updateDistributionReleaseStatus: updateDistributionReleaseStatus = {
  apiName: 'updateDistributionReleaseStatus',
  type: 'action',
  unsanitizedApiName: 'update-distribution-release-status',
  osdkMetadata: $osdkMetadata,
};
