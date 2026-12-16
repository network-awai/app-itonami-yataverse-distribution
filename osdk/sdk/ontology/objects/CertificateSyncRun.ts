import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { LakeEpoch } from './LakeEpoch.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace CertificateSyncRun {
  export type PropertyKeys =
    | 'canonicalTargetId'
    | 'certFingerprint'
    | 'createdAt'
    | 'domainPattern'
    | 'egressPermitted'
    | 'epochId'
    | 'executionMode'
    | 'governanceStatus'
    | 'ontologyVerificationState'
    | 'repositoryAnchorId'
    | 'sourceEndpoint'
    | 'syncedAt'
    | 'syncRunId'
    | 'syncStatus'
    | 'targetEndpoint'
    | 'updatedAt'
    | 'validationDigest';

  export interface Links {
    readonly syncingEpoch: $SingleLinkAccessor<LakeEpoch>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'CanonicalTargetId'
     */
    readonly canonicalTargetId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CertFingerprint'
     */
    readonly certFingerprint: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DomainPattern'
     */
    readonly domainPattern: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EpochId'
     */
    readonly epochId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OntologyVerificationState'
     */
    readonly ontologyVerificationState: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RepositoryAnchorId'
     */
    readonly repositoryAnchorId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SourceEndpoint'
     */
    readonly sourceEndpoint: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SyncedAt'
     */
    readonly syncedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SyncRunId'
     */
    readonly syncRunId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'SyncStatus'
     */
    readonly syncStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TargetEndpoint'
     */
    readonly targetEndpoint: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<CertificateSyncRun, CertificateSyncRun.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof CertificateSyncRun.Props = keyof CertificateSyncRun.Props,
  > = $Osdk.Instance<CertificateSyncRun, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof CertificateSyncRun.Props = keyof CertificateSyncRun.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface CertificateSyncRun extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'CertificateSyncRun';
  primaryKeyApiName: 'syncRunId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: CertificateSyncRun.ObjectSet;
    props: CertificateSyncRun.Props;
    linksType: CertificateSyncRun.Links;
    strictProps: CertificateSyncRun.StrictProps;
    requiredProps: 'syncRunId';
    apiName: 'CertificateSyncRun';
    description: 'Tracks a TLS certificate synchronization event between Xavier and GAD endpoints for public apps or lake gateways.';
    displayName: 'Certificate Sync Run';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {
      'gov.DomainGovernedArtifact': {};
    };
    inverseInterfaceMap: {
      'gov.DomainGovernedArtifact': {};
    };
    links: {
      syncingEpoch: $ObjectMetadata.Link<LakeEpoch, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'syncRunId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'CanonicalTargetId'
       */
      canonicalTargetId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CertFingerprint'
       */
      certFingerprint: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DomainPattern'
       */
      domainPattern: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EpochId'
       */
      epochId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OntologyVerificationState'
       */
      ontologyVerificationState: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RepositoryAnchorId'
       */
      repositoryAnchorId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SourceEndpoint'
       */
      sourceEndpoint: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SyncedAt'
       */
      syncedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SyncRunId'
       */
      syncRunId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SyncStatus'
       */
      syncStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TargetEndpoint'
       */
      targetEndpoint: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.CertificateSyncRun';
    status: 'ACTIVE';
    titleProperty: 'syncRunId';
    type: 'object';
    visibility: undefined;
  };
}

export const CertificateSyncRun = {
  type: 'object',
  apiName: 'CertificateSyncRun',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'syncRunId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.CertificateSyncRun',
  },
} satisfies CertificateSyncRun & { internalDoNotUseMetadata: { rid: string } } as CertificateSyncRun;
