#!/usr/bin/env node
// Existing Xavier HTTPS ingress repair; defaults to VALIDATE_ONLY dry-run unless
// --execute (or --apply) is explicitly passed.
// An operator must approve the current WAN address, never discover-and-accept it.

import type { ExecutionMode } from "../osdk/ontology.mts";
import {
  defaultCommandRunner,
  isDirectExecution,
  parseExecutionArgs,
  type CommandRunner,
} from "./ops-common.mts";

const XAVIER_LAN_IP = "192.168.1.28";
const ROUTER_DESC_URL = "http://192.168.1.1:49152/gatedesc.xml";
const EXPECTED_READER_INVENTORY_SHA256 =
  "f616962875a0850efa824b53be45fc22edce39f4c280a32cb80b72a55b020188";
const READER_VHOST = "yataverse-data.220-146-170-114.sslip.io";

export interface RenewPublicHttpsOptions {
  readonly argv: readonly string[];
  readonly runner?: CommandRunner;
}

export interface RenewPublicHttpsResult {
  readonly exitCode: number;
  readonly mode: ExecutionMode;
  readonly stdout: string;
  readonly stderr: string;
}

export function isValidIpv4(value: string): boolean {
  if (!/^[0-9.]+$/.test(value)) return false;
  const parts = value.split(".");
  if (parts.length !== 4) return false;
  return parts.every((part) => {
    if (part.length === 0 || !/^\d+$/.test(part)) return false;
    const n = Number(part);
    return Number.isInteger(n) && n >= 0 && n <= 255;
  });
}

function parseExternalIp(listing: string): string {
  for (const line of listing.split(/\r?\n/)) {
    if (line.startsWith("ExternalIPAddress = ")) {
      return line.slice("ExternalIPAddress = ".length).trim();
    }
  }
  return "";
}

function parseTcp443Owners(listing: string): string[] {
  const owners: string[] = [];
  for (const line of listing.split(/\r?\n/)) {
    const fields = line.trim().split(/\s+/);
    if (fields.length >= 3 && fields[1] === "TCP" && fields[2].startsWith("443->")) {
      owners.push(fields[2]);
    }
  }
  return owners;
}

function refuse(mode: ExecutionMode, reason: string): RenewPublicHttpsResult {
  return {
    exitCode: 2,
    mode,
    stdout: "",
    stderr: `refuse: ${reason}\n`,
  };
}

export function runRenewPublicHttps(options: RenewPublicHttpsOptions): RenewPublicHttpsResult {
  const runner = options.runner ?? defaultCommandRunner;
  const { execute, mode, positional } = parseExecutionArgs(options.argv, {
    allowApplyAlias: true,
  });

  if (positional.length !== 1) {
    return {
      exitCode: 2,
      mode,
      stdout: "",
      stderr: "usage: renew_public_https.mts [--execute|--apply] REVIEWED_WAN_IPV4\n",
    };
  }

  const expectedWan = positional[0];
  if (!isValidIpv4(expectedWan)) {
    return refuse(mode, "invalid reviewed IPv4");
  }

  const ipRes = runner("ip", ["-4", "-o", "addr", "show", "dev", "eth0", "scope", "global"]);
  const firstLine = ipRes.stdout.split(/\r?\n/).find((l) => l.trim().length > 0) ?? "";
  const ipFields = firstLine.trim().split(/\s+/);
  const lanIp = (ipFields[3] ?? "").split("/")[0] ?? "";
  if (ipRes.status !== 0 || lanIp !== XAVIER_LAN_IP) {
    return refuse(mode, "Xavier LAN address differs");
  }

  const nginxActive = runner("systemctl", ["is-active", "--quiet", "nginx"]);
  if (nginxActive.status !== 0) {
    return refuse(mode, "nginx is inactive");
  }

  const nginxTest = runner("nginx", ["-t"]);
  if (nginxTest.status !== 0) {
    return refuse(mode, "nginx configuration is invalid");
  }

  const listingRes = runner("timeout", ["45", "upnpc", "-u", ROUTER_DESC_URL, "-l"]);
  if (listingRes.status !== 0) {
    return refuse(mode, "router inventory unavailable");
  }

  const actualWan = parseExternalIp(listingRes.stdout);
  if (actualWan !== expectedWan) {
    return refuse(mode, "router public IPv4 differs from reviewed address");
  }

  const owners = parseTcp443Owners(listingRes.stdout);
  const ownerOk =
    owners.length === 0 || (owners.length === 1 && owners[0] === `443->${XAVIER_LAN_IP}:443`);
  if (!ownerOk) {
    return refuse(mode, "TCP 443 has another or ambiguous owner");
  }

  const healthRes = runner("curl", [
    "--noproxy",
    "*",
    "--fail",
    "--silent",
    "--show-error",
    "--connect-timeout",
    "2",
    "--max-time",
    "5",
    "--resolve",
    `${READER_VHOST}:443:127.0.0.1`,
    `https://${READER_VHOST}/health`,
  ]);
  if (healthRes.status !== 0) {
    return refuse(mode, "Reader TLS health failed");
  }
  if (!healthRes.stdout.includes(EXPECTED_READER_INVENTORY_SHA256)) {
    return refuse(mode, "Reader inventory differs");
  }

  if (!execute) {
    return {
      exitCode: 0,
      mode: "VALIDATE_ONLY",
      stdout: "ready: reviewed WAN, existing owner, nginx and Reader health checked; no mapping changed\n",
      stderr: "",
    };
  }

  const renewRes = runner("timeout", [
    "30",
    "upnpc",
    "-u",
    ROUTER_DESC_URL,
    "-a",
    lanIp,
    "443",
    "443",
    "TCP",
    "900",
  ]);
  if (renewRes.status !== 0) {
    return refuse(mode, "mapping renewal failed");
  }

  const expectedAck = `external ${expectedWan}:443 TCP is redirected to internal ${lanIp}:443`;
  if (!renewRes.stdout.includes(expectedAck)) {
    return refuse(mode, "mapping acknowledgement differs; inspect router before retry");
  }

  const afterRes = runner("timeout", ["45", "upnpc", "-u", ROUTER_DESC_URL, "-l"]);
  if (afterRes.status !== 0) {
    return refuse(mode, "mapping readback unavailable; inspect router");
  }

  const afterWan = parseExternalIp(afterRes.stdout);
  const afterOwners = parseTcp443Owners(afterRes.stdout);
  if (
    afterWan !== expectedWan ||
    afterOwners.length !== 1 ||
    afterOwners[0] !== `443->${XAVIER_LAN_IP}:443`
  ) {
    return refuse(mode, "mapping readback differs; inspect router");
  }

  return {
    exitCode: 0,
    mode: "VALIDATE_AND_EXECUTE",
    stdout:
      "renewed: existing Xavier TCP 443 lease confirmed; canonical HTTPS and external CID readback still required\n",
    stderr: "",
  };
}

if (isDirectExecution(import.meta.url)) {
  const result = runRenewPublicHttps({ argv: process.argv.slice(2) });
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  process.exit(result.exitCode);
}
