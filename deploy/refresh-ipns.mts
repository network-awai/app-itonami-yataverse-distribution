#!/usr/bin/env node
// Renew an IPNS record strictly at network sequence + 1 after verifying the CID
// is recursively pinned locally. Defaults to VALIDATE_ONLY dry-run unless --execute is passed.

import { accessSync, constants, readFileSync, statSync } from "node:fs";
import type { ExecutionMode } from "../osdk/ontology.mts";
import {
  defaultCommandRunner,
  isDirectExecution,
  parseExecutionArgs,
  type CommandRunner,
} from "./ops-common.mts";

const KEY_NAME_RE = /^[a-z0-9-]+$/;
const CIDV1_BASE32_RE = /^b[a-z2-7]{30,}$/;

export interface RefreshIpnsOptions {
  readonly argv: readonly string[];
  readonly runner?: CommandRunner;
}

export interface RefreshIpnsResult {
  readonly exitCode: number;
  readonly mode: ExecutionMode;
  readonly cid?: string;
  readonly keyName?: string;
  readonly networkSequence?: number;
  readonly nextSequence?: number;
  readonly stdout: string;
  readonly stderr: string;
}

function isExecutableFile(filePath: string): boolean {
  try {
    accessSync(filePath, constants.X_OK);
    return statSync(filePath).isFile();
  } catch {
    return false;
  }
}

function isRegularFile(filePath: string): boolean {
  try {
    return statSync(filePath).isFile();
  } catch {
    return false;
  }
}

export function runRefreshIpns(options: RefreshIpnsOptions): RefreshIpnsResult {
  const runner = options.runner ?? defaultCommandRunner;
  const { execute, mode, positional } = parseExecutionArgs(options.argv);

  if (positional.length !== 3 && positional.length !== 4) {
    return {
      exitCode: 2,
      mode,
      stdout: "",
      stderr: "REFUSED: expected IPFS binary, CID file, IPNS name, and optional key name\n",
    };
  }

  const [ipfsBin, cidFile, expectedName, rawKeyName] = positional;
  const keyName = rawKeyName ?? "yataverse-apex";

  if (!KEY_NAME_RE.test(keyName)) {
    return {
      exitCode: 2,
      mode,
      stdout: "",
      stderr: "REFUSED: invalid IPNS key name\n",
    };
  }

  if (!isExecutableFile(ipfsBin) || !isRegularFile(cidFile)) {
    return {
      exitCode: 2,
      mode,
      stdout: "",
      stderr: "REFUSED: IPFS binary or CID file missing\n",
    };
  }

  const cid = readFileSync(cidFile, "utf8").replace(/\r?\n$/, "");
  if (!CIDV1_BASE32_RE.test(cid)) {
    return {
      exitCode: 2,
      mode,
      stdout: "",
      stderr: "REFUSED: CID file is not one CIDv1 base32 name\n",
    };
  }

  const pinCheck = runner(ipfsBin, ["pin", "ls", "--type=recursive", cid]);
  if (pinCheck.status !== 0) {
    return {
      exitCode: 2,
      mode,
      cid,
      keyName,
      stdout: "",
      stderr: "REFUSED: target CID is not pinned locally\n",
    };
  }

  // Kubo takes a publish's sequence from the local datastore. Always publish one above
  // the sequence the network holds, and refuse when that sequence cannot be read.
  const nameGet = runner(ipfsBin, ["name", "get", expectedName]);
  if (nameGet.status !== 0 || nameGet.stdout.length === 0) {
    return {
      exitCode: 2,
      mode,
      cid,
      keyName,
      stdout: "",
      stderr: "REFUSED: current IPNS record could not be fetched\n",
    };
  }

  const inspect = runner(ipfsBin, ["name", "inspect", "--enc=json"], { input: nameGet.stdout });
  if (inspect.status !== 0) {
    return {
      exitCode: 2,
      mode,
      cid,
      keyName,
      stdout: "",
      stderr: "REFUSED: current IPNS record sequence could not be read\n",
    };
  }

  let networkSeq: number;
  try {
    const parsed = JSON.parse(inspect.stdout) as { Entry?: { Sequence?: unknown } };
    const rawSeq = parsed?.Entry?.Sequence;
    if (typeof rawSeq !== "number" || !Number.isInteger(rawSeq) || rawSeq < 0) {
      throw new Error("non-integer sequence");
    }
    networkSeq = rawSeq;
  } catch {
    return {
      exitCode: 2,
      mode,
      cid,
      keyName,
      stdout: "",
      stderr: "REFUSED: current IPNS record sequence could not be read\n",
    };
  }

  const sequence = networkSeq + 1;

  if (!execute) {
    return {
      exitCode: 0,
      mode: "VALIDATE_ONLY",
      cid,
      keyName,
      networkSequence: networkSeq,
      nextSequence: sequence,
      stdout: `VALIDATE_ONLY: would publish to ${expectedName}: /ipfs/${cid} (key ${keyName}, sequence ${sequence}, network had ${networkSeq})\n`,
      stderr: "",
    };
  }

  const publish = runner(ipfsBin, [
    "name",
    "publish",
    `--key=${keyName}`,
    `--sequence=${sequence}`,
    "--lifetime=168h",
    "--ttl=5m",
    `/ipfs/${cid}`,
  ]);
  const published = publish.stdout.trim();
  const expectedPublished = `Published to ${expectedName}: /ipfs/${cid}`;
  if (publish.status !== 0 || published !== expectedPublished) {
    return {
      exitCode: 2,
      mode: "VALIDATE_AND_EXECUTE",
      cid,
      keyName,
      networkSequence: networkSeq,
      nextSequence: sequence,
      stdout: "",
      stderr: "REFUSED: published name or target did not match\n",
    };
  }

  const resolveRes = runner(ipfsBin, ["name", "resolve", "--nocache", `/ipns/${expectedName}`]);
  const resolved = resolveRes.stdout.trim();
  if (resolveRes.status !== 0 || resolved !== `/ipfs/${cid}`) {
    return {
      exitCode: 2,
      mode: "VALIDATE_AND_EXECUTE",
      cid,
      keyName,
      networkSequence: networkSeq,
      nextSequence: sequence,
      stdout: "",
      stderr: `REFUSED: published at sequence ${sequence} but resolves to ${resolved}\n`,
    };
  }

  return {
    exitCode: 0,
    mode: "VALIDATE_AND_EXECUTE",
    cid,
    keyName,
    networkSequence: networkSeq,
    nextSequence: sequence,
    stdout: `${published} (sequence ${sequence}, network had ${networkSeq})\n`,
    stderr: "",
  };
}

if (isDirectExecution(import.meta.url)) {
  const result = runRefreshIpns({ argv: process.argv.slice(2) });
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  process.exit(result.exitCode);
}
