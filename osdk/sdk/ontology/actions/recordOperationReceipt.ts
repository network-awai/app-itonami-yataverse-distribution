import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordOperationReceipt {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    operationType: {
      displayName: 'OperationType';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    receiptId: {
      displayName: 'ReceiptId';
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
    status: {
      displayName: 'Status';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    subjectId: {
      displayName: 'SubjectId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    summary: {
      displayName: 'Summary';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    validatedFirst: {
      displayName: 'ValidatedFirst';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Record an immutable OperationReceipt capturing VALIDATE_ONLY dry-run digest and execution outcome.
   */
  export interface Params {
    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly operationType: ActionParam.PrimitiveType<'string'>;

    readonly receiptId: ActionParam.PrimitiveType<'string'>;

    readonly recordedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly status: ActionParam.PrimitiveType<'string'>;

    readonly subjectId: ActionParam.PrimitiveType<'string'>;

    readonly summary: ActionParam.PrimitiveType<'string'>;

    readonly validatedFirst: ActionParam.PrimitiveType<'boolean'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record an immutable OperationReceipt capturing VALIDATE_ONLY dry-run digest and execution outcome.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordOperationReceipt.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordOperationReceipt.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record an immutable OperationReceipt capturing VALIDATE_ONLY dry-run digest and execution outcome.
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} operationType
 * @param {ActionParam.PrimitiveType<"string">} receiptId
 * @param {ActionParam.PrimitiveType<"timestamp">} recordedAt
 * @param {ActionParam.PrimitiveType<"string">} status
 * @param {ActionParam.PrimitiveType<"string">} subjectId
 * @param {ActionParam.PrimitiveType<"string">} summary
 * @param {ActionParam.PrimitiveType<"boolean">} validatedFirst
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface recordOperationReceipt extends ActionDefinition<recordOperationReceipt.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordOperationReceipt';
    description: 'Record an immutable OperationReceipt capturing VALIDATE_ONLY dry-run digest and execution outcome.';
    displayName: 'Record Operation Receipt';
    modifiedEntities: {
      OperationReceipt: {
        created: true;
        modified: false;
      };
    };
    parameters: recordOperationReceipt.ParamsDefinition;
    rid: 'ri.action.record-operation-receipt';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-operation-receipt';

    signatures: recordOperationReceipt.Signatures;
  };
  apiName: 'recordOperationReceipt';
  type: 'action';
  unsanitizedApiName: 'record-operation-receipt';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordOperationReceipt: recordOperationReceipt = {
  apiName: 'recordOperationReceipt',
  type: 'action',
  unsanitizedApiName: 'record-operation-receipt',
  osdkMetadata: $osdkMetadata,
};
