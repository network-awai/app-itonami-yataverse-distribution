export const REPO_FULL_NAME = "network-awai/app-itonami-yataverse-distribution" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.network-awai-app-itonami-yataverse-distribution-v1" as const;
export const ONTOLOGY_NAMESPACE = "network.awai.yataversedistribution" as const;
export const ONTOLOGY_API_NAME = "networkAwaiAppItonamiYataverseDistribution" as const;
export const ONTOLOGY_DISPLAY_NAME = "Yataverse Distribution Ontology" as const;
export const ONTOLOGY_SUMMARY = "Geo-aware replication planning, p2p bridge, and delivery-path tracking for the yataverse.com bytes plane." as const;
export const INTERFACE_API_NAME = "gov.DomainGovernedArtifact" as const;
export const CROSS_ONTOLOGY_MODE = true as const;
export const ONTOLOGY_VERIFICATION_STATE = "hypothesis" as const;
export const CANONICAL_PARENT_OBJECT = "oac.SekaiShushuDomain" as const;
export const CANONICAL_PARENT_INTERFACE = "gov.DomainGovernedArtifact" as const;
export const IMPORTED_ONTOLOGY_REFS = ["west-manifest.governance-core (gov.DomainGovernedArtifact, gov.RepositoryAnchor)","itonami.oac.keisan.shushu (oac.SekaiShushuDomain)"] as const;
export const CROSS_ONTOLOGY_LINKS = [
  {
    "apiName": "yataverseDistributionToRepositoryAnchor",
    "fromObject": "DistributionRelease",
    "targetObject": "gov.RepositoryAnchor",
    "targetOntology": "west-manifest.governance-core",
    "foreignKey": "repositoryAnchorId"
  },
  {
    "apiName": "yataverseDistributionToCanonicalParent",
    "fromObject": "DistributionRelease",
    "targetObject": "oac.SekaiShushuDomain",
    "targetOntology": "itonami.oac.keisan.shushu",
    "foreignKey": "canonicalTargetId"
  }
] as const;
export const MD_DOCS_INDEXED = 8 as const;
export const SDK_PACKAGE_NAME = "@itonami/yataverse-distribution-osdk/1" as const;
export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const OBJECT_TYPE_PRIMARY_KEYS = {
  "DistributionRelease": "releaseId",
  "IpnsRefreshRun": "runId",
  "CertificateSyncRun": "syncRunId",
  "LakeEpoch": "epochId",
  "P2pDeliveryPath": "pathId",
  "GraphHeadMirror": "mirrorId"
} as const;
export const ACTION_BINDINGS = {
  "create-distribution-release": {
    "objectType": "DistributionRelease",
    "primaryKey": "releaseId"
  },
  "execute-ipns-refresh": {
    "objectType": "IpnsRefreshRun",
    "primaryKey": "runId"
  },
  "activate-lake-epoch": {
    "objectType": "LakeEpoch",
    "primaryKey": "epochId"
  },
  "verify-delivery-path": {
    "objectType": "P2pDeliveryPath",
    "primaryKey": "pathId"
  },
  "sync-certificate": {
    "objectType": "CertificateSyncRun",
    "primaryKey": "syncRunId"
  },
  "reconcile-graph-head": {
    "objectType": "GraphHeadMirror",
    "primaryKey": "mirrorId"
  }
} as const;
export type ActionApiName = keyof typeof ACTION_BINDINGS;
