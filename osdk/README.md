<!-- Auto-generated from osdk/ontology.mts + osdk/ontology.oac.kotoba. Do not hand-edit. -->
# network-awai/app-itonami-yataverse-distribution — Palantir OSDK & Kotoba OaC

- **Ontology RID**: `ri.ontology.main.ontology.network-awai-app-itonami-yataverse-distribution-v1`
- **Display Name**: Yataverse Distribution Ontology
- **Verification State**: `hypothesis`
- **Canonical Interface**: `gov.DomainGovernedArtifact` (zero local interface duplication)
- **Canonical Parent Target**: `oac.SekaiShushuDomain`
- **Cross-Ontology Links (2)**: `yataverseDistributionToRepositoryAnchor` -> `gov.RepositoryAnchor`, `yataverseDistributionToCanonicalParent` -> `oac.SekaiShushuDomain`
- **Indexed Markdown Artifacts**: 8 (`osdk/docs-manifest.oac.kotoba`)

## Local ObjectTypes (6)
- `DistributionRelease` (PK: `releaseId`) — A planned replication release for a CID across geo-zones, carrying inventory hash and replica placement decisions.
- `IpnsRefreshRun` (PK: `runId`) — A single execution of the IPNS record refresh pipeline for a named key, tracking sequence and resolution outcome.
- `CertificateSyncRun` (PK: `syncRunId`) — Tracks a TLS certificate synchronization event between Xavier and GAD endpoints for public apps or lake gateways.
- `LakeEpoch` (PK: `epochId`) — A versioned epoch of the lake inventory, used for delta-read, leaf verification, and graph-head reconciliation.
- `P2pDeliveryPath` (PK: `pathId`) — End-to-end delivery path record tracking a CID from origin through gossip/bitswap bridge to consumer retrieval.
- `GraphHeadMirror` (PK: `mirrorId`) — Tracks a graph-head mirror operation syncing DAG head state between primary and secondary nodes.
