import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { DistributionRelease } from './DistributionRelease.js';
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

export namespace IpnsRefreshRun {
  export type PropertyKeys =
    | 'cid'
    | 'executedAt'
    | 'executionMode'
    | 'ipnsName'
    | 'keyName'
    | 'networkSequence'
    | 'outcome'
    | 'publishedSequence'
    | 'releaseId'
    | 'resolvedTarget'
    | 'runId';

  export interface Links {
    readonly release: $SingleLinkAccessor<DistributionRelease>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'Cid'
     */
    readonly cid: $PropType['string'] | undefined;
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
     *   display name: 'IpnsName'
     */
    readonly ipnsName: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'KeyName'
     */
    readonly keyName: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'NetworkSequence'
     */
    readonly networkSequence: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Outcome'
     */
    readonly outcome: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'PublishedSequence'
     */
    readonly publishedSequence: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReleaseId'
     */
    readonly releaseId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ResolvedTarget'
     */
    readonly resolvedTarget: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RunId'
     */
    readonly runId: $PropType['string'];
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<IpnsRefreshRun, IpnsRefreshRun.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof IpnsRefreshRun.Props = keyof IpnsRefreshRun.Props,
  > = $Osdk.Instance<IpnsRefreshRun, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof IpnsRefreshRun.Props = keyof IpnsRefreshRun.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface IpnsRefreshRun extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'IpnsRefreshRun';
  primaryKeyApiName: 'runId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: IpnsRefreshRun.ObjectSet;
    props: IpnsRefreshRun.Props;
    linksType: IpnsRefreshRun.Links;
    strictProps: IpnsRefreshRun.StrictProps;
    requiredProps: 'runId';
    apiName: 'IpnsRefreshRun';
    description: undefined;
    displayName: 'IPNS Refresh Run';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      release: $ObjectMetadata.Link<DistributionRelease, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'runId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'Cid'
       */
      cid: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'IpnsName'
       */
      ipnsName: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'KeyName'
       */
      keyName: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'NetworkSequence'
       */
      networkSequence: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Outcome'
       */
      outcome: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PublishedSequence'
       */
      publishedSequence: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReleaseId'
       */
      releaseId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ResolvedTarget'
       */
      resolvedTarget: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RunId'
       */
      runId: $PropertyDef<'string', 'non-nullable', 'single'>;
    };
    rid: 'ri.IpnsRefreshRun';
    status: 'ACTIVE';
    titleProperty: 'ipnsName';
    type: 'object';
    visibility: undefined;
  };
}

export const IpnsRefreshRun = {
  type: 'object',
  apiName: 'IpnsRefreshRun',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'runId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.IpnsRefreshRun',
  },
} satisfies IpnsRefreshRun & { internalDoNotUseMetadata: { rid: string } } as IpnsRefreshRun;
