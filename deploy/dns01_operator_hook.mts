#!/usr/bin/env node
// Manual DNS-01 rendezvous for the approved canonical hostname only.
// No DNS credentials are stored. An operator must publish and verify the exact
// TXT value, then put that same value in ready. This is NOT autorenewal.
// Defaults to VALIDATE_ONLY dry-run mode unless --execute is passed.

import {
  chmodSync,
  existsSync,
  lstatSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import type { ExecutionMode } from "../osdk/ontology.mts";
import { isDirectExecution, parseExecutionArgs } from "./ops-common.mts";

const APPROVED_DOMAIN = "ipfs.yataverse.com";
const VALIDATION_RE = /^[A-Za-z0-9_-]{43}$/;

export interface Dns01HookOptions {
  readonly argv: readonly string[];
  readonly env?: NodeJS.ProcessEnv;
  readonly timeoutMs?: number;
  readonly pollIntervalMs?: number;
  readonly sleep?: (ms: number) => Promise<void>;
}

export interface Dns01HookResult {
  readonly exitCode: number;
  readonly mode: ExecutionMode;
  readonly action?: "auth" | "cleanup";
  readonly stdout: string;
  readonly stderr: string;
}

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function isNonSymlinkDirectory(targetPath: string): boolean {
  try {
    const st = lstatSync(targetPath);
    return st.isDirectory() && !st.isSymbolicLink();
  } catch {
    return false;
  }
}

export async function runDns01OperatorHook(options: Dns01HookOptions): Promise<Dns01HookResult> {
  const env = options.env ?? process.env;
  const parsed = parseExecutionArgs(options.argv);
  const { execute, mode, positional } = parsed;

  if (positional.length !== 2) {
    return {
      exitCode: 2,
      mode,
      stdout: "",
      stderr: "usage: dns01_operator_hook.mts [--execute] <auth|cleanup> <state_dir>\n",
    };
  }

  const [action, stateDir] = positional;
  if (action !== "auth" && action !== "cleanup") {
    return {
      exitCode: 2,
      mode,
      stdout: "",
      stderr: `REFUSED: unsupported action "${action}"\n`,
    };
  }

  const domain = env.CERTBOT_DOMAIN ?? "";
  if (domain !== APPROVED_DOMAIN) {
    return {
      exitCode: 2,
      mode,
      action,
      stdout: "",
      stderr: `REFUSED: CERTBOT_DOMAIN must be ${APPROVED_DOMAIN}\n`,
    };
  }

  const validation = env.CERTBOT_VALIDATION ?? "";
  if (!VALIDATION_RE.test(validation)) {
    return {
      exitCode: 2,
      mode,
      action,
      stdout: "",
      stderr: "REFUSED: CERTBOT_VALIDATION must be 43 base64url characters\n",
    };
  }

  if (!isNonSymlinkDirectory(stateDir)) {
    return {
      exitCode: 2,
      mode,
      action,
      stdout: "",
      stderr: "REFUSED: state directory must exist as a non-symlink directory\n",
    };
  }

  if (!execute) {
    return {
      exitCode: 0,
      mode: "VALIDATE_ONLY",
      action,
      stdout: `VALIDATE_ONLY: dns01_operator_hook action=${action} domain=${domain} state=${stateDir}\n`,
      stderr: "",
    };
  }

  const valueFile = join(stateDir, "value");
  const valueTmp = join(stateDir, "value.tmp");
  const readyFile = join(stateDir, "ready");
  const expectedContent = `${validation}\n`;

  if (action === "auth") {
    writeFileSync(valueTmp, expectedContent, { encoding: "utf8", mode: 0o600 });
    chmodSync(valueTmp, 0o600);
    renameSync(valueTmp, valueFile);

    // A stale acknowledgement for another authorization cannot release this one.
    const timeoutMs = options.timeoutMs ?? 300_000;
    const pollIntervalMs = options.pollIntervalMs ?? 200;
    const sleep = options.sleep ?? defaultSleep;
    const deadline = Date.now() + timeoutMs;

    while (true) {
      if (existsSync(readyFile) && existsSync(valueFile)) {
        const currentValue = readFileSync(valueFile);
        const currentReady = readFileSync(readyFile);
        if (currentValue.equals(currentReady)) {
          return {
            exitCode: 0,
            mode: "VALIDATE_AND_EXECUTE",
            action,
            stdout: "",
            stderr: "",
          };
        }
      }
      if (Date.now() >= deadline) {
        return {
          exitCode: 1,
          mode: "VALIDATE_AND_EXECUTE",
          action,
          stdout: "",
          stderr: "REFUSED: timed out waiting for matching ready acknowledgement\n",
        };
      }
      await sleep(Math.min(pollIntervalMs, Math.max(10, deadline - Date.now())));
    }
  }

  // cleanup
  if (existsSync(valueFile)) {
    const existing = readFileSync(valueFile, "utf8").replace(/\r?\n$/, "");
    if (existing === validation) {
      unlinkSync(valueFile);
      if (existsSync(readyFile)) {
        unlinkSync(readyFile);
      }
    }
  }

  return {
    exitCode: 0,
    mode: "VALIDATE_AND_EXECUTE",
    action,
    stdout: "",
    stderr: "",
  };
}

if (isDirectExecution(import.meta.url)) {
  const result = await runDns01OperatorHook({ argv: process.argv.slice(2) });
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  process.exit(result.exitCode);
}
