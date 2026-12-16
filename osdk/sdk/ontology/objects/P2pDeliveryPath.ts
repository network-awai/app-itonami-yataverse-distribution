import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { DistributionRelease } from './DistributionRelease.js';
import type { GraphHeadMirror } from './GraphHeadMirror.js';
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

export namespace P2pDeliveryPath {
  export type PropertyKeys =
    | 'bridgeNode'
    | 'canonicalTargetId'
    | 'cid'
    | 'consumerZone'
    | 'createdAt'
    | 'deliveryLatencyMs'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'ontologyVerificationState'
    | 'originZone'
    | 'pathId'
    | 'releaseId'
    | 'repositoryAnchorId'
    | 'updatedAt'
    | 'validationDigest'
    | 'verified';

  export interface Links {
    readonly definingRelease: $SingleLinkAccessor<DistributionRelease>;
    readonly graphHeadMirrors: GraphHeadMirror.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'BridgeNode'
     */
    readonly bridgeNode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CanonicalTargetId'
     */
    readonly canonicalTargetId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Cid'
     */
    readonly cid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ConsumerZone'
     */
    readonly consumerZone: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DeliveryLatencyMs'
     */
    readonly deliveryLatencyMs: $PropType['integer'] | undefined;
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
     *   display name: 'OntologyVerificationState'
     */
    readonly ontologyVerificationState: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OriginZone'
     */
    readonly originZone: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'PathId'
     */
    readonly pathId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'ReleaseId'
     */
    readonly releaseId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RepositoryAnchorId'
     */
    readonly repositoryAnchorId: $PropType['string'] | undefined;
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
    /**
     *   property status: active
     *
     *   display name: 'Verified'
     */
    readonly verified: $PropType['boolean'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<P2pDeliveryPath, P2pDeliveryPath.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof P2pDeliveryPath.Props = keyof P2pDeliveryPath.Props,
  > = $Osdk.Instance<P2pDeliveryPath, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof P2pDeliveryPath.Props = keyof P2pDeliveryPath.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface P2pDeliveryPath extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'P2pDeliveryPath';
  primaryKeyApiName: 'pathId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: P2pDeliveryPath.ObjectSet;
    props: P2pDeliveryPath.Props;
    linksType: P2pDeliveryPath.Links;
    strictProps: P2pDeliveryPath.StrictProps;
    requiredProps: 'pathId';
    apiName: 'P2pDeliveryPath';
    description: 'End-to-end delivery path record tracking a CID from origin through gossip/bitswap bridge to consumer retrieval.';
    displayName: 'P2P Delivery Path';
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
      definingRelease: $ObjectMetadata.Link<DistributionRelease, false>;
      graphHeadMirrors: $ObjectMetadata.Link<GraphHeadMirror, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'pathId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'BridgeNode'
       */
      bridgeNode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CanonicalTargetId'
       */
      canonicalTargetId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Cid'
       */
      cid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ConsumerZone'
       */
      consumerZone: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DeliveryLatencyMs'
       */
      deliveryLatencyMs: $PropertyDef<'integer', 'nullable', 'single'>;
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
       *   display name: 'OntologyVerificationState'
       */
      ontologyVerificationState: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OriginZone'
       */
      originZone: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PathId'
       */
      pathId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReleaseId'
       */
      releaseId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RepositoryAnchorId'
       */
      repositoryAnchorId: $PropertyDef<'string', 'nullable', 'single'>;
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
      /**
       *   property status: active
       *
       *   display name: 'Verified'
       */
      verified: $PropertyDef<'boolean', 'nullable', 'single'>;
    };
    rid: 'ri.P2pDeliveryPath';
    status: 'ACTIVE';
    titleProperty: 'pathId';
    type: 'object';
    visibility: undefined;
  };
}

export const P2pDeliveryPath = {
  type: 'object',
  apiName: 'P2pDeliveryPath',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'pathId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.P2pDeliveryPath',
  },
} satisfies P2pDeliveryPath & { internalDoNotUseMetadata: { rid: string } } as P2pDeliveryPath;
