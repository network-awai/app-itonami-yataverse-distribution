import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { P2pDeliveryPath } from './P2pDeliveryPath.js';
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

export namespace GraphHeadMirror {
  export type PropertyKeys =
    | 'canonicalTargetId'
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'headCid'
    | 'lastSyncedAt'
    | 'mirrorId'
    | 'mirrorStatus'
    | 'ontologyVerificationState'
    | 'pathId'
    | 'repositoryAnchorId'
    | 'sourceNode'
    | 'syncedBlocks'
    | 'targetNode'
    | 'updatedAt'
    | 'validationDigest';

  export interface Links {
    readonly mirroredPath: $SingleLinkAccessor<P2pDeliveryPath>;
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
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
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
     *   display name: 'HeadCid'
     */
    readonly headCid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LastSyncedAt'
     */
    readonly lastSyncedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'MirrorId'
     */
    readonly mirrorId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'MirrorStatus'
     */
    readonly mirrorStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OntologyVerificationState'
     */
    readonly ontologyVerificationState: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'PathId'
     */
    readonly pathId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RepositoryAnchorId'
     */
    readonly repositoryAnchorId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SourceNode'
     */
    readonly sourceNode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SyncedBlocks'
     */
    readonly syncedBlocks: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TargetNode'
     */
    readonly targetNode: $PropType['string'] | undefined;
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

  export interface ObjectSet extends $ObjectSet<GraphHeadMirror, GraphHeadMirror.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof GraphHeadMirror.Props = keyof GraphHeadMirror.Props,
  > = $Osdk.Instance<GraphHeadMirror, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof GraphHeadMirror.Props = keyof GraphHeadMirror.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface GraphHeadMirror extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'GraphHeadMirror';
  primaryKeyApiName: 'mirrorId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: GraphHeadMirror.ObjectSet;
    props: GraphHeadMirror.Props;
    linksType: GraphHeadMirror.Links;
    strictProps: GraphHeadMirror.StrictProps;
    requiredProps: 'mirrorId';
    apiName: 'GraphHeadMirror';
    description: 'Tracks a graph-head mirror operation syncing DAG head state between primary and secondary nodes.';
    displayName: 'Graph Head Mirror';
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
      mirroredPath: $ObjectMetadata.Link<P2pDeliveryPath, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'mirrorId';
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
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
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
       *   display name: 'HeadCid'
       */
      headCid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LastSyncedAt'
       */
      lastSyncedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'MirrorId'
       */
      mirrorId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'MirrorStatus'
       */
      mirrorStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OntologyVerificationState'
       */
      ontologyVerificationState: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PathId'
       */
      pathId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RepositoryAnchorId'
       */
      repositoryAnchorId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SourceNode'
       */
      sourceNode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SyncedBlocks'
       */
      syncedBlocks: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TargetNode'
       */
      targetNode: $PropertyDef<'string', 'nullable', 'single'>;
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
    rid: 'ri.GraphHeadMirror';
    status: 'ACTIVE';
    titleProperty: 'mirrorId';
    type: 'object';
    visibility: undefined;
  };
}

export const GraphHeadMirror = {
  type: 'object',
  apiName: 'GraphHeadMirror',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'mirrorId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.GraphHeadMirror',
  },
} satisfies GraphHeadMirror & { internalDoNotUseMetadata: { rid: string } } as GraphHeadMirror;
