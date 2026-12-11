import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { runDns01OperatorHook } from "../deploy/dns01_operator_hook.mts";
import { runGadReceiveAppsCert } from "../deploy/gad-receive-apps-cert.mts";
import { runGadReceiveKaisyaCert } from "../deploy/gad-receive-kaisya-cert.mts";
import { runInstallBlockIngestNginx } from "../deploy/install-block-ingest-nginx.mts";
import type { CommandRunner } from "../deploy/ops-common.mts";
import { isValidIpv4, runRenewPublicHttps } from "../deploy/renew_public_https.mts";
import { runXavierAppsCertToGad } from "../deploy/xavier-apps-cert-to-gad.mts";
import { runXavierKaisyaCertToGad } from "../deploy/xavier-kaisya-cert-to-gad.mts";

const VALID_CHALLENGE = "a".repeat(43);
const K51_HOST = `k51${"a".repeat(59)}`;

test("dns01_operator_hook validates domain/challenge, defaults to VALIDATE_ONLY, and executes auth+cleanup", async () => {
  const dir = mkdtempSync(join(tmpdir(), "dns01-hook-test-"));
  try {
    // Reject wrong domain
    const wrongDomain = await runDns01OperatorHook({
      argv: ["auth", dir],
      env: { CERTBOT_DOMAIN: "other.example", CERTBOT_VALIDATION: VALID_CHALLENGE },
    });
    assert.equal(wrongDomain.exitCode, 2);
    assert.equal(existsSync(join(dir, "value")), false);

    // Default VALIDATE_ONLY dry-run writes nothing
    const dryRun = await runDns01OperatorHook({
      argv: ["auth", dir],
      env: { CERTBOT_DOMAIN: "ipfs.yataverse.com", CERTBOT_VALIDATION: VALID_CHALLENGE },
    });
    assert.equal(dryRun.exitCode, 0);
    assert.equal(dryRun.mode, "VALIDATE_ONLY");
    assert.equal(existsSync(join(dir, "value")), false);

    // Execute auth waits until matching ready file appears, rejecting stale ready
    writeFileSync(join(dir, "ready"), `${"b".repeat(43)}\n`, "utf8");
    let ticks = 0;
    const authRes = await runDns01OperatorHook({
      argv: ["--execute", "auth", dir],
      env: { CERTBOT_DOMAIN: "ipfs.yataverse.com", CERTBOT_VALIDATION: VALID_CHALLENGE },
      timeoutMs: 2_000,
      pollIntervalMs: 10,
      sleep: async () => {
        ticks += 1;
        if (ticks === 2) {
          assert.equal(readFileSync(join(dir, "value"), "utf8"), `${VALID_CHALLENGE}\n`);
          writeFileSync(join(dir, "ready"), `${VALID_CHALLENGE}\n`, "utf8");
        }
      },
    });
    assert.equal(authRes.exitCode, 0);
    assert.equal(authRes.mode, "VALIDATE_AND_EXECUTE");
    assert.equal(ticks, 2);

    // Cleanup removes matching value + ready
    const cleanupRes = await runDns01OperatorHook({
      argv: ["--execute", "cleanup", dir],
      env: { CERTBOT_DOMAIN: "ipfs.yataverse.com", CERTBOT_VALIDATION: VALID_CHALLENGE },
    });
    assert.equal(cleanupRes.exitCode, 0);
    assert.equal(existsSync(join(dir, "value")), false);
    assert.equal(existsSync(join(dir, "ready")), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("renew_public_https enforces WAN/owner/readback invariants and defaults to VALIDATE_ONLY", () => {
  assert.equal(isValidIpv4("220.146.177.126"), true);
  assert.equal(isValidIpv4("999.1.1.1"), false);
  assert.equal(isValidIpv4("220.146.177"), false);

  function makeRouterRunner(opts?: {
    actualWan?: string;
    owner?: string;
    afterOwner?: string;
    listingExit?: number;
  }) {
    const calls: string[] = [];
    let applied = false;
    const actualWan = opts?.actualWan ?? "220.146.177.126";
    const runner: CommandRunner = (cmd, args) => {
      calls.push(`${cmd} ${args.join(" ")}`);
      if (cmd === "ip") {
        return { status: 0, stdout: "2: eth0 inet 192.168.1.28/24\n", stderr: "" };
      }
      if (cmd === "systemctl" || cmd === "nginx") {
        return { status: 0, stdout: "", stderr: "" };
      }
      if (cmd === "curl") {
        return {
          status: 0,
          stdout: "f616962875a0850efa824b53be45fc22edce39f4c280a32cb80b72a55b020188",
          stderr: "",
        };
      }
      if (cmd === "timeout" && args.includes("-l")) {
        const owner = applied ? (opts?.afterOwner ?? "443->192.168.1.28:443") : (opts?.owner ?? "");
        const lines = [`ExternalIPAddress = ${actualWan}`];
        if (owner) {
          for (const item of owner.split("\n")) {
            lines.push(`0 TCP ${item} 'https' '' 900`);
          }
        }
        return { status: opts?.listingExit ?? 0, stdout: `${lines.join("\n")}\n`, stderr: "" };
      }
      if (cmd === "timeout" && args.includes("-a")) {
        applied = true;
        return {
          status: 0,
          stdout: `external ${actualWan}:443 TCP is redirected to internal 192.168.1.28:443\n`,
          stderr: "",
        };
      }
      return { status: 1, stdout: "", stderr: "unexpected" };
    };
    return { runner, calls };
  }

  // Default VALIDATE_ONLY dry-run never mutates
  const dry = makeRouterRunner();
  const dryRes = runRenewPublicHttps({ argv: ["220.146.177.126"], runner: dry.runner });
  assert.equal(dryRes.exitCode, 0);
  assert.equal(dryRes.mode, "VALIDATE_ONLY");
  assert.equal(dry.calls.some((c) => c.includes(" -a ")), false);

  // Another owner or WAN drift refuses without mutation
  for (const badOpts of [
    { owner: "443->192.168.1.16:443" },
    { actualWan: "220.146.170.114" },
    { listingExit: 1 },
    { owner: "443->192.168.1.28:443\n443->192.168.1.16:443" },
  ]) {
    const r = makeRouterRunner(badOpts);
    const res = runRenewPublicHttps({ argv: ["--execute", "220.146.177.126"], runner: r.runner });
    assert.equal(res.exitCode, 2);
    assert.equal(r.calls.some((c) => c.includes(" -a ")), false);
  }

  // --execute (and --apply alias) mutates and verifies readback
  const ok = makeRouterRunner();
  const okRes = runRenewPublicHttps({ argv: ["--execute", "220.146.177.126"], runner: ok.runner });
  assert.equal(okRes.exitCode, 0);
  assert.equal(okRes.mode, "VALIDATE_AND_EXECUTE");
  assert.equal(ok.calls.filter((c) => c.includes(" -a ")).length, 1);

  const badReadback = makeRouterRunner({ afterOwner: "443->192.168.1.16:443" });
  const badReadbackRes = runRenewPublicHttps({
    argv: ["--apply", "220.146.177.126"],
    runner: badReadback.runner,
  });
  assert.equal(badReadbackRes.exitCode, 2);
});

test("install-block-ingest-nginx validates config files, defaults to VALIDATE_ONLY, and runs steps on --execute", () => {
  const dir = mkdtempSync(join(tmpdir(), "nginx-ingest-test-"));
  try {
    // Missing config fails closed
    const missing = runInstallBlockIngestNginx({ argv: [dir] });
    assert.equal(missing.exitCode, 2);
    assert.match(missing.stderr, /REFUSED: missing required nginx config/);

    for (const file of [
      "xavier-block-ingest-limit.conf",
      "xavier-block-ingest-http.conf",
      "xavier-block-ingest.conf",
    ]) {
      writeFileSync(join(dir, file), "# test conf\n", "utf8");
    }

    const calls: string[] = [];
    const runner: CommandRunner = (cmd, args) => {
      calls.push(`${cmd} ${args.join(" ")}`);
      return { status: 0, stdout: cmd === "curl" ? '{"ok":true}' : "", stderr: "" };
    };

    const dry = runInstallBlockIngestNginx({ argv: [dir], runner });
    assert.equal(dry.exitCode, 0);
    assert.equal(dry.mode, "VALIDATE_ONLY");
    assert.equal(dry.steps.length, 11);
    assert.equal(calls.length, 0);

    const execRes = runInstallBlockIngestNginx({ argv: ["--execute", dir], runner });
    assert.equal(execRes.exitCode, 0);
    assert.equal(execRes.mode, "VALIDATE_AND_EXECUTE");
    assert.equal(calls.length, 11);
    assert.equal(execRes.stdout.trim(), '{"ok":true}');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("gad-receive-apps-cert and gad-receive-kaisya-cert validate offline, default to VALIDATE_ONLY, install, and rollback on nginx failure", () => {
  const root = mkdtempSync(join(tmpdir(), "gad-receive-cert-test-"));
  try {
    const appsDest = join(root, "apps-dest");
    const kaisyaDest = join(root, "kaisya-dest");
    const mapFile = join(root, "yataverse-apps.map");
    mkdirSync(appsDest, { recursive: true });
    mkdirSync(kaisyaDest, { recursive: true });
    writeFileSync(join(appsDest, "fullchain.pem"), "OLD-CERT", "utf8");
    writeFileSync(join(appsDest, "privkey.pem"), "OLD-KEY", "utf8");
    writeFileSync(join(kaisyaDest, "fullchain.pem"), "OLD-CERT", "utf8");
    writeFileSync(join(kaisyaDest, "privkey.pem"), "OLD-KEY", "utf8");
    writeFileSync(mapFile, `${K51_HOST} 1;\n`, "utf8");

    function makeCertRunner(opts?: {
      members?: string[];
      keyMismatch?: boolean;
      nginxFail?: boolean;
      reloadFail?: boolean;
    }): { runner: CommandRunner; calls: string[] } {
      const calls: string[] = [];
      const runner: CommandRunner = (cmd, args) => {
        calls.push(`${cmd} ${args.join(" ")}`);
        if (cmd === "logger") return { status: 0, stdout: "", stderr: "" };
        if (cmd === "tar" && args[0] === "-tf") {
          const members = opts?.members ?? ["fullchain.pem", "privkey.pem"];
          return { status: 0, stdout: `${members.join("\n")}\n`, stderr: "" };
        }
        if (cmd === "tar" && args[0] === "-xf") {
          const targetIdx = args.indexOf("-C") + 1;
          const outDir = args[targetIdx];
          writeFileSync(join(outDir, "fullchain.pem"), "NEW-CERT", "utf8");
          writeFileSync(join(outDir, "privkey.pem"), "NEW-KEY", "utf8");
          return { status: 0, stdout: "", stderr: "" };
        }
        if (cmd === "openssl") {
          if (args.includes("-pubkey")) return { status: 0, stdout: "PUBKEY-A\n", stderr: "" };
          if (args.includes("-pubout")) {
            return { status: 0, stdout: opts?.keyMismatch ? "PUBKEY-B\n" : "PUBKEY-A\n", stderr: "" };
          }
          if (args.includes("-checkend")) return { status: 0, stdout: "", stderr: "" };
          if (args.includes("-startdate")) {
            return { status: 0, stdout: "notBefore=Jan  1 00:00:00 2026 GMT\n", stderr: "" };
          }
          if (args.includes("-checkhost")) {
            return { status: 0, stdout: "Hostname does match certificate\n", stderr: "" };
          }
          if (args.includes("-enddate")) {
            return { status: 0, stdout: "notAfter=Mar  1 00:00:00 2027 GMT\n", stderr: "" };
          }
        }
        if (cmd === "nginx") {
          return { status: opts?.nginxFail ? 1 : 0, stdout: "", stderr: "" };
        }
        if (cmd === "systemctl") {
          return { status: opts?.reloadFail ? 1 : 0, stdout: "", stderr: "" };
        }
        return { status: 1, stdout: "", stderr: "unexpected" };
      };
      return { runner, calls };
    }

    // Apps cert VALIDATE_ONLY does not overwrite dest
    const appsDry = makeCertRunner();
    const appsDryRes = runGadReceiveAppsCert({
      argv: [],
      stdinBytes: Buffer.from("fake-tar"),
      destDir: appsDest,
      mapPath: mapFile,
      workParentDir: root,
      nowEpochSec: Math.floor(Date.parse("2026-12-11T00:00:00Z") / 1000),
      runner: appsDry.runner,
    });
    assert.equal(appsDryRes.exitCode, 0);
    assert.equal(appsDryRes.outcome, "validated");
    assert.equal(readFileSync(join(appsDest, "fullchain.pem"), "utf8"), "OLD-CERT");

    // Apps cert rollback when nginx -t fails
    const appsRollback = makeCertRunner({ nginxFail: true });
    const appsRbRes = runGadReceiveAppsCert({
      argv: ["--execute"],
      stdinBytes: Buffer.from("fake-tar"),
      destDir: appsDest,
      mapPath: mapFile,
      workParentDir: root,
      nowEpochSec: Math.floor(Date.parse("2026-12-11T00:00:00Z") / 1000),
      runner: appsRollback.runner,
    });
    assert.equal(appsRbRes.exitCode, 1);
    assert.equal(appsRbRes.outcome, "restored-previous");
    assert.equal(readFileSync(join(appsDest, "fullchain.pem"), "utf8"), "OLD-CERT");

    // Apps cert install + unchanged second pass
    const appsInstall = makeCertRunner();
    const appsOkRes = runGadReceiveAppsCert({
      argv: ["--execute"],
      stdinBytes: Buffer.from("fake-tar"),
      destDir: appsDest,
      mapPath: mapFile,
      workParentDir: root,
      nowEpochSec: Math.floor(Date.parse("2026-12-11T00:00:00Z") / 1000),
      runner: appsInstall.runner,
    });
    assert.equal(appsOkRes.exitCode, 0);
    assert.equal(appsOkRes.outcome, "installed");
    assert.equal(readFileSync(join(appsDest, "fullchain.pem"), "utf8"), "NEW-CERT");

    // Kaisya cert rejects SSH_ORIGINAL_COMMAND
    const kaisyaRefused = runGadReceiveKaisyaCert({
      argv: ["--execute"],
      env: { SSH_ORIGINAL_COMMAND: "id" },
      stdinBytes: Buffer.from("fake-tar"),
      destDir: kaisyaDest,
      workParentDir: root,
      runner: makeCertRunner().runner,
    });
    assert.equal(kaisyaRefused.exitCode, 1);
    assert.match(kaisyaRefused.stderr, /REFUSED: remote commands are forbidden/);

    // Kaisya cert VALIDATE_ONLY and --execute install
    const kaisyaDry = runGadReceiveKaisyaCert({
      argv: [],
      env: {},
      stdinBytes: Buffer.from("fake-tar"),
      destDir: kaisyaDest,
      workParentDir: root,
      nowEpochSec: Math.floor(Date.parse("2026-12-11T00:00:00Z") / 1000),
      runner: makeCertRunner().runner,
    });
    assert.equal(kaisyaDry.exitCode, 0);
    assert.equal(kaisyaDry.outcome, "validated");

    const kaisyaExec = runGadReceiveKaisyaCert({
      argv: ["--execute"],
      env: {},
      stdinBytes: Buffer.from("fake-tar"),
      destDir: kaisyaDest,
      workParentDir: root,
      nowEpochSec: Math.floor(Date.parse("2026-12-11T00:00:00Z") / 1000),
      runner: makeCertRunner().runner,
    });
    assert.equal(kaisyaExec.exitCode, 0);
    assert.equal(kaisyaExec.outcome, "installed");
    assert.equal(readFileSync(join(kaisyaDest, "fullchain.pem"), "utf8"), "NEW-CERT");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("xavier-apps-cert-to-gad and xavier-kaisya-cert-to-gad default to VALIDATE_ONLY and enforce forced-command probe", () => {
  const root = mkdtempSync(join(tmpdir(), "xavier-sync-test-"));
  try {
    const appsLineage = join(root, "live", "yataverse-apps");
    const kaisyaLineage = join(root, "live", "kaisya-domains");
    mkdirSync(appsLineage, { recursive: true });
    mkdirSync(kaisyaLineage, { recursive: true });
    for (const dir of [appsLineage, kaisyaLineage]) {
      writeFileSync(join(dir, "fullchain.pem"), "CERT", "utf8");
      writeFileSync(join(dir, "privkey.pem"), "KEY", "utf8");
    }

    // Unrelated lineage is cleanly skipped
    const skipApps = runXavierAppsCertToGad({
      argv: ["--execute"],
      env: { RENEWED_LINEAGE: "/etc/letsencrypt/live/other" },
    });
    assert.equal(skipApps.exitCode, 0);
    assert.equal(skipApps.skipped, true);

    // Apps dry-run invokes zero commands
    const appsCalls: string[] = [];
    const appsDry = runXavierAppsCertToGad({
      argv: [],
      env: { RENEWED_LINEAGE: appsLineage },
      runner: (cmd, args) => {
        appsCalls.push(`${cmd} ${args.join(" ")}`);
        return { status: 0, stdout: "", stderr: "" };
      },
    });
    assert.equal(appsDry.exitCode, 0);
    assert.equal(appsDry.mode, "VALIDATE_ONLY");
    assert.equal(appsCalls.length, 0);

    // Apps --execute runs tar + ssh + logger
    const appsExec = runXavierAppsCertToGad({
      argv: ["--execute"],
      env: { RENEWED_LINEAGE: appsLineage },
      runner: (cmd, args) => {
        appsCalls.push(`${cmd} ${args.join(" ")}`);
        return { status: 0, stdout: cmd === "tar" ? "TAR-BYTES" : "ok", stderr: "" };
      },
    });
    assert.equal(appsExec.exitCode, 0);
    assert.equal(appsCalls.length, 3);

    // Kaisya --execute refuses if forced-command probe fails
    const badProbeCalls: string[] = [];
    const badProbe = runXavierKaisyaCertToGad({
      argv: ["--execute"],
      env: { RENEWED_LINEAGE: kaisyaLineage },
      runner: (cmd, args) => {
        badProbeCalls.push(`${cmd} ${args.join(" ")}`);
        if (cmd === "ssh" && args.includes("id")) {
          return { status: 0, stdout: "uid=0(root)\n", stderr: "" };
        }
        return { status: 0, stdout: "", stderr: "" };
      },
    });
    assert.equal(badProbe.exitCode, 1);
    assert.match(badProbe.stderr, /forced-command check failed/);
    assert.equal(badProbeCalls.some((c) => c.startsWith("tar ")), false);

    // Kaisya --execute succeeds when forced-command probe refuses remote commands as required
    const goodProbeCalls: string[] = [];
    const goodProbe = runXavierKaisyaCertToGad({
      argv: ["--execute"],
      env: { RENEWED_LINEAGE: kaisyaLineage },
      runner: (cmd, args) => {
        goodProbeCalls.push(`${cmd} ${args.join(" ")}`);
        if (cmd === "ssh" && args.includes("id")) {
          return { status: 1, stdout: "", stderr: "REFUSED: remote commands are forbidden\n" };
        }
        return { status: 0, stdout: cmd === "tar" ? "TAR-BYTES" : "ok", stderr: "" };
      },
    });
    assert.equal(goodProbe.exitCode, 0);
    assert.equal(goodProbeCalls.some((c) => c.startsWith("tar ")), true);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
