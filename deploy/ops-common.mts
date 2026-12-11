import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { ExecutionMode } from "../osdk/ontology.mts";

export interface CommandOptions {
  readonly input?: Buffer | string;
  readonly timeoutMs?: number;
  readonly env?: NodeJS.ProcessEnv;
  readonly cwd?: string;
}

export interface CommandResult {
  readonly status: number;
  readonly stdout: string;
  readonly stderr: string;
}

export type CommandRunner = (
  command: string,
  args: readonly string[],
  options?: CommandOptions,
) => CommandResult;

export const defaultCommandRunner: CommandRunner = (command, args, options) => {
  const res = spawnSync(command, [...args], {
    input: options?.input,
    timeout: options?.timeoutMs,
    env: options?.env ?? process.env,
    cwd: options?.cwd,
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
  });
  return {
    status: res.status ?? (res.error ? 1 : 0),
    stdout: typeof res.stdout === "string" ? res.stdout : "",
    stderr:
      typeof res.stderr === "string" && res.stderr.length > 0
        ? res.stderr
        : res.error
          ? res.error.message
          : "",
  };
};

export interface ParsedExecutionArgs {
  readonly execute: boolean;
  readonly mode: ExecutionMode;
  readonly positional: string[];
}

export function parseExecutionArgs(
  argv: readonly string[],
  options?: { allowApplyAlias?: boolean },
): ParsedExecutionArgs {
  let execute = false;
  const positional: string[] = [];
  for (const arg of argv) {
    if (arg === "--execute" || (options?.allowApplyAlias === true && arg === "--apply")) {
      execute = true;
    } else if (arg === "--dry-run" || arg === "--validate-only") {
      execute = false;
    } else {
      positional.push(arg);
    }
  }
  return {
    execute,
    mode: execute ? "VALIDATE_AND_EXECUTE" : "VALIDATE_ONLY",
    positional,
  };
}

export function isDirectExecution(importMetaUrl: string): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  try {
    return realpathSync(fileURLToPath(importMetaUrl)) === realpathSync(entry);
  } catch {
    return fileURLToPath(importMetaUrl) === entry;
  }
}
