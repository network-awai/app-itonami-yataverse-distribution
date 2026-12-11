import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";
import type { CommandRunner } from "../deploy/ops-common.mts";
import { parseEngineLock, runBuildServiceEvidence } from "../scripts/build-service-evidence.mts";
import {
  admitReceipt,
  emptyLedger,
  verifyReceipt,
  type EvidenceCore,
  type EvidenceVerifiers,
} from "../src/yataverse/economy/evidence-host.mts";
import {
  createServiceEvidenceAdapter,
  loadCompiledEvidenceCore,
} from "../src/yataverse/economy/evidence.mts";

function makeStubCore(): EvidenceCore {
  return {
    "did-valid?": (did) => did.startsWith("did:key:z"),
    "bounded-nonblank?": (value, maxLength) => value.trim().length > 0 && value.length <= maxLength,
    "receipt-shape-valid?": (...values) => {
      const [
        schema,
        eventId,
        orderId,
        providerDid,
        workKind,
        serviceCategory,
        policyVersion,
        measureKind,
        measureValue,
        nonce,
        signerDid,
        signerSig,
        _witnessCount,
        cidCount,
        fieldsExact,
        measureExact,
        sigExact,
        witnessValid,
        evidenceValid,
        noEconomic,
        noPrivate,
      ] = values;
      return (
        schema === "yataverse.service-evidence/v1" &&
        typeof eventId === "string" &&
        eventId.length > 0 &&
        typeof orderId === "string" &&
        orderId.length > 0 &&
        providerDid === signerDid &&
        typeof workKind === "string" &&
        workKind.length > 0 &&
        typeof serviceCategory === "string" &&
        serviceCategory.length > 0 &&
        typeof policyVersion === "string" &&
        policyVersion.length > 0 &&
        typeof measureKind === "string" &&
        measureKind.length > 0 &&
        typeof measureValue === "string" &&
        measureValue.length > 0 &&
        typeof nonce === "string" &&
        nonce.length > 0 &&
        typeof signerSig === "string" &&
        signerSig.length > 0 &&
        Number(cidCount) > 0 &&
        fieldsExact === true &&
        measureExact === true &&
        sigExact === true &&
        witnessValid === true &&
        evidenceValid === true &&
        noEconomic === true &&
        noPrivate === true
      );
    },
    "signing-message": (eventId) => `yataverse.service-evidence/v1:${eventId}`,
    "verification-complete?": (d, p, w, pol, ev) => d && p && w && pol && ev,
    "admission-code": (eventExists, canonicalMatches, nonceExists) => {
      if (eventExists) return canonicalMatches ? 1 : -1;
      if (nonceExists) return -2;
      return 0;
    },
  };
}

function makeSampleReceipt(overrides?: Record<string, unknown>) {
  return {
    schema: "yataverse.service-evidence/v1",
    "event-id": "evt-001",
    "order-id": "ord-001",
    "provider-did": "did:key:zProvider1",
    "work-kind": "block-delivery",
    "service-category": "storage",
    "policy-version": "v1",
    measure: { kind: "bytes", value: "4096" },
    "evidence-cids": ["bafkreigfslgs56tqnlo2unf2e73gbr77nnf5ismhi3yhkhg2w3gps52n7e"],
    signatures: {
      provider: { did: "did:key:zProvider1", signature: "sig-provider" },
      witnesses: [{ did: "did:key:zWitness1", signature: "sig-witness" }],
    },
    nonce: "nonce-1",
    ...overrides,
  };
}

function makePassVerifiers(): EvidenceVerifiers {
  return {
    canonicalize: (body) => JSON.stringify(body),
    digestValid: () => true,
    signatureValid: () => true,
    policyValid: () => true,
    evidenceValid: () => true,
  };
}

test("evidence-host and evidence adapter verify, admit, deduplicate, and reject replay/forbidden fields", async () => {
  const core = makeStubCore();
  const adapter = createServiceEvidenceAdapter(core);
  const ledger = emptyLedger();
  const verifiers = makePassVerifiers();
  const receipt = makeSampleReceipt();

  const verified = await verifyReceipt(core, receipt, verifiers);
  assert.equal(verified["event-id"], "evt-001");

  const first = await adapter.admitReceipt(ledger, receipt, verifiers);
  assert.equal(first.status, "accepted");
  assert.deepEqual(first.economicActions, []);

  // Identical duplicate returns status "duplicate"
  const dup = await adapter.admitReceipt(ledger, receipt, verifiers);
  assert.equal(dup.status, "duplicate");

  // Same event-id with different body throws collision
  await assert.rejects(
    () =>
      admitReceipt(
        core,
        ledger,
        makeSampleReceipt({ measure: { kind: "bytes", value: "8192" } }),
        verifiers,
      ),
    /event-id collision/,
  );

  // Different event-id reusing same (order-id, nonce) throws nonce error
  await assert.rejects(
    () =>
      admitReceipt(core, ledger, makeSampleReceipt({ "event-id": "evt-002" }), verifiers),
    /nonce already used/,
  );

  // Forbidden economic field fails closed
  await assert.rejects(
    () =>
      verifyReceipt(core, makeSampleReceipt({ token: "YATA" }), verifiers),
    /invalid shape/,
  );

  // Missing compiled core fails closed
  await assert.rejects(
    () => loadCompiledEvidenceCore(new URL("file:///nonexistent/service-evidence-core.js")),
  );
});

test("build-service-evidence defaults to VALIDATE_ONLY and validates lockfiles + --execute checkout guards", () => {
  const repoRoot = resolve(import.meta.dirname, "..");

  // Default VALIDATE_ONLY succeeds against repo lockfiles without running compiler
  const dryRes = runBuildServiceEvidence({ argv: [], rootDir: repoRoot });
  assert.equal(dryRes.exitCode, 0);
  assert.equal(dryRes.mode, "VALIDATE_ONLY");
  assert.match(dryRes.stdout, /VALIDATE_ONLY/);
  assert.match(dryRes.stdout, /evidence-host\.mts/);

  // parseEngineLock rejects malformed lines
  assert.throws(() => parseEngineLock("bad-line-without-equals"), /invalid engine\.lock line/);

  // --execute fails closed when AMU_ROOT / KBB_ENGINE_ROOT are unset
  const missingEnv = runBuildServiceEvidence({
    argv: ["--execute"],
    rootDir: repoRoot,
    env: {},
  });
  assert.equal(missingEnv.exitCode, 1);
  assert.match(missingEnv.stderr, /set AMU_ROOT/);

  // --execute succeeds with mocked clean pinned checkouts and compiler runner
  const tmp = mkdtempSync(join(tmpdir(), "build-evidence-test-"));
  try {
    const fakeRoot = join(tmp, "repo");
    const fakeAmu = join(tmp, "amu");
    const fakeEngine = join(tmp, "engine");
    mkdirSync(join(fakeRoot, "src/yataverse/economy"), { recursive: true });
    mkdirSync(join(fakeAmu, ".git"), { recursive: true });
    mkdirSync(join(fakeEngine, ".git"), { recursive: true });
    const amuRev = "a".repeat(40);
    const engRev = "b".repeat(40);
    writeFileSync(join(fakeRoot, "amu.lock"), `${amuRev}\n`, "utf8");
    writeFileSync(
      join(fakeRoot, "engine.lock"),
      `repository=https://github.com/kotoba-lang/org-babashka-nbb.git\nrevision=${engRev}\npath=cli.js\n`,
      "utf8",
    );
    writeFileSync(join(fakeRoot, "src/yataverse/economy/evidence-host.mts"), "export {};\n", "utf8");
    writeFileSync(join(fakeRoot, "src/yataverse/economy/evidence.mts"), "export {};\n", "utf8");
    writeFileSync(join(fakeEngine, "cli.js"), "// stub\n", "utf8");

    const runner: CommandRunner = (cmd, args) => {
      if (cmd === "git" && args.includes("rev-parse")) {
        const target = args[1];
        return { status: 0, stdout: `${target === fakeAmu ? amuRev : engRev}\n`, stderr: "" };
      }
      if (cmd === "git" && args.includes("status")) {
        return { status: 0, stdout: "", stderr: "" };
      }
      if (args.includes("compile")) {
        const outPath = args[args.indexOf("--output") + 1];
        writeFileSync(outPath, "export function instantiateKotoba() { return {}; }\n", "utf8");
        writeFileSync(
          `${outPath}.manifest.json`,
          JSON.stringify({ "kotoba.artifact/target": "js-kotoba-v1", "kotoba.artifact/effects": [] }),
          "utf8",
        );
        writeFileSync(`${outPath}.provenance.edn`, "{}\n", "utf8");
        return { status: 0, stdout: "", stderr: "" };
      }
      if (args[0] === "--check") {
        return { status: 0, stdout: "", stderr: "" };
      }
      return { status: 1, stdout: "", stderr: "unexpected" };
    };

    const execRes = runBuildServiceEvidence({
      argv: ["--execute"],
      rootDir: fakeRoot,
      env: { AMU_ROOT: fakeAmu, KBB_ENGINE_ROOT: fakeEngine },
      runner,
    });
    assert.equal(execRes.exitCode, 0);
    assert.equal(execRes.mode, "VALIDATE_AND_EXECUTE");
    assert.match(execRes.stdout, /Built pure Amu\/Kotoba service evidence/);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
