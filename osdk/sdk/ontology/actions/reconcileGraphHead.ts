import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace reconcileGraphHead {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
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
    headCid: {
      displayName: 'HeadCid';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    lastSyncedAt: {
      displayName: 'LastSyncedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    mirrorId: {
      displayName: 'MirrorId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    mirrorStatus: {
      displayName: 'MirrorStatus';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    pathId: {
      displayName: 'PathId';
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
    sourceNode: {
      displayName: 'SourceNode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    syncedBlocks: {
      displayName: 'SyncedBlocks';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    targetNode: {
      displayName: 'TargetNode';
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
   * Triggers a graph-head reconciliation between source and target nodes.
   */
  export interface Params {
    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly headCid: ActionParam.PrimitiveType<'string'>;

    readonly lastSyncedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly mirrorId: ActionParam.PrimitiveType<'string'>;

    readonly mirrorStatus?: ActionParam.PrimitiveType<'string'> | null;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly pathId?: ActionParam.PrimitiveType<'string'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly sourceNode: ActionParam.PrimitiveType<'string'>;

    readonly syncedBlocks?: ActionParam.PrimitiveType<'integer'> | null;

    readonly targetNode: ActionParam.PrimitiveType<'string'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Triggers a graph-head reconciliation between source and target nodes.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: reconcileGraphHead.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<reconcileGraphHead.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Triggers a graph-head reconciliation between source and target nodes.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} headCid
 * @param {ActionParam.PrimitiveType<"timestamp">} [lastSyncedAt]
 * @param {ActionParam.PrimitiveType<"string">} mirrorId
 * @param {ActionParam.PrimitiveType<"string">} [mirrorStatus]
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} [pathId]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"string">} sourceNode
 * @param {ActionParam.PrimitiveType<"integer">} [syncedBlocks]
 * @param {ActionParam.PrimitiveType<"string">} targetNode
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface reconcileGraphHead extends ActionDefinition<reconcileGraphHead.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'reconcileGraphHead';
    description: 'Triggers a graph-head reconciliation between source and target nodes.';
    displayName: 'Reconcile Graph Head';
    modifiedEntities: {
      GraphHeadMirror: {
        created: true;
        modified: false;
      };
    };
    parameters: reconcileGraphHead.ParamsDefinition;
    rid: 'ri.action.reconcile-graph-head';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'reconcile-graph-head';

    signatures: reconcileGraphHead.Signatures;
  };
  apiName: 'reconcileGraphHead';
  type: 'action';
  unsanitizedApiName: 'reconcile-graph-head';
  osdkMetadata: typeof $osdkMetadata;
}

export const reconcileGraphHead: reconcileGraphHead = {
  apiName: 'reconcileGraphHead',
  type: 'action',
  unsanitizedApiName: 'reconcile-graph-head',
  osdkMetadata: $osdkMetadata,
};
