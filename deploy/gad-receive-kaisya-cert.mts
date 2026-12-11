#!/usr/bin/env node
// Install on gad as /usr/local/sbin/receive-kaisya-domains-cert (root, 0755).
// Forced command of Xavier's cert-sync key in /root/.ssh/authorized_keys.
// stdin: a tar holding exactly fullchain.pem and privkey.pem (<= 64 KiB).
// Defaults to VALIDATE_ONLY dry-run mode unless --execute is passed.

import { createHash } from "node:crypto";
import {
  chmodSync,
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { ExecutionMode } from "../osdk/ontology.mts";
import {
  defaultCommandRunner,
  isDirectExecution,
  parseExecutionArgs,
  type CommandRunner,
} from "./ops-common.mts";

const MAX_TAR_BYTES = 65_536;
const DEFAULT_DEST = "/etc/nginx/tls/kaisya-domains";
const REQUIRED_HOSTS = ["kaisya.itonami.cloud", "kaisya.itonami.app"] as const;

export interface ReceiveKaisyaCertOptions {
  readonly argv: readonly string[];
  readonly env?: NodeJS.ProcessEnv;
  readonly stdinBytes?: Buffer;
  readonly destDir?: string;
  readonly workParentDir?: string;
  readonly nowEpochSec?: number;
  readonly runner?: CommandRunner;
}

export interface ReceiveKaisyaCertResult {
  readonly exitCode: number;
  readonly mode: ExecutionMode;
  readonly outcome: "validated" | "installed" | "unchanged" | "restored-previous" | "refused";
  readonly stdout: string;
  readonly stderr: string;
}

function sha256(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

function readBoundedStdin(maxBytes: number): Buffer {
  const buf = readFileSync(0);
  return buf.subarray(0, maxBytes);
}

function isRegularNonSymlinkFile(path: string): boolean {
  try {
    const st = lstatSync(path);
    return st.isFile() && !st.isSymbolicLink();
  } catch {
    return false;
  }
}

export function runGadReceiveKaisyaCert(options: ReceiveKaisyaCertOptions): ReceiveKaisyaCertResult {
  const env = options.env ?? process.env;
  const runner = options.runner ?? defaultCommandRunner;
  const { execute, mode } = parseExecutionArgs(options.argv);
  const destDir = options.destDir ?? DEFAULT_DEST;
  const workParentDir = options.workParentDir ?? tmpdir();

  const log = (msg: string) => {
    runner("logger", ["-t", "kaisya-domains-cert", msg]);
  };
  const fail = (
    reason: string,
    outcome: ReceiveKaisyaCertResult["outcome"] = "refused",
  ): ReceiveKaisyaCertResult => {
    const msg = `REFUSED: ${reason}`;
    log(msg);
    return { exitCode: 1, mode, outcome, stdout: "", stderr: `${msg}\n` };
  };

  if ((env.SSH_ORIGINAL_COMMAND ?? "").length > 0) {
    return fail("remote commands are forbidden");
  }

  let workDir: string;
  try {
    mkdirSync(workParentDir, { recursive: true, mode: 0o700 });
    workDir = mkdtempSync(join(workParentDir, ".incoming-kaisya-"));
  } catch {
    return fail("no temp dir");
  }

  try {
    const rawTar = (options.stdinBytes ?? readBoundedStdin(MAX_TAR_BYTES)).subarray(0, MAX_TAR_BYTES);
    const tarPath = join(workDir, "in.tar");
    writeFileSync(tarPath, rawTar, { mode: 0o600 });

    const listRes = runner("tar", ["-tf", tarPath]);
    const members =
      listRes.status === 0
        ? listRes.stdout
            .split(/\r?\n/)
            .map((s) => s.trim())
            .filter((s) => s.length > 0)
            .sort()
        : [];
    if (members.length !== 2 || members[0] !== "fullchain.pem" || members[1] !== "privkey.pem") {
      return fail(`unexpected archive members: ${members.join(" ")}`);
    }

    const extractDir = join(workDir, "x");
    mkdirSync(extractDir, { mode: 0o700 });
    const extractRes = runner("tar", [
      "-xf",
      tarPath,
      "-C",
      extractDir,
      "--no-same-owner",
      "--no-same-permissions",
    ]);
    if (extractRes.status !== 0) {
      return fail("tar");
    }

    const certPath = join(extractDir, "fullchain.pem");
    const keyPath = join(extractDir, "privkey.pem");
    for (const [label, filePath] of [
      ["fullchain.pem", certPath],
      ["privkey.pem", keyPath],
    ] as const) {
      if (!isRegularNonSymlinkFile(filePath)) {
        return fail(`${label} is not a regular file`);
      }
    }

    const certPub = runner("openssl", ["x509", "-in", certPath, "-noout", "-pubkey"]);
    const keyPub = runner("openssl", ["pkey", "-in", keyPath, "-pubout"]);
    if (
      certPub.status !== 0 ||
      keyPub.status !== 0 ||
      certPub.stdout.trim().length === 0 ||
      sha256(certPub.stdout) !== sha256(keyPub.stdout)
    ) {
      return fail("key does not match certificate");
    }

    const checkEnd = runner("openssl", ["x509", "-in", certPath, "-noout", "-checkend", "0"]);
    if (checkEnd.status !== 0) {
      return fail("certificate expired");
    }

    const startDateRes = runner("openssl", ["x509", "-in", certPath, "-noout", "-startdate"]);
    if (startDateRes.status !== 0) {
      return fail("notBefore");
    }
    const rawNotBefore = startDateRes.stdout.split("=").slice(1).join("=").trim();
    const startMs = Date.parse(rawNotBefore);
    if (Number.isNaN(startMs)) {
      return fail("notBefore");
    }
    const nowEpochSec = options.nowEpochSec ?? Math.floor(Date.now() / 1000);
    if (Math.floor(startMs / 1000) > nowEpochSec) {
      return fail("certificate not yet valid");
    }

    for (const host of REQUIRED_HOSTS) {
      const checkHost = runner("openssl", ["x509", "-in", certPath, "-noout", "-checkhost", host]);
      if (checkHost.status !== 0 || !checkHost.stdout.includes("does match")) {
        return fail(`certificate does not cover ${host}`);
      }
    }

    if (!execute) {
      return {
        exitCode: 0,
        mode: "VALIDATE_ONLY",
        outcome: "validated",
        stdout: `VALIDATE_ONLY: kaisya-domains certificate validated (${REQUIRED_HOSTS.join(", ")})\n`,
        stderr: "",
      };
    }

    const destCert = join(destDir, "fullchain.pem");
    const destKey = join(destDir, "privkey.pem");
    const newCertBytes = readFileSync(certPath);
    const newKeyBytes = readFileSync(keyPath);
    if (
      existsSync(destCert) &&
      existsSync(destKey) &&
      readFileSync(destCert).equals(newCertBytes) &&
      readFileSync(destKey).equals(newKeyBytes)
    ) {
      log("unchanged; nothing to do");
      return {
        exitCode: 0,
        mode: "VALIDATE_AND_EXECUTE",
        outcome: "unchanged",
        stdout: "",
        stderr: "unchanged; nothing to do\n",
      };
    }

    const prevDir = join(destDir, "previous");
    mkdirSync(prevDir, { recursive: true, mode: 0o700 });
    if (existsSync(destCert)) copyFileSync(destCert, join(prevDir, "fullchain.pem"));
    if (existsSync(destKey)) copyFileSync(destKey, join(prevDir, "privkey.pem"));

    const stagedCert = join(destDir, "fullchain.pem.new");
    const stagedKey = join(destDir, "privkey.pem.new");
    writeFileSync(stagedCert, newCertBytes, { mode: 0o644 });
    chmodSync(stagedCert, 0o644);
    writeFileSync(stagedKey, newKeyBytes, { mode: 0o600 });
    chmodSync(stagedKey, 0o600);
    renameSync(stagedCert, destCert);
    renameSync(stagedKey, destKey);

    const nginxTest = runner("nginx", ["-t"]);
    const reloadRes = nginxTest.status === 0 ? runner("systemctl", ["reload", "nginx"]) : { status: 1, stdout: "", stderr: "" };
    if (nginxTest.status !== 0 || reloadRes.status !== 0) {
      if (existsSync(join(prevDir, "fullchain.pem"))) {
        copyFileSync(join(prevDir, "fullchain.pem"), destCert);
      }
      if (existsSync(join(prevDir, "privkey.pem"))) {
        copyFileSync(join(prevDir, "privkey.pem"), destKey);
      }
      return fail(
        "nginx validation or reload failed; previous pair restored",
        "restored-previous",
      );
    }

    const endDateRes = runner("openssl", ["x509", "-in", destCert, "-noout", "-enddate"]);
    const msg = `installed ${endDateRes.stdout.trim()}`;
    log(msg);
    return {
      exitCode: 0,
      mode: "VALIDATE_AND_EXECUTE",
      outcome: "installed",
      stdout: `${msg}\n`,
      stderr: "",
    };
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
}

if (isDirectExecution(import.meta.url)) {
  const result = runGadReceiveKaisyaCert({ argv: process.argv.slice(2) });
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  process.exit(result.exitCode);
}
