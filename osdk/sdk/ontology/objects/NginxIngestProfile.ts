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

export namespace NginxIngestProfile {
  export type PropertyKeys =
    | 'configDir'
    | 'executionMode'
    | 'healthUrl'
    | 'hostname'
    | 'profileId'
    | 'status'
    | 'targetNode'
    | 'tlsEnabled'
    | 'updatedAt';

  export type Links = {};

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'ConfigDir'
     */
    readonly configDir: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'HealthUrl'
     */
    readonly healthUrl: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Hostname'
     */
    readonly hostname: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ProfileId'
     */
    readonly profileId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'Status'
     */
    readonly status: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TargetNode'
     */
    readonly targetNode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TlsEnabled'
     */
    readonly tlsEnabled: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<NginxIngestProfile, NginxIngestProfile.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof NginxIngestProfile.Props = keyof NginxIngestProfile.Props,
  > = $Osdk.Instance<NginxIngestProfile, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof NginxIngestProfile.Props = keyof NginxIngestProfile.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface NginxIngestProfile extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'NginxIngestProfile';
  primaryKeyApiName: 'profileId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: NginxIngestProfile.ObjectSet;
    props: NginxIngestProfile.Props;
    linksType: NginxIngestProfile.Links;
    strictProps: NginxIngestProfile.StrictProps;
    requiredProps: 'profileId';
    apiName: 'NginxIngestProfile';
    description: undefined;
    displayName: 'Nginx Ingest Profile';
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
    primaryKeyApiName: 'profileId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'ConfigDir'
       */
      configDir: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'HealthUrl'
       */
      healthUrl: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Hostname'
       */
      hostname: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ProfileId'
       */
      profileId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Status'
       */
      status: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TargetNode'
       */
      targetNode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TlsEnabled'
       */
      tlsEnabled: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.NginxIngestProfile';
    status: 'ACTIVE';
    titleProperty: 'hostname';
    type: 'object';
    visibility: undefined;
  };
}

export const NginxIngestProfile = {
  type: 'object',
  apiName: 'NginxIngestProfile',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'profileId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.NginxIngestProfile',
  },
} satisfies NginxIngestProfile & { internalDoNotUseMetadata: { rid: string } } as NginxIngestProfile;
