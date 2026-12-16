import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace verifyDeliveryPath {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    bridgeNode: {
      displayName: 'BridgeNode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    cid: {
      displayName: 'Cid';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    consumerZone: {
      displayName: 'ConsumerZone';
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
    deliveryLatencyMs: {
      displayName: 'DeliveryLatencyMs';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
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
    originZone: {
      displayName: 'OriginZone';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    pathId: {
      displayName: 'PathId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    releaseId: {
      displayName: 'ReleaseId';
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
    verified: {
      displayName: 'Verified';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
  };

  /**
   * Runs leaf verification on a delivery path and marks it verified or failed.
   */
  export interface Params {
    readonly bridgeNode: ActionParam.PrimitiveType<'string'>;

    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly cid: ActionParam.PrimitiveType<'string'>;

    readonly consumerZone?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly deliveryLatencyMs?: ActionParam.PrimitiveType<'integer'> | null;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly originZone: ActionParam.PrimitiveType<'string'>;

    readonly pathId: ActionParam.PrimitiveType<'string'>;

    readonly releaseId?: ActionParam.PrimitiveType<'string'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly verified?: ActionParam.PrimitiveType<'boolean'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Runs leaf verification on a delivery path and marks it verified or failed.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: verifyDeliveryPath.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<verifyDeliveryPath.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Runs leaf verification on a delivery path and marks it verified or failed.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} bridgeNode
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"string">} cid
 * @param {ActionParam.PrimitiveType<"string">} [consumerZone]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"integer">} [deliveryLatencyMs]
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} originZone
 * @param {ActionParam.PrimitiveType<"string">} pathId
 * @param {ActionParam.PrimitiveType<"string">} [releaseId]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"boolean">} [verified]
 */
export interface verifyDeliveryPath extends ActionDefinition<verifyDeliveryPath.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'verifyDeliveryPath';
    description: 'Runs leaf verification on a delivery path and marks it verified or failed.';
    displayName: 'Verify Delivery Path';
    modifiedEntities: {
      P2pDeliveryPath: {
        created: true;
        modified: false;
      };
    };
    parameters: verifyDeliveryPath.ParamsDefinition;
    rid: 'ri.action.verify-delivery-path';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'verify-delivery-path';

    signatures: verifyDeliveryPath.Signatures;
  };
  apiName: 'verifyDeliveryPath';
  type: 'action';
  unsanitizedApiName: 'verify-delivery-path';
  osdkMetadata: typeof $osdkMetadata;
}

export const verifyDeliveryPath: verifyDeliveryPath = {
  apiName: 'verifyDeliveryPath',
  type: 'action',
  unsanitizedApiName: 'verify-delivery-path',
  osdkMetadata: $osdkMetadata,
};
