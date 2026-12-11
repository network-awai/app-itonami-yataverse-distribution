import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordIpnsRefreshRun {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    cid: {
      displayName: 'Cid';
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
      nullable: false;
      type: 'integer';
    };
    outcome: {
      displayName: 'Outcome';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    publishedSequence: {
      displayName: 'PublishedSequence';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    releaseId: {
      displayName: 'ReleaseId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    resolvedTarget: {
      displayName: 'ResolvedTarget';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    runId: {
      displayName: 'RunId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Record an IPNS refresh validation or sequence+1 publication run under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE semantics.
   */
  export interface Params {
    readonly cid: ActionParam.PrimitiveType<'string'>;

    readonly executedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly ipnsName: ActionParam.PrimitiveType<'string'>;

    readonly keyName: ActionParam.PrimitiveType<'string'>;

    readonly networkSequence: ActionParam.PrimitiveType<'integer'>;

    readonly outcome: ActionParam.PrimitiveType<'string'>;

    readonly publishedSequence: ActionParam.PrimitiveType<'integer'>;

    readonly releaseId: ActionParam.PrimitiveType<'string'>;

    readonly resolvedTarget: ActionParam.PrimitiveType<'string'>;

    readonly runId: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record an IPNS refresh validation or sequence+1 publication run under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE semantics.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordIpnsRefreshRun.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordIpnsRefreshRun.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record an IPNS refresh validation or sequence+1 publication run under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE semantics.
 * @param {ActionParam.PrimitiveType<"string">} cid
 * @param {ActionParam.PrimitiveType<"timestamp">} executedAt
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} ipnsName
 * @param {ActionParam.PrimitiveType<"string">} keyName
 * @param {ActionParam.PrimitiveType<"integer">} networkSequence
 * @param {ActionParam.PrimitiveType<"string">} outcome
 * @param {ActionParam.PrimitiveType<"integer">} publishedSequence
 * @param {ActionParam.PrimitiveType<"string">} releaseId
 * @param {ActionParam.PrimitiveType<"string">} resolvedTarget
 * @param {ActionParam.PrimitiveType<"string">} runId
 */
export interface recordIpnsRefreshRun extends ActionDefinition<recordIpnsRefreshRun.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordIpnsRefreshRun';
    description: 'Record an IPNS refresh validation or sequence+1 publication run under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE semantics.';
    displayName: 'Record IPNS Refresh Run';
    modifiedEntities: {
      IpnsRefreshRun: {
        created: true;
        modified: false;
      };
    };
    parameters: recordIpnsRefreshRun.ParamsDefinition;
    rid: 'ri.action.record-ipns-refresh-run';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-ipns-refresh-run';

    signatures: recordIpnsRefreshRun.Signatures;
  };
  apiName: 'recordIpnsRefreshRun';
  type: 'action';
  unsanitizedApiName: 'record-ipns-refresh-run';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordIpnsRefreshRun: recordIpnsRefreshRun = {
  apiName: 'recordIpnsRefreshRun',
  type: 'action',
  unsanitizedApiName: 'record-ipns-refresh-run',
  osdkMetadata: $osdkMetadata,
};
