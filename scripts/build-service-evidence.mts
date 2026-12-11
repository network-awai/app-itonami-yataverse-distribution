#!/usr/bin/env node
// Legacy Amu/NBB service-evidence reference build helper (non-gate; see AGENTS.md).
// Defaults to VALIDATE_ONLY dry-run mode unless --execute is explicitly passed.
// Do NOT wire into CI, gates, or native qualification proofs.

import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { ExecutionMode } from "../osdk/ontology.mts";
import {
  defaultCommandRunner,
  isDirectExecution,
  parseExecutionArgs,
  type CommandRunner,
} from "../deploy/ops-common.mts";

const SHA1_40_RE = /^[0-9a-f]{40}$/u;
const APPROVED_ENGINE_REPO_RE = /^https:\/\/github\.com\/kotoba-lang\/org-babashka-nbb\.git$/u;

export interface BuildServiceEvidenceOptions {
  readonly argv: readonly string[];
  readonly rootDir?: string;
  readonly env?: NodeJS.ProcessEnv;
  readonly runner?: CommandRunner;
}

export interface BuildServiceEvidenceResult {
  readonly exitCode: number;
  readonly mode: ExecutionMode;
  readonly amuRevision?: string;
  readonly engineRevision?: string;
  readonly stdout: string;
  readonly stderr: string;
}

export function parseEngineLock(raw: string): Record<string, string> {
  const entries: [string, string][] = [];
  for (const line of raw.trim().split(/\r?\n/u)) {
    const separator = line.indexOf("=");
    if (separator <= 0) {
      throw new Error(`invalid engine.lock line: ${line}`);
    }
    entries.push([line.slice(0, separator), line.slice(separator + 1)]);
  }
  return Object.fromEntries(entries);
}

function fail(mode: ExecutionMode, message: string): BuildServiceEvidenceResult {
  return {
    exitCode: 1,
    mode,
    stdout: "",
    stderr: `Amu service evidence build: ${message}\n`,
  };
}

export function runBuildServiceEvidence(
  options: BuildServiceEvidenceOptions,
): BuildServiceEvidenceResult {
  const root = options.rootDir ?? resolve(import.meta.dirname, "..");
  const env = options.env ?? process.env;
  const runner = options.runner ?? defaultCommandRunner;
  const { execute, mode } = parseExecutionArgs(options.argv);

  let expectedAmuRevision: string;
  let engineLock: Record<string, string>;
  try {
    expectedAmuRevision = readFileSync(join(root, "amu.lock"), "utf8").trim();
    engineLock = parseEngineLock(readFileSync(join(root, "engine.lock"), "utf8"));
  } catch (err) {
    return fail(mode, err instanceof Error ? err.message : String(err));
  }

  if (!SHA1_40_RE.test(expectedAmuRevision)) {
    return fail(mode, "amu.lock must contain one full Git SHA");
  }
  if (!APPROVED_ENGINE_REPO_RE.test(engineLock.repository ?? "")) {
    return fail(mode, "engine.lock repository is not the approved NBB engine repository");
  }
  if (!SHA1_40_RE.test(engineLock.revision ?? "") || engineLock.path !== "cli.js") {
    return fail(mode, "engine.lock must pin the NBB engine revision and cli.js entrypoint");
  }

  const hostSources = [
    join(root, "src/yataverse/economy/evidence-host.mts"),
    join(root, "src/yataverse/economy/evidence.mts"),
  ];
  for (const source of hostSources) {
    if (!existsSync(source)) {
      return fail(mode, `missing evidence adapter source: ${source}`);
    }
  }

  const outputDir = join(root, "dist");
  const outputPath = join(outputDir, "service-evidence-core.js");

  if (!execute) {
    return {
      exitCode: 0,
      mode: "VALIDATE_ONLY",
      amuRevision: expectedAmuRevision,
      engineRevision: engineLock.revision,
      stdout: `${JSON.stringify(
        {
          mode: "VALIDATE_ONLY",
          amuRevision: expectedAmuRevision,
          engineRepository: engineLock.repository,
          engineRevision: engineLock.revision,
          outputPath,
          hostSources,
        },
        null,
        2,
      )}\n`,
      stderr: "",
    };
  }

  const amuRoot = env.AMU_ROOT;
  const engineRoot = env.KBB_ENGINE_ROOT;

  const verifyPinnedCleanCheckout = (
    checkout: string | undefined,
    expectedRevision: string,
    label: string,
  ): string | undefined => {
    if (!checkout || !existsSync(join(checkout, ".git"))) {
      return `set ${label} to the checkout pinned in the lock files`;
    }
    const rev = runner("git", ["-C", checkout, "rev-parse", "HEAD"]);
    if (rev.status !== 0) {
      return `${label} revision check failed: ${rev.stderr.trim()}`;
    }
    const actualRevision = rev.stdout.trim();
    if (actualRevision !== expectedRevision) {
      return `${label} revision mismatch: expected ${expectedRevision}, got ${actualRevision}`;
    }
    const status = runner("git", ["-C", checkout, "status", "--porcelain", "--untracked-files=all"]);
    if (status.status !== 0) {
      return `${label} status check failed: ${status.stderr.trim()}`;
    }
    if (status.stdout.trim().length > 0) {
      return `${label} checkout must be clean at ${expectedRevision}`;
    }
    return undefined;
  };

  const amuErr = verifyPinnedCleanCheckout(amuRoot, expectedAmuRevision, "AMU_ROOT");
  if (amuErr) return fail(mode, amuErr);
  const engErr = verifyPinnedCleanCheckout(engineRoot, engineLock.revision, "KBB_ENGINE_ROOT");
  if (engErr) return fail(mode, engErr);

  const engineCli = join(engineRoot!, engineLock.path);
  if (!existsSync(engineCli)) {
    return fail(mode, `pinned Amu engine CLI is missing: ${engineCli}`);
  }

  mkdirSync(outputDir, { recursive: true });
  const compiler = runner(
    process.execPath,
    [
      join(amuRoot!, "bin", "amu"),
      "compile",
      join(root, "src/yataverse/economy/evidence.kotoba"),
      "--target",
      "js-kotoba-v1",
      "--jvm-free",
      "--output",
      outputPath,
    ],
    { env: { ...env, KBB_ENGINE: engineCli } },
  );
  if (compiler.status !== 0) {
    return {
      exitCode: compiler.status || 1,
      mode,
      amuRevision: expectedAmuRevision,
      engineRevision: engineLock.revision,
      stdout: compiler.stdout,
      stderr: compiler.stderr,
    };
  }

  for (const artifact of [outputPath, `${outputPath}.manifest.json`, `${outputPath}.provenance.edn`]) {
    if (!existsSync(artifact)) {
      return fail(mode, `compiler did not write ${artifact}`);
    }
  }

  const manifest = JSON.parse(readFileSync(`${outputPath}.manifest.json`, "utf8")) as {
    "kotoba.artifact/target"?: string;
    "kotoba.artifact/effects"?: unknown[];
  };
  if (
    manifest["kotoba.artifact/target"] !== "js-kotoba-v1" ||
    (manifest["kotoba.artifact/effects"] ?? []).length !== 0
  ) {
    return fail(mode, "compiled module is not a pure js-kotoba-v1 artifact");
  }

  for (const source of hostSources) {
    const syntax = runner(process.execPath, ["--check", source]);
    if (syntax.status !== 0) {
      return {
        exitCode: syntax.status || 1,
        mode,
        amuRevision: expectedAmuRevision,
        engineRevision: engineLock.revision,
        stdout: syntax.stdout,
        stderr: syntax.stderr,
      };
    }
  }

  return {
    exitCode: 0,
    mode: "VALIDATE_AND_EXECUTE",
    amuRevision: expectedAmuRevision,
    engineRevision: engineLock.revision,
    stdout: `Built pure Amu/Kotoba service evidence with ${expectedAmuRevision}\n`,
    stderr: "",
  };
}

if (isDirectExecution(import.meta.url)) {
  const result = runBuildServiceEvidence({ argv: process.argv.slice(2) });
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  process.exit(result.exitCode);
}
