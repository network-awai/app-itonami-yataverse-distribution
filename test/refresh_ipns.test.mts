import assert from "node:assert/strict";
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import type { CommandRunner } from "../deploy/ops-common.mts";
import { runRefreshIpns } from "../deploy/refresh-ipns.mts";

const CID = "bafkreigfslgs56tqnlo2unf2e73gbr77nnf5ismhi3yhkhg2w3gps52n7e";
const NAME = "k51qzi5uqu5dlrtqhevrfpyrdr2c1thxug3iqys76xxbi7bgzm16mjti2bwrf2";

function setupFixture() {
  const dir = mkdtempSync(join(tmpdir(), "refresh-ipns-test-"));
  const fakeIpfs = join(dir, "ipfs");
  const cidFile = join(dir, "current-cid");
  writeFileSync(fakeIpfs, "#!/usr/bin/env node\n", { mode: 0o700 });
  chmodSync(fakeIpfs, 0o700);
  writeFileSync(cidFile, `${CID}\n`, "utf8");
  return {
    dir,
    fakeIpfs,
    cidFile,
    cleanup: () => rmSync(dir, { recursive: true, force: true }),
  };
}

function makeFakeIpfsRunner(state: {
  pinOk?: boolean;
  getOk?: boolean;
  networkSeq?: unknown;
  publishName?: string;
  resolved?: string;
  calls: string[];
}): CommandRunner {
  return (_cmd, args) => {
    state.calls.push(args.join(" "));
    const sub = `${args[0] ?? ""} ${args[1] ?? ""}`;
    if (sub === "pin ls") {
      return { status: state.pinOk === false ? 1 : 0, stdout: "", stderr: "" };
    }
    if (sub === "name get") {
      return state.getOk === false
        ? { status: 1, stdout: "", stderr: "not found" }
        : { status: 0, stdout: "signed-record", stderr: "" };
    }
    if (sub === "name inspect") {
      const seqJson = JSON.stringify(state.networkSeq ?? 41);
      return {
        status: 0,
        stdout: `{"Entry":{"Value":"/ipfs/x","Sequence":${seqJson}}}\n`,
        stderr: "",
      };
    }
    if (sub === "name publish") {
      const target = args[args.length - 1] ?? "";
      return {
        status: 0,
        stdout: `Published to ${state.publishName ?? NAME}: ${target}\n`,
        stderr: "",
      };
    }
    if (sub === "name resolve") {
      return { status: 0, stdout: `${state.resolved ?? `/ipfs/${CID}`}\n`, stderr: "" };
    }
    return { status: 1, stdout: "", stderr: `unexpected command: ${sub}` };
  };
}

test("refresh-ipns defaults to VALIDATE_ONLY dry-run and never publishes without --execute", () => {
  const fx = setupFixture();
  try {
    const calls: string[] = [];
    const runner = makeFakeIpfsRunner({ networkSeq: 41, calls });
    const res = runRefreshIpns({ argv: [fx.fakeIpfs, fx.cidFile, NAME], runner });
    assert.equal(res.exitCode, 0);
    assert.equal(res.mode, "VALIDATE_ONLY");
    assert.equal(res.networkSequence, 41);
    assert.equal(res.nextSequence, 42);
    assert.match(res.stdout, /VALIDATE_ONLY: would publish/);
    assert.equal(calls.some((c) => c.startsWith("name publish")), false);
    assert.equal(calls.some((c) => c.startsWith("name resolve")), false);
  } finally {
    fx.cleanup();
  }
});

test("refresh-ipns --execute publishes at network sequence + 1 and verifies --nocache resolve", () => {
  const fx = setupFixture();
  try {
    const calls: string[] = [];
    const runner = makeFakeIpfsRunner({ networkSeq: 41, calls });
    const res = runRefreshIpns({ argv: ["--execute", fx.fakeIpfs, fx.cidFile, NAME], runner });
    assert.equal(res.exitCode, 0);
    assert.equal(res.mode, "VALIDATE_AND_EXECUTE");
    assert.equal(
      res.stdout.trim(),
      `Published to ${NAME}: /ipfs/${CID} (sequence 42, network had 41)`,
    );
    assert(calls.includes(`pin ls --type=recursive ${CID}`));
    assert(calls.includes(`name get ${NAME}`));
    assert(
      calls.includes(
        `name publish --key=yataverse-apex --sequence=42 --lifetime=168h --ttl=5m /ipfs/${CID}`,
      ),
    );
    assert(calls.includes(`name resolve --nocache /ipns/${NAME}`));

    // Custom key name
    calls.length = 0;
    const customKeyRes = runRefreshIpns({
      argv: ["--execute", fx.fakeIpfs, fx.cidFile, NAME, "itonami-static"],
      runner,
    });
    assert.equal(customKeyRes.exitCode, 0);
    assert(calls.some((c) => c.includes("name publish --key=itonami-static")));
  } finally {
    fx.cleanup();
  }
});

test("refresh-ipns enforces all fail-closed refusal paths", () => {
  const fx = setupFixture();
  try {
    // Invalid key name
    const calls1: string[] = [];
    const badKey = runRefreshIpns({
      argv: ["--execute", fx.fakeIpfs, fx.cidFile, NAME, "bad/key"],
      runner: makeFakeIpfsRunner({ calls: calls1 }),
    });
    assert.equal(badKey.exitCode, 2);
    assert.match(badKey.stderr, /REFUSED: invalid IPNS key name/);
    assert.equal(calls1.length, 0);

    // Invalid CID
    writeFileSync(fx.cidFile, "not-a-cid\n", "utf8");
    const calls2: string[] = [];
    const badCid = runRefreshIpns({
      argv: ["--execute", fx.fakeIpfs, fx.cidFile, NAME],
      runner: makeFakeIpfsRunner({ calls: calls2 }),
    });
    assert.equal(badCid.exitCode, 2);
    assert.match(badCid.stderr, /REFUSED: CID file/);
    assert.equal(calls2.length, 0);

    // Unpinned CID
    writeFileSync(fx.cidFile, `${CID}\n`, "utf8");
    const calls3: string[] = [];
    const unpinned = runRefreshIpns({
      argv: ["--execute", fx.fakeIpfs, fx.cidFile, NAME],
      runner: makeFakeIpfsRunner({ pinOk: false, calls: calls3 }),
    });
    assert.equal(unpinned.exitCode, 2);
    assert.match(unpinned.stderr, /REFUSED: target CID/);
    assert.equal(calls3.some((c) => c.startsWith("name publish")), false);

    // Unreadable network record
    const calls4: string[] = [];
    const noRecord = runRefreshIpns({
      argv: ["--execute", fx.fakeIpfs, fx.cidFile, NAME],
      runner: makeFakeIpfsRunner({ getOk: false, calls: calls4 }),
    });
    assert.equal(noRecord.exitCode, 2);
    assert.match(noRecord.stderr, /REFUSED: current IPNS record could not be fetched/);
    assert.equal(calls4.some((c) => c.startsWith("name publish")), false);

    // Non-numeric network sequence
    const calls5: string[] = [];
    const badSeq = runRefreshIpns({
      argv: ["--execute", fx.fakeIpfs, fx.cidFile, NAME],
      runner: makeFakeIpfsRunner({ networkSeq: "x", calls: calls5 }),
    });
    assert.equal(badSeq.exitCode, 2);
    assert.match(badSeq.stderr, /REFUSED: current IPNS record sequence/);

    // Published target does not resolve back
    const calls6: string[] = [];
    const mismatch = runRefreshIpns({
      argv: ["--execute", fx.fakeIpfs, fx.cidFile, NAME],
      runner: makeFakeIpfsRunner({
        networkSeq: 7,
        resolved: "/ipfs/bafkreiolder",
        calls: calls6,
      }),
    });
    assert.equal(mismatch.exitCode, 2);
    assert.match(mismatch.stderr, /REFUSED: published at sequence 8 but resolves to \/ipfs\/bafkreiolder/);
  } finally {
    fx.cleanup();
  }
});
