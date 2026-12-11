#!/usr/bin/env node
// certbot deploy hook on Xavier: install as
// /etc/letsencrypt/renewal-hooks/deploy/kaisya-domains-to-gad (root, 0755).
// Only `kaisya-domains` is sent after probing that gad's forced-command refuses remote commands.
// Defaults to VALIDATE_ONLY dry-run mode unless --execute is explicitly passed.

import { existsSync } from "node:fs";
import { join } from "node:path";
import type { ExecutionMode } from "../osdk/ontology.mts";
import { assertNoForbiddenHost } from "../osdk/runtime.mts";
import {
  defaultCommandRunner,
  isDirectExecution,
  parseExecutionArgs,
  type CommandRunner,
} from "./ops-common.mts";

const DEFAULT_KEY = "/root/.ssh/kaisya-domains-cert-sync";
// gad's LAN address, not its tailnet address: on the LAN sshd enforces forced command.
const DEFAULT_GAD = "192.168.1.16";
const EXPECTED_FORCED_CMD_REFUSAL = "REFUSED: remote commands are forbidden";

export interface XavierKaisyaCertToGadOptions {
  readonly argv: readonly string[];
  readonly env?: NodeJS.ProcessEnv;
  readonly keyPath?: string;
  readonly gadHost?: string;
  readonly runner?: CommandRunner;
}

export interface XavierKaisyaCertToGadResult {
  readonly exitCode: number;
  readonly mode: ExecutionMode;
  readonly skipped: boolean;
  readonly stdout: string;
  readonly stderr: string;
}

export function runXavierKaisyaCertToGad(
  options: XavierKaisyaCertToGadOptions,
): XavierKaisyaCertToGadResult {
  const env = options.env ?? process.env;
  const runner = options.runner ?? defaultCommandRunner;
  const { execute, mode } = parseExecutionArgs(options.argv);
  const lineage = env.RENEWED_LINEAGE ?? "";
  const keyPath = options.keyPath ?? DEFAULT_KEY;
  const gadHost = options.gadHost ?? DEFAULT_GAD;

  assertNoForbiddenHost(gadHost, "gadHost");

  if (!lineage.endsWith("/live/kaisya-domains")) {
    return {
      exitCode: 0,
      mode,
      skipped: true,
      stdout: "",
      stderr: "",
    };
  }

  for (const member of ["fullchain.pem", "privkey.pem"]) {
    const filePath = join(lineage, member);
    if (!existsSync(filePath)) {
      return {
        exitCode: 2,
        mode,
        skipped: false,
        stdout: "",
        stderr: `REFUSED: missing certificate file ${filePath}\n`,
      };
    }
  }

  if (!execute) {
    return {
      exitCode: 0,
      mode: "VALIDATE_ONLY",
      skipped: false,
      stdout: `VALIDATE_ONLY: would probe forced-command and sync ${lineage} to root@${gadHost} using ${keyPath}\n`,
      stderr: "",
    };
  }

  const baseSshArgs = [
    "-i",
    keyPath,
    "-o",
    "BatchMode=yes",
    "-o",
    "IdentitiesOnly=yes",
    "-o",
    "ConnectTimeout=15",
    "-o",
    "StrictHostKeyChecking=yes",
    `root@${gadHost}`,
  ];

  const probe = runner("ssh", [...baseSshArgs, "id"], { input: "" });
  const probeOutput = `${probe.stdout}${probe.stderr}`.trim();
  if (probe.status !== 1 || probeOutput !== EXPECTED_FORCED_CMD_REFUSAL) {
    runner("logger", [
      "-t",
      "kaisya-domains-cert",
      "forced-command check failed; no certificate sent",
    ]);
    return {
      exitCode: 1,
      mode: "VALIDATE_AND_EXECUTE",
      skipped: false,
      stdout: "",
      stderr: "REFUSED: forced-command check failed; no certificate sent\n",
    };
  }

  const tarRes = runner("tar", ["-chf", "-", "-C", lineage, "fullchain.pem", "privkey.pem"]);
  if (tarRes.status !== 0) {
    runner("logger", [
      "-t",
      "kaisya-domains-cert",
      `copy to gad exit=${tarRes.status}: ${tarRes.stderr}`,
    ]);
    return {
      exitCode: 0,
      mode: "VALIDATE_AND_EXECUTE",
      skipped: false,
      stdout: "",
      stderr: "",
    };
  }

  const sshRes = runner("ssh", baseSshArgs, { input: tarRes.stdout });
  const combinedOut = `${sshRes.stdout}${sshRes.stderr}`.trim();
  runner("logger", [
    "-t",
    "kaisya-domains-cert",
    `copy to gad exit=${sshRes.status}: ${combinedOut}`,
  ]);

  return {
    exitCode: 0,
    mode: "VALIDATE_AND_EXECUTE",
    skipped: false,
    stdout: "",
    stderr: "",
  };
}

if (isDirectExecution(import.meta.url)) {
  const result = runXavierKaisyaCertToGad({ argv: process.argv.slice(2) });
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  process.exit(result.exitCode);
}
