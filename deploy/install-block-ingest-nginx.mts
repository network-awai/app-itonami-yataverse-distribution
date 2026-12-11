#!/usr/bin/env node
// Owner step on xavier (needs sudo): publish block-ingest at
// https://yataverse-blocks.220-146-170-114.sslip.io.
// Defaults to VALIDATE_ONLY dry-run mode unless --execute is explicitly passed.

import { lstatSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import type { ExecutionMode } from "../osdk/ontology.mts";
import {
  defaultCommandRunner,
  isDirectExecution,
  parseExecutionArgs,
  type CommandRunner,
} from "./ops-common.mts";

const TARGET_HOST = "yataverse-blocks.220-146-170-114.sslip.io";
const REQUIRED_FILES = [
  "xavier-block-ingest-limit.conf",
  "xavier-block-ingest-http.conf",
  "xavier-block-ingest.conf",
] as const;

export interface PlannedStep {
  readonly command: string;
  readonly args: readonly string[];
}

export interface InstallBlockIngestNginxOptions {
  readonly argv: readonly string[];
  readonly homeDir?: string;
  readonly runner?: CommandRunner;
}

export interface InstallBlockIngestNginxResult {
  readonly exitCode: number;
  readonly mode: ExecutionMode;
  readonly configDir: string;
  readonly steps: readonly PlannedStep[];
  readonly stdout: string;
  readonly stderr: string;
}

function isRegularNonSymlinkFile(filePath: string): boolean {
  try {
    const st = lstatSync(filePath);
    return st.isFile() && !st.isSymbolicLink();
  } catch {
    return false;
  }
}

export function buildInstallSteps(configDir: string): PlannedStep[] {
  return [
    {
      command: "sudo",
      args: [
        "install",
        "-m",
        "0644",
        join(configDir, "xavier-block-ingest-limit.conf"),
        "/etc/nginx/conf.d/block-ingest-limit.conf",
      ],
    },
    {
      command: "sudo",
      args: [
        "install",
        "-m",
        "0644",
        join(configDir, "xavier-block-ingest-http.conf"),
        "/etc/nginx/sites-available/yataverse-blocks-http",
      ],
    },
    {
      command: "sudo",
      args: [
        "ln",
        "-sf",
        "/etc/nginx/sites-available/yataverse-blocks-http",
        "/etc/nginx/sites-enabled/yataverse-blocks-http",
      ],
    },
    { command: "sudo", args: ["nginx", "-t"] },
    { command: "sudo", args: ["systemctl", "reload", "nginx"] },
    {
      command: "sudo",
      args: [
        "certbot",
        "certonly",
        "--webroot",
        "-w",
        "/var/www/letsencrypt",
        "-d",
        TARGET_HOST,
        "--non-interactive",
        "--agree-tos",
        "--keep-until-expiring",
      ],
    },
    {
      command: "sudo",
      args: [
        "install",
        "-m",
        "0644",
        join(configDir, "xavier-block-ingest.conf"),
        "/etc/nginx/sites-available/yataverse-blocks",
      ],
    },
    {
      command: "sudo",
      args: [
        "ln",
        "-sf",
        "/etc/nginx/sites-available/yataverse-blocks",
        "/etc/nginx/sites-enabled/yataverse-blocks",
      ],
    },
    { command: "sudo", args: ["nginx", "-t"] },
    { command: "sudo", args: ["systemctl", "reload", "nginx"] },
    { command: "curl", args: ["-fsS", `https://${TARGET_HOST}/health`] },
  ];
}

export function runInstallBlockIngestNginx(
  options: InstallBlockIngestNginxOptions,
): InstallBlockIngestNginxResult {
  const runner = options.runner ?? defaultCommandRunner;
  const { execute, mode, positional } = parseExecutionArgs(options.argv);
  const baseHome = options.homeDir ?? homedir();
  const configDir = positional[0] ?? join(baseHome, ".local", "share", "block-ingest", "nginx");

  if (positional.length > 1) {
    return {
      exitCode: 2,
      mode,
      configDir,
      steps: [],
      stdout: "",
      stderr: "usage: install-block-ingest-nginx.mts [--execute] [config_dir]\n",
    };
  }

  for (const filename of REQUIRED_FILES) {
    const fullPath = join(configDir, filename);
    if (!isRegularNonSymlinkFile(fullPath)) {
      return {
        exitCode: 2,
        mode,
        configDir,
        steps: [],
        stdout: "",
        stderr: `REFUSED: missing required nginx config file ${fullPath}\n`,
      };
    }
  }

  const steps = buildInstallSteps(configDir);

  if (!execute) {
    return {
      exitCode: 0,
      mode: "VALIDATE_ONLY",
      configDir,
      steps,
      stdout: `${JSON.stringify({ mode: "VALIDATE_ONLY", hostname: TARGET_HOST, configDir, stepCount: steps.length, steps }, null, 2)}\n`,
      stderr: "",
    };
  }

  const outputs: string[] = [];
  for (const step of steps) {
    const res = runner(step.command, step.args);
    if (res.status !== 0) {
      return {
        exitCode: res.status || 1,
        mode: "VALIDATE_AND_EXECUTE",
        configDir,
        steps,
        stdout: outputs.join(""),
        stderr: `REFUSED: step failed (${step.command} ${step.args.join(" ")}): ${res.stderr}\n`,
      };
    }
    if (res.stdout) outputs.push(res.stdout);
  }

  const combined = outputs.join("");
  return {
    exitCode: 0,
    mode: "VALIDATE_AND_EXECUTE",
    configDir,
    steps,
    stdout: combined.endsWith("\n") ? combined : `${combined}\n`,
    stderr: "",
  };
}

if (isDirectExecution(import.meta.url)) {
  const result = runInstallBlockIngestNginx({ argv: process.argv.slice(2) });
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  process.exit(result.exitCode);
}
