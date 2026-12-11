import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace applyNginxIngestProfile {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    configDir: {
      displayName: 'ConfigDir';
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
    healthUrl: {
      displayName: 'HealthUrl';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    hostname: {
      displayName: 'Hostname';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    profileId: {
      displayName: 'ProfileId';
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
    targetNode: {
      displayName: 'TargetNode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    tlsEnabled: {
      displayName: 'TlsEnabled';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
  };

  /**
   * Validate or apply a block-ingest nginx profile under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE semantics.
   */
  export interface Params {
    readonly configDir: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly healthUrl: ActionParam.PrimitiveType<'string'>;

    readonly hostname: ActionParam.PrimitiveType<'string'>;

    readonly profileId: ActionParam.PrimitiveType<'string'>;

    readonly status: ActionParam.PrimitiveType<'string'>;

    readonly targetNode: ActionParam.PrimitiveType<'string'>;

    readonly tlsEnabled: ActionParam.PrimitiveType<'boolean'>;

    readonly updatedAt: ActionParam.PrimitiveType<'timestamp'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Validate or apply a block-ingest nginx profile under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE semantics.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: applyNginxIngestProfile.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<applyNginxIngestProfile.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Validate or apply a block-ingest nginx profile under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE semantics.
 * @param {ActionParam.PrimitiveType<"string">} configDir
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} healthUrl
 * @param {ActionParam.PrimitiveType<"string">} hostname
 * @param {ActionParam.PrimitiveType<"string">} profileId
 * @param {ActionParam.PrimitiveType<"string">} status
 * @param {ActionParam.PrimitiveType<"string">} targetNode
 * @param {ActionParam.PrimitiveType<"boolean">} tlsEnabled
 * @param {ActionParam.PrimitiveType<"timestamp">} updatedAt
 */
export interface applyNginxIngestProfile extends ActionDefinition<applyNginxIngestProfile.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'applyNginxIngestProfile';
    description: 'Validate or apply a block-ingest nginx profile under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE semantics.';
    displayName: 'Apply Nginx Ingest Profile';
    modifiedEntities: {
      NginxIngestProfile: {
        created: true;
        modified: false;
      };
    };
    parameters: applyNginxIngestProfile.ParamsDefinition;
    rid: 'ri.action.apply-nginx-ingest-profile';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'apply-nginx-ingest-profile';

    signatures: applyNginxIngestProfile.Signatures;
  };
  apiName: 'applyNginxIngestProfile';
  type: 'action';
  unsanitizedApiName: 'apply-nginx-ingest-profile';
  osdkMetadata: typeof $osdkMetadata;
}

export const applyNginxIngestProfile: applyNginxIngestProfile = {
  apiName: 'applyNginxIngestProfile',
  type: 'action',
  unsanitizedApiName: 'apply-nginx-ingest-profile',
  osdkMetadata: $osdkMetadata,
};
