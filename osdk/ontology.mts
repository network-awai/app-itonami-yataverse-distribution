import {
  defineCreateObjectAction,
  defineLink,
  defineModifyObjectAction,
  defineObject,
} from "@osdk/maker";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const distributionRelease = defineObject({
  apiName: "DistributionRelease",
  displayName: "Distribution Release",
  pluralDisplayName: "Distribution Releases",
  primaryKeyPropertyApiName: "releaseId",
  titlePropertyApiName: "cid",
  properties: {
    releaseId: str(),
    cid: str(),
    inventorySha256: str(),
    replicationFactor: int(),
    replicaZones: str(),
    status: str(),
    executionMode: str(),
    recordedAt: ts(),
  },
});

export const ipnsRefreshRun = defineObject({
  apiName: "IpnsRefreshRun",
  displayName: "IPNS Refresh Run",
  pluralDisplayName: "IPNS Refresh Runs",
  primaryKeyPropertyApiName: "runId",
  titlePropertyApiName: "ipnsName",
  properties: {
    runId: str(),
    releaseId: str(),
    ipnsName: str(),
    keyName: str(),
    cid: str(),
    networkSequence: int(),
    publishedSequence: int(),
    resolvedTarget: str(),
    executionMode: str(),
    outcome: str(),
    executedAt: ts(),
  },
});

export const certificateSyncRun = defineObject({
  apiName: "CertificateSyncRun",
  displayName: "Certificate Sync Run",
  pluralDisplayName: "Certificate Sync Runs",
  primaryKeyPropertyApiName: "syncId",
  titlePropertyApiName: "lineage",
  properties: {
    syncId: str(),
    lineage: str(),
    operationKind: str(),
    sourceHost: str(),
    targetHost: str(),
    certNotAfter: str(),
    executionMode: str(),
    outcome: str(),
    executedAt: ts(),
  },
});

export const nginxIngestProfile = defineObject({
  apiName: "NginxIngestProfile",
  displayName: "Nginx Ingest Profile",
  pluralDisplayName: "Nginx Ingest Profiles",
  primaryKeyPropertyApiName: "profileId",
  titlePropertyApiName: "hostname",
  properties: {
    profileId: str(),
    hostname: str(),
    targetNode: str(),
    configDir: str(),
    healthUrl: str(),
    tlsEnabled: bool(),
    executionMode: str(),
    status: str(),
    updatedAt: ts(),
  },
});

export const operationReceipt = defineObject({
  apiName: "OperationReceipt",
  displayName: "Operation Receipt",
  pluralDisplayName: "Operation Receipts",
  primaryKeyPropertyApiName: "receiptId",
  titlePropertyApiName: "operationType",
  properties: {
    receiptId: str(),
    operationType: str(),
    subjectId: str(),
    executionMode: str(),
    validatedFirst: bool(),
    validationDigest: str(),
    status: str(),
    summary: str(),
    recordedAt: ts(),
  },
});

export const releaseIpnsRefreshRuns = defineLink({
  apiName: "release-ipns-refresh-runs",
  one: { object: distributionRelease, metadata: { apiName: "ipnsRefreshRuns" } },
  toMany: { object: ipnsRefreshRun, metadata: { apiName: "release" } },
  manyForeignKeyProperty: "releaseId",
});

export const registerDistributionRelease = defineCreateObjectAction({
  objectType: distributionRelease,
  apiName: "register-distribution-release",
  displayName: "Register Distribution Release",
  description:
    "Register or validate a Yataverse CID distribution release plan under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE semantics.",
  primaryKeyOption: "userInput",
  parameterConfiguration: {
    releaseId: { customParameterType: "string", required: true },
    cid: { customParameterType: "string", required: true },
    inventorySha256: { customParameterType: "string", required: true },
    replicationFactor: { customParameterType: "integer", required: true },
    replicaZones: { customParameterType: "string", required: true },
    status: {
      customParameterType: "string",
      required: true,
      allowedValues: oneOf(["planned", "verified", "published", "rolled-back"]),
    },
    executionMode: {
      customParameterType: "string",
      required: true,
      allowedValues: oneOf(EXECUTION_MODES),
    },
    recordedAt: { customParameterType: "timestamp", required: true },
  },
});

export const updateDistributionReleaseStatus = defineModifyObjectAction({
  objectType: distributionRelease,
  apiName: "update-distribution-release-status",
  displayName: "Update Distribution Release Status",
  description:
    "Transition a DistributionRelease status after VALIDATE_ONLY dry-run validation.",
  parameterConfiguration: {
    status: {
      customParameterType: "string",
      required: true,
      allowedValues: oneOf(["planned", "verified", "published", "rolled-back"]),
    },
    executionMode: {
      customParameterType: "string",
      required: true,
      allowedValues: oneOf(EXECUTION_MODES),
    },
    recordedAt: { customParameterType: "timestamp", required: true },
  },
});

export const recordIpnsRefreshRun = defineCreateObjectAction({
  objectType: ipnsRefreshRun,
  apiName: "record-ipns-refresh-run",
  displayName: "Record IPNS Refresh Run",
  description:
    "Record an IPNS refresh validation or sequence+1 publication run under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE semantics.",
  primaryKeyOption: "userInput",
  parameterConfiguration: {
    runId: { customParameterType: "string", required: true },
    releaseId: { customParameterType: "string", required: true },
    ipnsName: { customParameterType: "string", required: true },
    keyName: { customParameterType: "string", required: true },
    cid: { customParameterType: "string", required: true },
    networkSequence: { customParameterType: "integer", required: true },
    publishedSequence: { customParameterType: "integer", required: true },
    resolvedTarget: { customParameterType: "string", required: true },
    executionMode: {
      customParameterType: "string",
      required: true,
      allowedValues: oneOf(EXECUTION_MODES),
    },
    outcome: {
      customParameterType: "string",
      required: true,
      allowedValues: oneOf(["validated", "published", "refused"]),
    },
    executedAt: { customParameterType: "timestamp", required: true },
  },
});

export const recordCertificateSyncRun = defineCreateObjectAction({
  objectType: certificateSyncRun,
  apiName: "record-certificate-sync-run",
  displayName: "Record Certificate Sync Run",
  description:
    "Record a TLS/DNS-01 renewal or cert-sync operation between Xavier and gad under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE semantics.",
  primaryKeyOption: "userInput",
  parameterConfiguration: {
    syncId: { customParameterType: "string", required: true },
    lineage: {
      customParameterType: "string",
      required: true,
      allowedValues: oneOf(["yataverse-apps", "kaisya-domains", "ipfs.yataverse.com"]),
    },
    operationKind: {
      customParameterType: "string",
      required: true,
      allowedValues: oneOf([
        "dns01-auth",
        "dns01-cleanup",
        "push-to-gad",
        "receive-on-gad",
        "renew-public-https",
      ]),
    },
    sourceHost: { customParameterType: "string", required: true },
    targetHost: { customParameterType: "string", required: true },
    certNotAfter: { customParameterType: "string", required: true },
    executionMode: {
      customParameterType: "string",
      required: true,
      allowedValues: oneOf(EXECUTION_MODES),
    },
    outcome: {
      customParameterType: "string",
      required: true,
      allowedValues: oneOf([
        "validated",
        "installed",
        "unchanged",
        "restored-previous",
        "refused",
      ]),
    },
    executedAt: { customParameterType: "timestamp", required: true },
  },
});

export const applyNginxIngestProfile = defineCreateObjectAction({
  objectType: nginxIngestProfile,
  apiName: "apply-nginx-ingest-profile",
  displayName: "Apply Nginx Ingest Profile",
  description:
    "Validate or apply a block-ingest nginx profile under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE semantics.",
  primaryKeyOption: "userInput",
  parameterConfiguration: {
    profileId: { customParameterType: "string", required: true },
    hostname: { customParameterType: "string", required: true },
    targetNode: { customParameterType: "string", required: true },
    configDir: { customParameterType: "string", required: true },
    healthUrl: { customParameterType: "string", required: true },
    tlsEnabled: { customParameterType: "boolean", required: true },
    executionMode: {
      customParameterType: "string",
      required: true,
      allowedValues: oneOf(EXECUTION_MODES),
    },
    status: {
      customParameterType: "string",
      required: true,
      allowedValues: oneOf(["validated", "installed", "reloaded", "refused"]),
    },
    updatedAt: { customParameterType: "timestamp", required: true },
  },
});

export const recordOperationReceipt = defineCreateObjectAction({
  objectType: operationReceipt,
  apiName: "record-operation-receipt",
  displayName: "Record Operation Receipt",
  description:
    "Record an immutable OperationReceipt capturing VALIDATE_ONLY dry-run digest and execution outcome.",
  primaryKeyOption: "userInput",
  parameterConfiguration: {
    receiptId: { customParameterType: "string", required: true },
    operationType: {
      customParameterType: "string",
      required: true,
      allowedValues: oneOf([
        "distribution-release",
        "ipns-refresh",
        "certificate-sync",
        "nginx-ingest",
        "service-evidence-build",
      ]),
    },
    subjectId: { customParameterType: "string", required: true },
    executionMode: {
      customParameterType: "string",
      required: true,
      allowedValues: oneOf(EXECUTION_MODES),
    },
    validatedFirst: { customParameterType: "boolean", required: true },
    validationDigest: { customParameterType: "string", required: true },
    status: {
      customParameterType: "string",
      required: true,
      allowedValues: oneOf(["validated", "executed", "refused"]),
    },
    summary: { customParameterType: "string", required: true },
    recordedAt: { customParameterType: "timestamp", required: true },
  },
});
