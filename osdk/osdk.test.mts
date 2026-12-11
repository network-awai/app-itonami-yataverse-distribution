import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import {
  assertSafeEndpoint,
  computeActionDigest,
  createDistributionOsdkRuntime,
  runGovernedAction,
} from "./runtime.mts";
import {
  $Actions,
  $Objects,
  DistributionRelease,
  IpnsRefreshRun,
  OperationReceipt,
  registerDistributionRelease,
  updateDistributionReleaseStatus,
} from "./sdk/dist/index.js";

const osdkDir = import.meta.dirname;
const SAMPLE_CID = "bafkreigfslgs56tqnlo2unf2e73gbr77nnf5ismhi3yhkhg2w3gps52n7e";
const SAMPLE_SHA256 = "f616962875a0850efa824b53be45fc22edce39f4c280a32cb80b72a55b020188";
const SAMPLE_IPNS = "k51qzi5uqu5dlrtqhevrfpyrdr2c1thxug3iqys76xxbi7bgzm16mjti2bwrf2";
const NOW_ISO = "2026-12-11T14:00:00.000Z";

test("ontology.json defines all 5 ObjectTypes, 6 declarative ActionTypes, unique displayNames, and zero functionRules", async () => {
  const raw = JSON.parse(await readFile(join(osdkDir, "ontology.json"), "utf8")) as {
    ontology: {
      objectTypes: Record<
        string,
        { objectType: { apiName: string; propertyTypes: Record<string, { displayMetadata?: { displayName?: string } }> } }
      >;
      actionTypes: Record<
        string,
        { actionType: { metadata: { apiName: string }; actionTypeLogic: { logic: { rules: Array<{ type: string }> } } } }
      >;
    };
  };

  const objectNames = Object.values(raw.ontology.objectTypes)
    .map((entry) => entry.objectType.apiName)
    .sort();
  assert.deepEqual(objectNames, [
    "CertificateSyncRun",
    "DistributionRelease",
    "IpnsRefreshRun",
    "NginxIngestProfile",
    "OperationReceipt",
  ]);

  for (const [objKey, entry] of Object.entries(raw.ontology.objectTypes)) {
    const names = Object.values(entry.objectType.propertyTypes).map((p) => p.displayMetadata?.displayName);
    assert.equal(new Set(names).size, names.length, `Duplicate property displayName in ${objKey}`);
  }

  const actionNames = Object.values(raw.ontology.actionTypes)
    .map((entry) => entry.actionType.metadata.apiName)
    .sort();
  assert.deepEqual(actionNames, [
    "apply-nginx-ingest-profile",
    "record-certificate-sync-run",
    "record-ipns-refresh-run",
    "record-operation-receipt",
    "register-distribution-release",
    "update-distribution-release-status",
  ]);

  for (const [actKey, entry] of Object.entries(raw.ontology.actionTypes)) {
    const rules = entry.actionType.actionTypeLogic.logic.rules;
    assert(rules.length > 0, `Action ${actKey} must have declarative rules`);
    assert(
      rules.every((r) => r.type !== "functionRule"),
      `Action ${actKey} must not use functionRule`,
    );
  }
});

test("endpoint guard refuses non-loopback hosts, *.gftd.* hosts, and reserved port 8788", () => {
  assert.equal(assertSafeEndpoint("http://127.0.0.1:18799").hostname, "127.0.0.1");
  assert.throws(() => assertSafeEndpoint("https://api.example.com:8443"), /OSDK_NON_LOOPBACK_REFUSED/);
  assert.throws(() => assertSafeEndpoint("https://ops.gftd.ai"), /OSDK_FORBIDDEN_HOST/);
  assert.throws(() => assertSafeEndpoint("http://127.0.0.1:8788"), /OSDK_RESERVED_PORT_8788_REFUSED/);
});

test("direct VALIDATE_AND_EXECUTE without prior VALIDATE_ONLY is refused fail-closed", async () => {
  const runtime = createDistributionOsdkRuntime();
  const params = {
    releaseId: "rel-2026-12-11-01",
    cid: SAMPLE_CID,
    inventorySha256: SAMPLE_SHA256,
    replicationFactor: 2,
    replicaZones: "xavier,gad",
    status: "planned",
    executionMode: "VALIDATE_AND_EXECUTE",
    recordedAt: NOW_ISO,
  };

  await assert.rejects(
    () =>
      runtime.client(registerDistributionRelease).applyAction(params, {
        $validateOnly: false,
        $returnEdits: true,
      }),
    /VALIDATION_REQUIRED_BEFORE_EXECUTE/,
  );
  assert.equal(Object.keys(runtime.getSnapshot().objects.DistributionRelease).length, 0);
});

test("VALIDATE_ONLY -> VALIDATE_AND_EXECUTE enforces single-use payload digest and persists objects via @osdk/client", async () => {
  const workDir = await mkdtemp(join(tmpdir(), "yataverse-osdk-test-"));
  const storagePath = join(workDir, "store.json");
  try {
    const runtime = createDistributionOsdkRuntime({ storagePath });
    const releaseParams = {
      releaseId: "rel-2026-12-11-02",
      cid: SAMPLE_CID,
      inventorySha256: SAMPLE_SHA256,
      replicationFactor: 2,
      replicaZones: "xavier,gad",
      status: "planned",
      recordedAt: NOW_ISO,
    };

    // 1. Dry-run VALIDATE_ONLY succeeds without mutating store.
    const dryRun = await runGovernedAction(runtime, "register-distribution-release", releaseParams, {
      execute: false,
    });
    assert.equal(dryRun.executionMode, "VALIDATE_ONLY");
    assert.equal(dryRun.validationResult, "VALID");
    assert.equal(dryRun.executed, false);
    assert.equal(runtime.hasValidationTicket(dryRun.validationDigest), true);
    assert.equal(Object.keys(runtime.getSnapshot().objects.DistributionRelease).length, 0);

    // 2. Mutating a field after VALIDATE_ONLY without re-validating is refused fail-closed.
    await assert.rejects(
      () =>
        runtime.client(registerDistributionRelease).applyAction(
          {
            ...releaseParams,
            replicationFactor: 3,
            executionMode: "VALIDATE_AND_EXECUTE",
          },
          { $validateOnly: false, $returnEdits: true },
        ),
      /VALIDATION_REQUIRED_BEFORE_EXECUTE/,
    );
    assert.equal(Object.keys(runtime.getSnapshot().objects.DistributionRelease).length, 0);

    // 3. Governed VALIDATE_ONLY -> VALIDATE_AND_EXECUTE commits cleanly.
    const committed = await runGovernedAction(runtime, "register-distribution-release", releaseParams, {
      execute: true,
    });
    assert.equal(committed.executionMode, "VALIDATE_AND_EXECUTE");
    assert.equal(committed.validationResult, "VALID");
    assert.equal(committed.executed, true);
    assert.equal(runtime.hasValidationTicket(committed.validationDigest), false);

    // 4. Read back through real @osdk/client objectSet query.
    const page = await runtime.client(DistributionRelease).fetchPage({ $pageSize: 10 });
    assert.equal(page.data.length, 1);
    assert.equal(page.data[0]?.releaseId, "rel-2026-12-11-02");
    assert.equal(page.data[0]?.status, "planned");

    // 5. Modify existing DistributionRelease status via governed VALIDATE_ONLY -> VALIDATE_AND_EXECUTE.
    const statusUpdate = await runGovernedAction(
      runtime,
      "update-distribution-release-status",
      {
        objectToModifyParameter: "rel-2026-12-11-02",
        status: "published",
        recordedAt: NOW_ISO,
      },
      { execute: true },
    );
    assert.equal(statusUpdate.executed, true);

    // 6. Record linked IpnsRefreshRun, CertificateSyncRun, NginxIngestProfile, and OperationReceipt.
    const ipnsRes = await runGovernedAction(
      runtime,
      "record-ipns-refresh-run",
      {
        runId: "ipns-run-42",
        releaseId: "rel-2026-12-11-02",
        ipnsName: SAMPLE_IPNS,
        keyName: "yataverse-apex",
        cid: SAMPLE_CID,
        networkSequence: 41,
        publishedSequence: 42,
        resolvedTarget: `/ipfs/${SAMPLE_CID}`,
        outcome: "published",
        executedAt: NOW_ISO,
      },
      { execute: true },
    );
    assert.equal(ipnsRes.executed, true);

    const certRes = await runGovernedAction(
      runtime,
      "record-certificate-sync-run",
      {
        syncId: "cert-sync-1",
        lineage: "yataverse-apps",
        operationKind: "receive-on-gad",
        sourceHost: "xavier.lan",
        targetHost: "gad.lan",
        certNotAfter: "2027-03-01T00:00:00Z",
        outcome: "installed",
        executedAt: NOW_ISO,
      },
      { execute: true },
    );
    assert.equal(certRes.executed, true);

    const nginxRes = await runGovernedAction(
      runtime,
      "apply-nginx-ingest-profile",
      {
        profileId: "xavier-block-ingest",
        hostname: "yataverse-blocks.220-146-170-114.sslip.io",
        targetNode: "xavier",
        configDir: "/home/xavier/.local/share/block-ingest/nginx",
        healthUrl: "https://yataverse-blocks.220-146-170-114.sslip.io/health",
        tlsEnabled: true,
        status: "reloaded",
        updatedAt: NOW_ISO,
      },
      { execute: true },
    );
    assert.equal(nginxRes.executed, true);

    const receiptRes = await runGovernedAction(
      runtime,
      "record-operation-receipt",
      {
        receiptId: "rcpt-01",
        operationType: "ipns-refresh",
        subjectId: "ipns-run-42",
        validatedFirst: true,
        validationDigest: ipnsRes.validationDigest,
        status: "executed",
        summary: "Published sequence 42 and verified resolve",
        recordedAt: NOW_ISO,
      },
      { execute: true },
    );
    assert.equal(receiptRes.executed, true);

    // Verify persistence reload from disk.
    const reloaded = createDistributionOsdkRuntime({ storagePath });
    const reloadedReleases = await reloaded.client($Objects.DistributionRelease).fetchPage();
    assert.equal(reloadedReleases.data[0]?.status, "published");
    const reloadedRuns = await reloaded.client(IpnsRefreshRun).fetchPage();
    assert.equal(reloadedRuns.data[0]?.publishedSequence, 42);
    const reloadedReceipts = await reloaded.client(OperationReceipt).fetchPage();
    assert.equal(reloadedReceipts.data[0]?.validationDigest, ipnsRes.validationDigest);

    // Ensure generated action namespace exports match.
    assert.equal(typeof $Actions.registerDistributionRelease.apiName, "string");
    assert.equal(updateDistributionReleaseStatus.unsanitizedApiName, "update-distribution-release-status");
  } finally {
    await rm(workDir, { recursive: true, force: true });
  }
});

test("domain validation rejects malformed CID, non-monotonic IPNS sequence, *.gftd.* targets, and unvalidated receipts", async () => {
  const runtime = createDistributionOsdkRuntime();

  const badCid = await runGovernedAction(
    runtime,
    "register-distribution-release",
    {
      releaseId: "rel-bad",
      cid: "not-a-cid",
      inventorySha256: SAMPLE_SHA256,
      replicationFactor: 2,
      replicaZones: "xavier,gad",
      status: "planned",
      recordedAt: NOW_ISO,
    },
    { execute: true },
  );
  assert.equal(badCid.validationResult, "INVALID");
  assert.equal(badCid.executed, false);
  assert(badCid.failureMessages.some((m) => m.includes("CIDv1")));

  const badSeq = await runGovernedAction(
    runtime,
    "record-ipns-refresh-run",
    {
      runId: "ipns-bad-seq",
      releaseId: "rel-1",
      ipnsName: SAMPLE_IPNS,
      keyName: "yataverse-apex",
      cid: SAMPLE_CID,
      networkSequence: 10,
      publishedSequence: 10,
      resolvedTarget: `/ipfs/${SAMPLE_CID}`,
      outcome: "published",
      executedAt: NOW_ISO,
    },
    { execute: true },
  );
  assert.equal(badSeq.validationResult, "INVALID");
  assert(badSeq.failureMessages.some((m) => m.includes("networkSequence + 1")));

  const badHost = await runGovernedAction(
    runtime,
    "record-certificate-sync-run",
    {
      syncId: "cert-bad-host",
      lineage: "yataverse-apps",
      operationKind: "push-to-gad",
      sourceHost: "node.gftd.ai",
      targetHost: "gad.lan",
      certNotAfter: "2027-03-01T00:00:00Z",
      outcome: "installed",
      executedAt: NOW_ISO,
    },
    { execute: true },
  );
  assert.equal(badHost.validationResult, "INVALID");
  assert(badHost.failureMessages.some((m) => m.includes("gftd")));

  const badReceipt = await runGovernedAction(
    runtime,
    "record-operation-receipt",
    {
      receiptId: "rcpt-bad",
      operationType: "certificate-sync",
      subjectId: "cert-1",
      validatedFirst: false,
      validationDigest: "not-a-digest",
      status: "executed",
      summary: "missing dry-run",
      recordedAt: NOW_ISO,
    },
    { execute: false },
  );
  // Under VALIDATE_ONLY status="executed" is allowed only if validatedFirst=true when executing;
  // verify digest helper determinism directly too.
  assert.equal(badReceipt.validationDigest, computeActionDigest("record-operation-receipt", {
    receiptId: "rcpt-bad",
    operationType: "certificate-sync",
    subjectId: "cert-1",
    validatedFirst: false,
    validationDigest: "not-a-digest",
    status: "executed",
    summary: "missing dry-run",
    recordedAt: NOW_ISO,
  }));

  const badExecReceipt = await runtime.client($Actions.recordOperationReceipt).applyAction(
    {
      receiptId: "rcpt-bad-exec",
      operationType: "certificate-sync",
      subjectId: "cert-1",
      executionMode: "VALIDATE_AND_EXECUTE",
      validatedFirst: false,
      validationDigest: "short",
      status: "executed",
      summary: "unvalidated",
      recordedAt: NOW_ISO,
    },
    { $validateOnly: true },
  );
  assert.equal(badExecReceipt.result, "INVALID");
});
