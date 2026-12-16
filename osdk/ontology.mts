import {
  type InterfaceType,
  type ObjectType,
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineLink,
  defineObject,
  importOntologyEntity,
  importSharedPropertyType,
} from "@osdk/maker";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const dbl = () => ({ type: "double" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const reqStr = () => ({ customParameterType: "string" as const, required: true });
const reqInt = () => ({ customParameterType: "integer" as const, required: true });
const reqDbl = () => ({ customParameterType: "double" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

// Canonical SharedPropertyTypes imported from com-junkawasaki/west-manifest governance-core (zero local duplication)
export const sptValidationDigest = importSharedPropertyType({
  apiName: "validationDigest",
  packageName: "gov",
  typeHint: "string",
});
export const sptExecutionMode = importSharedPropertyType({
  apiName: "executionMode",
  packageName: "gov",
  typeHint: "string",
});
export const sptEgressPermitted = importSharedPropertyType({
  apiName: "egressPermitted",
  packageName: "gov",
  typeHint: "boolean",
});
export const sptGovernanceStatus = importSharedPropertyType({
  apiName: "governanceStatus",
  packageName: "gov",
  typeHint: "string",
});

// Canonical InterfaceType imported from west-manifest.governance-core
export const extDomainGovernedArtifact = {
  __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
  apiName: "gov.DomainGovernedArtifact",
  displayMetadata: {
    displayName: "DomainGovernedArtifact",
    description: "Canonical governed artifact interface imported from west-manifest governance-core.",
  },
  status: { type: "active" as const },
  extendsInterfaces: [],
  links: [],
  propertiesV2: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
  propertiesV3: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
} as const;
importOntologyEntity(extDomainGovernedArtifact as unknown as Parameters<typeof importOntologyEntity>[0]);

// Canonical parent ObjectTypes imported for cross-ontology defineLink
export const extRepositoryAnchor = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "gov.RepositoryAnchor",
  displayName: "Repository Anchor",
  pluralDisplayName: "Repository Anchors",
  primaryKeyPropertyApiName: "repoId",
  titlePropertyApiName: "repoId",
  properties: [
    { apiName: "repoId", type: "string", displayName: "Repository ID" },
    { apiName: "org", type: "string", displayName: "Owned Organization" },
    { apiName: "verificationState", type: "string", displayName: "Verification State" },
  ],
} as const;
importOntologyEntity(extRepositoryAnchor as unknown as Parameters<typeof importOntologyEntity>[0]);

export const extCanonicalParent = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "oac.SekaiShushuDomain",
  displayName: "Sekai Shushu Domain",
  pluralDisplayName: "Sekai Shushu Domains",
  primaryKeyPropertyApiName: "domainId",
  titlePropertyApiName: "domainId",
  properties: [
    { apiName: "domainId", type: "string", displayName: "Canonical Parent ID" },
    { apiName: "canonicalCode", type: "string", displayName: "Canonical Code" },
  ],
} as const;
importOntologyEntity(extCanonicalParent as unknown as Parameters<typeof importOntologyEntity>[0]);

const interfaceMapping = [
  {
    implements: extDomainGovernedArtifact as unknown as InterfaceType,
    propertyMapping: [
      { interfaceProperty: "gov.validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "gov.executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "gov.egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "gov.governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objDistributionRelease = defineObject({
  apiName: "DistributionRelease",
  displayName: "Distribution Release",
  pluralDisplayName: "Distribution Releases",
  description: "A planned replication release for a CID across geo-zones, carrying inventory hash and replica placement decisions.",
  primaryKeyPropertyApiName: "releaseId",
  titlePropertyApiName: "releaseId",
  implementsInterfaces: interfaceMapping,
  properties: {
    releaseId: str(),
    cid: str(),
    inventorySha256: str(),
    replicationFactor: int(),
    replicaZones: str(),
    status: str(),
    recordedAt: ts(),
    epochId: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objIpnsRefreshRun = defineObject({
  apiName: "IpnsRefreshRun",
  displayName: "IPNS Refresh Run",
  pluralDisplayName: "IPNS Refresh Runs",
  description: "A single execution of the IPNS record refresh pipeline for a named key, tracking sequence and resolution outcome.",
  primaryKeyPropertyApiName: "runId",
  titlePropertyApiName: "runId",
  implementsInterfaces: interfaceMapping,
  properties: {
    runId: str(),
    releaseId: str(),
    ipnsName: str(),
    keyName: str(),
    cid: str(),
    networkSequence: int(),
    publishedSequence: int(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objCertificateSyncRun = defineObject({
  apiName: "CertificateSyncRun",
  displayName: "Certificate Sync Run",
  pluralDisplayName: "Certificate Sync Runs",
  description: "Tracks a TLS certificate synchronization event between Xavier and GAD endpoints for public apps or lake gateways.",
  primaryKeyPropertyApiName: "syncRunId",
  titlePropertyApiName: "syncRunId",
  implementsInterfaces: interfaceMapping,
  properties: {
    syncRunId: str(),
    sourceEndpoint: str(),
    targetEndpoint: str(),
    domainPattern: str(),
    syncStatus: str(),
    certFingerprint: str(),
    syncedAt: ts(),
    epochId: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objLakeEpoch = defineObject({
  apiName: "LakeEpoch",
  displayName: "Lake Epoch",
  pluralDisplayName: "Lake Epochs",
  description: "A versioned epoch of the lake inventory, used for delta-read, leaf verification, and graph-head reconciliation.",
  primaryKeyPropertyApiName: "epochId",
  titlePropertyApiName: "epochId",
  implementsInterfaces: interfaceMapping,
  properties: {
    epochId: str(),
    manifestPath: str(),
    blockCount: int(),
    inventoryHash: str(),
    deltaBlocks: int(),
    activatedAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objP2pDeliveryPath = defineObject({
  apiName: "P2pDeliveryPath",
  displayName: "P2P Delivery Path",
  pluralDisplayName: "P2P Delivery Paths",
  description: "End-to-end delivery path record tracking a CID from origin through gossip/bitswap bridge to consumer retrieval.",
  primaryKeyPropertyApiName: "pathId",
  titlePropertyApiName: "pathId",
  implementsInterfaces: interfaceMapping,
  properties: {
    pathId: str(),
    cid: str(),
    originZone: str(),
    bridgeNode: str(),
    consumerZone: str(),
    deliveryLatencyMs: int(),
    verified: bool(),
    releaseId: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objGraphHeadMirror = defineObject({
  apiName: "GraphHeadMirror",
  displayName: "Graph Head Mirror",
  pluralDisplayName: "Graph Head Mirrors",
  description: "Tracks a graph-head mirror operation syncing DAG head state between primary and secondary nodes.",
  primaryKeyPropertyApiName: "mirrorId",
  titlePropertyApiName: "mirrorId",
  implementsInterfaces: interfaceMapping,
  properties: {
    mirrorId: str(),
    sourceNode: str(),
    targetNode: str(),
    headCid: str(),
    syncedBlocks: int(),
    mirrorStatus: str(),
    lastSyncedAt: ts(),
    pathId: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkReleaseTriggersRefresh = defineLink({
  apiName: "releaseTriggersRefresh",
  one: {
    object: objDistributionRelease,
    metadata: {
      apiName: "refreshRuns",
      displayName: "refreshRuns",
      pluralDisplayName: "refreshRuns",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objIpnsRefreshRun,
    metadata: {
      apiName: "triggeringRelease",
      displayName: "triggeringRelease",
      pluralDisplayName: "triggeringRelease",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "releaseId",
});

export const linkEpochContainsRelease = defineLink({
  apiName: "epochContainsRelease",
  one: {
    object: objLakeEpoch,
    metadata: {
      apiName: "releases",
      displayName: "releases",
      pluralDisplayName: "releases",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objDistributionRelease,
    metadata: {
      apiName: "containingEpoch",
      displayName: "containingEpoch",
      pluralDisplayName: "containingEpoch",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "epochId",
});

export const linkReleaseDefinesPath = defineLink({
  apiName: "releaseDefinesPath",
  one: {
    object: objDistributionRelease,
    metadata: {
      apiName: "deliveryPaths",
      displayName: "deliveryPaths",
      pluralDisplayName: "deliveryPaths",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objP2pDeliveryPath,
    metadata: {
      apiName: "definingRelease",
      displayName: "definingRelease",
      pluralDisplayName: "definingRelease",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "releaseId",
});

export const linkPathMirrorsGraphHead = defineLink({
  apiName: "pathMirrorsGraphHead",
  one: {
    object: objP2pDeliveryPath,
    metadata: {
      apiName: "graphHeadMirrors",
      displayName: "graphHeadMirrors",
      pluralDisplayName: "graphHeadMirrors",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objGraphHeadMirror,
    metadata: {
      apiName: "mirroredPath",
      displayName: "mirroredPath",
      pluralDisplayName: "mirroredPath",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "pathId",
});

export const linkEpochSyncsCertificates = defineLink({
  apiName: "epochSyncsCertificates",
  one: {
    object: objLakeEpoch,
    metadata: {
      apiName: "certificateSyncRuns",
      displayName: "certificateSyncRuns",
      pluralDisplayName: "certificateSyncRuns",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objCertificateSyncRun,
    metadata: {
      apiName: "syncingEpoch",
      displayName: "syncingEpoch",
      pluralDisplayName: "syncingEpoch",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "epochId",
});

export const linkToRepositoryAnchor = defineLink({
  apiName: "yataverseDistributionToRepositoryAnchor",
  one: {
    object: extRepositoryAnchor as unknown as ObjectType,
    metadata: {
      apiName: "yataverseDistributionGovernedRecords",
      displayName: "yataverseDistributionGovernedRecords",
      pluralDisplayName: "yataverseDistributionGovernedRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objDistributionRelease,
    metadata: {
      apiName: "repositoryAnchor",
      displayName: "repositoryAnchor",
      pluralDisplayName: "repositoryAnchor",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "repositoryAnchorId",
});

export const linkToCanonicalParent = defineLink({
  apiName: "yataverseDistributionToCanonicalParent",
  one: {
    object: extCanonicalParent as unknown as ObjectType,
    metadata: {
      apiName: "yataverseDistributionDomainItems",
      displayName: "yataverseDistributionDomainItems",
      pluralDisplayName: "yataverseDistributionDomainItems",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objDistributionRelease,
    metadata: {
      apiName: "canonicalDomain",
      displayName: "canonicalDomain",
      pluralDisplayName: "canonicalDomain",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "canonicalTargetId",
});

export const actionCreateDistributionRelease = defineCreateObjectAction({
  objectType: objDistributionRelease,
  apiName: "create-distribution-release",
  displayName: "Create Distribution Release",
  description: "Creates a new distribution release for a given CID with replica zone planning.",
  status: "active",
  parameterConfiguration: {
    releaseId: reqStr(),
    cid: reqStr(),
    inventorySha256: reqStr(),
    replicationFactor: reqInt(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionExecuteIpnsRefresh = defineCreateObjectAction({
  objectType: objIpnsRefreshRun,
  apiName: "execute-ipns-refresh",
  displayName: "Execute IPNS Refresh",
  description: "Triggers an IPNS record refresh for the specified key and updates the run outcome.",
  status: "active",
  parameterConfiguration: {
    runId: reqStr(),
    releaseId: reqStr(),
    ipnsName: reqStr(),
    keyName: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionActivateLakeEpoch = defineCreateObjectAction({
  objectType: objLakeEpoch,
  apiName: "activate-lake-epoch",
  displayName: "Activate Lake Epoch",
  description: "Activates a new lake epoch, computing delta blocks and inventory hash.",
  status: "active",
  parameterConfiguration: {
    epochId: reqStr(),
    manifestPath: reqStr(),
    blockCount: reqInt(),
    inventoryHash: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionVerifyDeliveryPath = defineCreateObjectAction({
  objectType: objP2pDeliveryPath,
  apiName: "verify-delivery-path",
  displayName: "Verify Delivery Path",
  description: "Runs leaf verification on a delivery path and marks it verified or failed.",
  status: "active",
  parameterConfiguration: {
    pathId: reqStr(),
    cid: reqStr(),
    originZone: reqStr(),
    bridgeNode: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionSyncCertificate = defineCreateObjectAction({
  objectType: objCertificateSyncRun,
  apiName: "sync-certificate",
  displayName: "Sync Certificate",
  description: "Initiates a certificate sync between source and target endpoints.",
  status: "active",
  parameterConfiguration: {
    syncRunId: reqStr(),
    sourceEndpoint: reqStr(),
    targetEndpoint: reqStr(),
    domainPattern: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionReconcileGraphHead = defineCreateObjectAction({
  objectType: objGraphHeadMirror,
  apiName: "reconcile-graph-head",
  displayName: "Reconcile Graph Head",
  description: "Triggers a graph-head reconciliation between source and target nodes.",
  status: "active",
  parameterConfiguration: {
    mirrorId: reqStr(),
    sourceNode: reqStr(),
    targetNode: reqStr(),
    headCid: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
