import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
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
    | 'certNotAfter'
    | 'executedAt'
    | 'executionMode'
    | 'lineage'
    | 'operationKind'
    | 'outcome'
    | 'sourceHost'
    | 'syncId'
    | 'targetHost';

  export type Links = {};

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'CertNotAfter'
     */
    readonly certNotAfter: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutedAt'
     */
    readonly executedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Lineage'
     */
    readonly lineage: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OperationKind'
     */
    readonly operationKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Outcome'
     */
    readonly outcome: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SourceHost'
     */
    readonly sourceHost: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SyncId'
     */
    readonly syncId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'TargetHost'
     */
    readonly targetHost: $PropType['string'] | undefined;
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
  primaryKeyApiName: 'syncId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: CertificateSyncRun.ObjectSet;
    props: CertificateSyncRun.Props;
    linksType: CertificateSyncRun.Links;
    strictProps: CertificateSyncRun.StrictProps;
    requiredProps: 'syncId';
    apiName: 'CertificateSyncRun';
    description: undefined;
    displayName: 'Certificate Sync Run';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {};
    pluralDisplayName: '';
    primaryKeyApiName: 'syncId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'CertNotAfter'
       */
      certNotAfter: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutedAt'
       */
      executedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Lineage'
       */
      lineage: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OperationKind'
       */
      operationKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Outcome'
       */
      outcome: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SourceHost'
       */
      sourceHost: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SyncId'
       */
      syncId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TargetHost'
       */
      targetHost: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.CertificateSyncRun';
    status: 'ACTIVE';
    titleProperty: 'lineage';
    type: 'object';
    visibility: undefined;
  };
}

export const CertificateSyncRun = {
  type: 'object',
  apiName: 'CertificateSyncRun',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'syncId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.CertificateSyncRun',
  },
} satisfies CertificateSyncRun & { internalDoNotUseMetadata: { rid: string } } as CertificateSyncRun;
