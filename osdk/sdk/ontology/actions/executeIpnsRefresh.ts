import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace executeIpnsRefresh {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    cid: {
      displayName: 'Cid';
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
    ipnsName: {
      displayName: 'IpnsName';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    keyName: {
      displayName: 'KeyName';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    networkSequence: {
      displayName: 'NetworkSequence';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    publishedSequence: {
      displayName: 'PublishedSequence';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    releaseId: {
      displayName: 'ReleaseId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    repositoryAnchorId: {
      displayName: 'RepositoryAnchorId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    runId: {
      displayName: 'RunId';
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
   * Triggers an IPNS record refresh for the specified key and updates the run outcome.
   */
  export interface Params {
    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly cid?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly ipnsName: ActionParam.PrimitiveType<'string'>;

    readonly keyName: ActionParam.PrimitiveType<'string'>;

    readonly networkSequence?: ActionParam.PrimitiveType<'integer'> | null;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly publishedSequence?: ActionParam.PrimitiveType<'integer'> | null;

    readonly releaseId: ActionParam.PrimitiveType<'string'>;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly runId: ActionParam.PrimitiveType<'string'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Triggers an IPNS record refresh for the specified key and updates the run outcome.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: executeIpnsRefresh.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<executeIpnsRefresh.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Triggers an IPNS record refresh for the specified key and updates the run outcome.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"string">} [cid]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} ipnsName
 * @param {ActionParam.PrimitiveType<"string">} keyName
 * @param {ActionParam.PrimitiveType<"integer">} [networkSequence]
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"integer">} [publishedSequence]
 * @param {ActionParam.PrimitiveType<"string">} releaseId
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"string">} runId
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface executeIpnsRefresh extends ActionDefinition<executeIpnsRefresh.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'executeIpnsRefresh';
    description: 'Triggers an IPNS record refresh for the specified key and updates the run outcome.';
    displayName: 'Execute IPNS Refresh';
    modifiedEntities: {
      IpnsRefreshRun: {
        created: true;
        modified: false;
      };
    };
    parameters: executeIpnsRefresh.ParamsDefinition;
    rid: 'ri.action.execute-ipns-refresh';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'execute-ipns-refresh';

    signatures: executeIpnsRefresh.Signatures;
  };
  apiName: 'executeIpnsRefresh';
  type: 'action';
  unsanitizedApiName: 'execute-ipns-refresh';
  osdkMetadata: typeof $osdkMetadata;
}

export const executeIpnsRefresh: executeIpnsRefresh = {
  apiName: 'executeIpnsRefresh',
  type: 'action',
  unsanitizedApiName: 'execute-ipns-refresh',
  osdkMetadata: $osdkMetadata,
};
